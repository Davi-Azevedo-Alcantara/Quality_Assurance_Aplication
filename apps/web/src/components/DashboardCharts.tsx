// src/components/DashboardCharts.tsx
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Legend,
} from 'recharts'
import type { DashboardStats, Status } from '../types/dashboard'
import { ChartTooltip } from './ChartTooltip'
import { FIELD_LABELS } from '../constants/fields'

interface DashboardChartsProps {
  stats: DashboardStats
  // opcionais: você pode usar para filtrar a tabela ao clicar nos gráficos
  onStatusClick?: (status: Status) => void
  onOriginClick?: (origin: string) => void
}

const STATUS_COLORS: Record<Status, string> = {
  CRITICO: '#f97373',
  ATENCAO: '#facc15',
  BOM: '#38bdf8',
  EXCELENTE: '#34d399',
}

export function DashboardCharts({
  stats,
  onStatusClick,
  onOriginClick,
}: DashboardChartsProps) {
  const hasStatusData = stats.statusChartData.some(d => d.value > 0)
  const hasOriginData = stats.bestOriginsChartData.length > 0

  return (
    <div className="flex flex-col gap-4">
      {/* Gráfico de Status */}
      <section className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 shadow-sm">
        <h3 className="text-sm font-semibold mb-2 flex items-center justify-between">
          <span>Distribuição por status</span>
          <span className="text-[0.65rem] text-slate-500">
            Clique em um status para explorar
          </span>
        </h3>

        {!hasStatusData ? (
          <p className="text-xs text-slate-500">
            Sem dados de status no recorte atual.
          </p>
        ) : (
          <div className="h-44 sm:h-52">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={stats.statusChartData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={40}
                  outerRadius={70}
                  paddingAngle={4}
                  stroke="#020617"
                  strokeWidth={2}
                  onClick={entry => {
                    const status = entry?.name as Status
                    if (status && onStatusClick) onStatusClick(status)
                  }}
                  className="cursor-pointer"
                >
                  {stats.statusChartData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={STATUS_COLORS[entry.name as Status]}
                    />
                  ))}
                </Pie>
                <RechartsTooltip content={<ChartTooltip />} 
                cursor={false}/>
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
      </section>

      {/* Gráfico de melhores origens + campos mais ausentes + piores origens */}
      <section className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 shadow-sm space-y-4">
        {/* Melhores origens (gráfico de barras) */}
        <div>
          <h3 className="text-sm font-semibold mb-2 flex items-center justify-between">
            <span>Origens com melhor média</span>
            {hasOriginData && (
              <span className="text-[0.65rem] text-slate-500">
                Clique em uma barra para filtrar pela origem
              </span>
            )}
          </h3>

          {!hasOriginData ? (
            <p className="text-xs text-slate-500">
              Sem dados para calcular as melhores origens.
            </p>
          ) : (
            <div className="h-40 sm:h-48">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={stats.bestOriginsChartData}
                  margin={{ top: 8, left: -16, right: 8, bottom: 24 }}
                >
                  <XAxis
                    dataKey="origin"
                    height={40}
                    tickLine={false}
                    axisLine={false}
                    tick={{
                      fontSize: 10,
                      fill: '#9ca3af',
                    }}
                    angle={-30}
                    textAnchor="end"
                    interval={0}
                    tickFormatter={(v: string) =>
                      v.length > 12 ? v.slice(0, 12) + '…' : v
                    }
                  />
                  <YAxis
                    tickLine={false}
                    axisLine={false}
                    tick={{ fontSize: 10, fill: '#9ca3af' }}
                    domain={['dataMin - 5', 'dataMax + 5']}
                  />
                  <RechartsTooltip content={<ChartTooltip />}
                  cursor={false} />

                  <Legend
                    verticalAlign="top"
                    align="right"
                    wrapperStyle={{
                      fontSize: 10,
                      color: '#9ca3af',
                    }}
                  />
                  <Bar
                    dataKey="avgScore"
                    name="Média"
                    radius={[4, 4, 0, 0]}
                    fill="#38bdf8"
                    className="cursor-pointer"
                    onClick={data => {
                      const origin = (data as any).origin as string
                      if (origin && onOriginClick) onOriginClick(origin)
                    }}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Campos mais ausentes + piores origens (lista) */}
        <div className="grid gap-4 md:grid-cols-2">
          {/* Campos mais ausentes */}
          <div className="rounded-lg border border-slate-800/70 bg-slate-950/40 p-3">
            <h4 className="text-[0.8rem] font-semibold mb-2">
              Campos mais ausentes
            </h4>
            <ul className="space-y-1 text-xs text-slate-300">
              {stats.topMissing.length === 0 && (
                <li className="text-slate-500">
                  Nenhum campo ausente detectado no recorte atual.
                </li>
              )}

              {stats.topMissing.map(([field, count]) => {
                const label = FIELD_LABELS[field] ?? field

                return (
                  <li
                    key={field}
                    className="flex items-center justify-between gap-2"
                  >
                    <span className="truncate" title={label}>
                      {label}
                    </span>
                    <span className="text-slate-400">{count}</span>
                  </li>
                )
              })}
            </ul>
          </div>

          {/* Piores origens (lista compacta) */}
          <div className="rounded-lg border border-slate-800/70 bg-slate-950/40 p-3">
            <h4 className="text-[0.8rem] font-semibold mb-2">
              Origens com pior média
            </h4>
            <ul className="space-y-1 text-xs text-slate-300">
              {stats.worstOrigins.length === 0 && (
                <li className="text-slate-500">
                  Sem dados para calcular as piores origens.
                </li>
              )}

              {stats.worstOrigins.map(o => (
                <li
                  key={o.origin}
                  className="
                    flex items-baseline justify-between gap-3
                    cursor-pointer rounded px-1 py-0.5 
                    hover:bg-slate-800/70 transition
                  "
                  onClick={() => onOriginClick?.(o.origin)}
                >
                  {/* Nome da origem */}
                  <span
                    className="
                      min-w-0 flex-1 pr-2 
                      truncate 
                    "
                    title={o.origin}
                  >
                    {o.origin}
                  </span>

                  {/* Valor (score + quantidade) */}
                  <span
                    className="
                      text-slate-400 
                      text-right 
                      whitespace-nowrap 
                      tabular-nums
                    "
                  >
                    {o.avgScore.toFixed(1)} ({o.count})
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </div>
  )
}
