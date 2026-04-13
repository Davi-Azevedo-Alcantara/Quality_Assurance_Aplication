import { useState, useMemo, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { supabase } from './lib/supabaseClient'
import type { QualityRow, Status, DashboardStats } from './types/dashboard'
import { DetailsModal } from './components/DetailsModal'
import { FiltersBar } from './components/FiltersBar'
import type { Filters } from './components/FiltersBar'
import { ClientsTable } from './components/ClientsTable'
import { DashboardCharts } from './components/DashboardCharts'
import { SummaryCards } from './components/SummaryCards'
import { SummaryCardsSkeleton } from './components/SummaryCardsSkeleton'
import { StatusGroupModal } from './components/StatusGroupModal'
import { LowScoreSwitch } from './components/LowScoreSwitch'
import { ChatSidebar } from './components/ChatSideBar'
import HamburgerMenuButton from './components/HamburgerMenuButton';
import SideMenu from './components/SideMenu';
import AnalysisPage from './pages/AnalysisPage'; // Importe a nova página

// Componente principal do Dashboard
function Dashboard() {
  const [filters, setFilters] = useState<Filters>({
    origin: '',
    city: '',
    region: '',
    createdFrom: '',
    createdTo: '',
    scoreMin: '',
    scoreMax: '',
    status: '',
  })

  const [page, setPage] = useState(0)          // página atual (0 = primeira)
  const [pageSize, setPageSize] = useState(50) // registros por página
  const [totalCount, setTotalCount] = useState(0) // total de registros no recorte
  const [data, setData] = useState<QualityRow[]>([])
  const [loading, setLoading] = useState<boolean>(false)
  const [error, setError] = useState<string | null>(null)
  const [selectedRow, setSelectedRow] = useState<QualityRow | null>(null)
  const [summaryTarget, setSummaryTarget] = useState<'TOTAL' | Status | null>(null)
  const [summaryRows, setSummaryRows] = useState<QualityRow[]>([])
  const [summaryLoading, setSummaryLoading] = useState(false)
  const [chatOpen, setChatOpen] = useState(false)
  const [statsRows, setStatsRows] = useState<QualityRow[]>([])
  const MIN_ORIGIN_SAMPLE = 10
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const [statusCounts, setStatusCounts] = useState<Record<Status, number>>({
    CRITICO: 0,
    ATENCAO: 0,
    BOM: 0,
    EXCELENTE: 0,
  })

  //Busca inicial dos dados
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true)
      setError(null)
      setSelectedRow(null)

      try {
        // ----------- BUSCA DA TABELA COM PAGINAÇÃO -----------
        const from = page * pageSize
        const to = from + pageSize - 1

        const { data, error, count } = await buildBaseQuery(filters)
          .select('*', { count: 'exact' })
          .order('score_total', { ascending: false })
          .range(from, to)

        if (error) {
          setError('Erro ao carregar dados do Supabase: ' + error.message)
          setData([])
        } else {
          setData(data ?? [])
          setTotalCount(count ?? 0)
        }

        // ----------- DADOS COMPLETOS PARA GRÁFICOS -----------
        const { data: fullData, error: fullError } = await buildBaseQuery(filters)
          .select('origin, score_total, status, missing_fields')

        if (fullError) {
          console.error('Erro ao carregar dados para gráficos', fullError.message)
          setStatsRows([])
        } else {
          setStatsRows((fullData ?? []) as QualityRow[])
        }

        // ----------- CONTAGEM POR STATUS -----------
        const statuses: Status[] = ['CRITICO', 'ATENCAO', 'BOM', 'EXCELENTE']
        const countsByStatus: Record<Status, number> = {
          CRITICO: 0,
          ATENCAO: 0,
          BOM: 0,
          EXCELENTE: 0,
        }

        for (const st of statuses) {
          const { count, error: stError } = await buildBaseQuery(filters)
            .eq('status', st)
            .select('*', { count: 'exact', head: true })

          if (!stError) {
            countsByStatus[st] = count ?? 0
          }
        }

        setStatusCounts(countsByStatus)

      } catch (e: any) {
        console.error(e)
        setError('Erro inesperado ao buscar dados.')
        setData([])
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [filters, page, pageSize])

  // Métricas agregadas
  const stats: DashboardStats = useMemo(() => {
    // total global vem da contagem do Supabase
    const total = totalCount

    // distribuição por status usa as contagens globais
    const byStatus: Record<Status, number> = {
      CRITICO: statusCounts.CRITICO ?? 0,
      ATENCAO: statusCounts.ATENCAO ?? 0,
      BOM: statusCounts.BOM ?? 0,
      EXCELENTE: statusCounts.EXCELENTE ?? 0,
    }

    // fonte para origens/campos ausentes = TODOS registros filtrados
    const sourceRows = statsRows

    const byOrigin: Record<string, { count: number; avgScore: number }> = {}
    const byFieldMissing: Record<string, number> = {}

    for (const row of sourceRows) {
      // origem
      const origin = row.origin ?? 'SEM ORIGEM'
      if (!byOrigin[origin]) {
        byOrigin[origin] = { count: 0, avgScore: 0 }
      }
      const o = byOrigin[origin]
      o.count++
      o.avgScore += row.score_total

      // campos ausentes
      for (const field of row.missing_fields ?? []) {
        byFieldMissing[field] = (byFieldMissing[field] ?? 0) + 1
      }
    }

    // finalizar médias por origem
    for (const origin of Object.keys(byOrigin)) {
      const o = byOrigin[origin]
      o.avgScore = o.count ? o.avgScore / o.count : 0
    }

    const topMissing = Object.entries(byFieldMissing)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)

    const originsArray = Object.entries(byOrigin).map(([origin, v]) => ({
      origin,
      avgScore: v.avgScore,
      count: v.count,
    }))

    // aplica o mesmo filtro de amostra mínima
    const originsComAmostra = originsArray.filter(
      o => o.count >= MIN_ORIGIN_SAMPLE
    )

    const bestOrigins = [...originsComAmostra]
      .sort((a, b) => b.avgScore - a.avgScore)
      .slice(0, 5)

    const worstOrigins = [...originsComAmostra]
      .sort((a, b) => a.avgScore - b.avgScore)
      .slice(0, 5)

    const statusChartData = (Object.keys(byStatus) as Status[]).map(st => ({
      name: st,
      value: byStatus[st],
    }))

    function statsFromOrigins(
      originsArray: { origin: string; avgScore: number; count: number }[],
      tipo: 'melhores' | 'piores'
    ) {
      const filtradas = originsArray.filter(o => o.count >= MIN_ORIGIN_SAMPLE)

      const sorted =
        tipo === 'melhores'
          ? [...filtradas].sort((a, b) => b.avgScore - a.avgScore)
          : [...filtradas].sort((a, b) => a.avgScore - b.avgScore)

      return sorted.slice(0, 10).map(o => ({
        origin: o.origin,
        avgScore: Number(o.avgScore.toFixed(1)),
      }))
    }

    const bestOriginsChartData = statsFromOrigins(originsArray, 'melhores')
    const worstOriginsChartData = statsFromOrigins(originsArray, 'piores')

    return {
      total,
      byStatus,
      topMissing,
      bestOrigins,
      worstOrigins,
      statusChartData,
      bestOriginsChartData,
      worstOriginsChartData,
    }
  }, [statsRows, statusCounts, totalCount])

  // Handler de filtro volta para a primeira página ao mudar qualquer filtro
  const handleFilterChange = (field: keyof Filters, value: string) => {
    setFilters(prev => ({ ...prev, [field]: value }))
    setPage(0)
  }

  const handleOpenSummaryModal = async (target: 'TOTAL' | Status) => {
    setSummaryTarget(target)
    setSummaryLoading(true)
    setSummaryRows([])

    try {
      let query = buildBaseQuery(filters).order('score_total', {
        ascending: false,
      })

      if (target !== 'TOTAL') {
        query = query.eq('status', target)
      }

      // limita, por exemplo, aos 200 primeiros cadastros desse grupo
      const { data, error } = await query.limit(200)

      if (error) {
        console.error(error)
        alert('Erro ao carregar cadastros deste grupo.')
        return
      }

      setSummaryRows((data ?? []) as QualityRow[])
    } catch (e) {
      console.error(e)
      alert('Erro inesperado ao carregar cadastros deste grupo.')
    } finally {
      setSummaryLoading(false)
    }
  }

  const handleStatusFromChart = (status: Status) => {
    setFilters(prev => ({
      ...prev,
      // se clicar de novo no mesmo status, limpa o filtro (toggle)
      status: prev.status === status ? '' : status,
    }))
    setPage(0)
  }

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-slate-950 text-slate-50">
      {/* HEADER */}
      <header className="border-b border-slate-800 bg-linear-to-b from-slate-950 via-slate-950 to-slate-900 backdrop-blur">
        <div className="mx-auto max-w-7xl w-full px-4 py-4 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          
          {/* Ícone do Menu Hamburguer */}
          <HamburgerMenuButton onClick={toggleMenu} />

          {/* TÍTULO */}
          <div className="space-y-1">
            <h1 className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
              <span className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-50">
                QA de Cadastros
              </span>
              <span className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-500">
                —
              </span>
              <span
                className="text-2xl sm:text-3xl font-semibold tracking-tight
                  bg-linear-to-r from-indigo-400 via-violet-400 to-indigo-300
                  bg-clip-text text-transparent"
              >
                ADVBOX
              </span>
            </h1>
            <p className="text-xs sm:text-sm text-slate-400">
              Monitor de qualidade dos cadastros de clientes do escritório
            </p>
          </div>

          {/*SWITCH + CHAT IA */}
          <div className="flex flex-col items-stretch sm:items-end gap-2">
            <div className="flex items-center gap-3">
              {/* 🔵 Switch de scores baixos */}
              <div className="flex items-center">
                <LowScoreSwitch
                  filters={filters}
                  setFilters={setFilters}
                  lowScoreCount={stats.byStatus.CRITICO + stats.byStatus.ATENCAO}
                />
              </div>

              {/* ⚡ Botão Chat IA com gradiente + tooltip */}
              <div className="relative group">
                <button
                  onClick={() => setChatOpen(true)}
                  className="
                    flex items-center gap-3
                    px-5 py-3
                    rounded-xl
                    bg-linear-to-tr from-indigo-500 via-violet-600 to-indigo-700
                    text-white text-lg font-semibold
                    shadow-lg shadow-indigo-900/30
                    hover:shadow-indigo-500/40
                    hover:brightness-110
                    transition-all duration-200
                  "
                >
                  <span
                    className="
                      inline-flex items-center justify-center
                      h-7 w-7
                      text-xl
                    "
                  >
                    ⚡
                  </span>
                  <span>Chat IA</span>
                </button>

                {/* Tooltip */}
                <div
                  className="
                    absolute top-full right-0 mt-2
                    w-max max-w-xs px-3 py-1.5
                    rounded-lg
                    bg-slate-900 text-slate-300 text-xs
                    border border-slate-700
                    opacity-0 group-hover:opacity-100
                    pointer-events-none
                    transition-opacity duration-300
                    shadow-lg shadow-black/40
                  "
                >
                  Assistente inteligente para analisar scores, origens e campos ausentes
                  com base nos filtros atuais.
                </div>
              </div>
            </div>

            {/* Subtexto discreto abaixo dos controles */}
            <span className="text-[0.65rem] text-slate-500 text-right">
              Sugestões automáticas com base nos dados filtrados
            </span>
          </div>
        </div>
      </header>

      {/* MENU LATERAL */}
      <SideMenu isOpen={isMenuOpen} onClose={toggleMenu} />

      {/* MAIN */}
      <main className="w-full">
        {/* wrapper centralizado e com largura máxima */}
        <div className="mx-auto max-w-7xl px-3 sm:px-4 py-6 space-y-6 fade-in">
          {/* Filtros */}
          <section
            className="
              w-full
              rounded-2xl
              border border-slate-800/70
              bg-linear-to-b from-slate-900/80 to-slate-950/80
              shadow-sm shadow-slate-950/40
              px-4 py-4
              sm:px-6 sm:py-5
            "
          >
            <FiltersBar
              filters={filters}
              onChange={handleFilterChange}
              onQuickLowScore={() =>
                setFilters(prev => ({
                  ...prev,
                  scoreMin: '',
                  scoreMax: '25',
                }))
              }
            />
          </section>

          {/* Cards de resumo */}
          {loading && data.length === 0 ? (
            // Primeira carga: mostra skeleton
            <SummaryCardsSkeleton />
          ) : (
            // Depois que os dados chegam: mostra cards reais
            <SummaryCards
              total={totalCount}
              criticos={statusCounts.CRITICO}
              atencao={statusCounts.ATENCAO}
              bons={statusCounts.BOM}
              excelentes={statusCounts.EXCELENTE}
              onClickTotal={() => handleOpenSummaryModal('TOTAL')}
              onClickCriticos={() => handleOpenSummaryModal('CRITICO')}
              onClickAtencao={() => handleOpenSummaryModal('ATENCAO')}
              onClickBons={() => handleOpenSummaryModal('BOM')}
              onClickExcelentes={() => handleOpenSummaryModal('EXCELENTE')}
            />
          )}

          {/* Dashboard (tabela + gráficos) */}
          <section className="grid gap-4 md:grid-cols-1 lg:grid-cols-2 w-full items-stretch">
            <ClientsTable
              data={data}
              loading={loading}
              error={error}
              page={page}
              pageSize={pageSize}
              totalCount={totalCount}
              onPageChange={setPage}
              onPageSizeChange={size => {
                setPageSize(size)
                setPage(0)
              }}
              onSelectRow={row => setSelectedRow(row)}
              selectedRow={selectedRow}
            />

            <DashboardCharts
              stats={stats}
              onStatusClick={handleStatusFromChart}
              onOriginClick={origin => {
                setFilters(prev => ({
                  ...prev,
                  origin,
                }))
                setPage(0)
              }}
            />
          </section>

          {/* Modal */}
          {selectedRow && (
            <DetailsModal
              row={selectedRow}
              onClose={() => setSelectedRow(null)}
            />
          )}
          
          <StatusGroupModal
            open={summaryTarget !== null}
            target={summaryTarget}
            loading={summaryLoading}
            rows={summaryRows}
            onClose={() => {
              setSummaryTarget(null)
              setSummaryRows([])
            }}
          />
          
          <ChatSidebar
            open={chatOpen}
            onClose={() => setChatOpen(false)}
            context={{
              stats,               // DashboardStats atual (baseado nos dados carregados)
              totalCount,          // total de registros com os filtros
              statusCounts,        // contagem por status (CRITICO, ATENCAO, BOM, EXCELENTE)
              filters,             // filtros atuais (origem, cidade, datas, score, etc.)
              sampleRows: data.slice(0, 50), // amostra dos cadastros (até 50, por ex.)
            }}
          />
        </div>
      </main>
    </div>
  )
}

// Função auxiliar para construir queries (mantida do código original)
function buildBaseQuery(filters: Filters) {
  let query = supabase.from('vw_clients_quality_enriched').select('*', { count: 'exact' }) as any

  if (filters.origin.trim()) {
    query = query.ilike('origin', `%${filters.origin.trim()}%`);
  }
  if (filters.city.trim()) {
    query = query.ilike('city', `%${filters.city.trim()}%`);
  }
  if (filters.region.trim()) {
    query = query.or(
      `region.ilike.%${filters.region.trim()}%,street.ilike.%${filters.region.trim()}%`
    );
  }
  if (filters.createdFrom) {
    query = query.gte('created_at_raw', filters.createdFrom);
  }
  if (filters.createdTo) {
    query = query.lte('created_at_raw', filters.createdTo + ' 23:59:59');
  }
  if (filters.scoreMin.trim()) {
    query = query.gte('score_total', Number(filters.scoreMin));
  }
  if (filters.scoreMax.trim()) {
    query = query.lte('score_total', Number(filters.scoreMax));
  }
  if (filters.status) {
    query = query.eq('status', filters.status)
  }

  return query;
}

// Componente App principal com roteamento
function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/analysis" element={<AnalysisPage />} />
        {/* Adicione outras rotas conforme necessário */}
      </Routes>
    </Router>
  )
}

export default App