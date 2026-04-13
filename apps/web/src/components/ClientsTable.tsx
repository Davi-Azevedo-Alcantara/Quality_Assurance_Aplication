// src/components/ClientsTable.tsx
import type { QualityRow } from '../types/dashboard'
import { StatusPill } from './StatusPill'
import { exportToCsv } from '../utils/exportCsv'

interface ClientsTableProps {
  data: QualityRow[]
  loading: boolean
  error: string | null
  page: number
  pageSize: number
  totalCount: number
  onPageChange: (page: number) => void
  onPageSizeChange: (size: number) => void
  onSelectRow: (row: QualityRow) => void
  selectedRow: QualityRow | null
}

export function ClientsTable({
  data,
  loading,
  error,
  page,
  pageSize,
  totalCount,
  onPageChange,
  onPageSizeChange,
  onSelectRow,
  selectedRow,
}: ClientsTableProps) {
  return (
    <div className="space-y-3">
      {/* CARD */}
      <div className="w-full rounded-xl border border-slate-800 bg-slate-900/70 overflow-hidden">
        
        {/* Header */}
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between px-4 py-2 border-b border-slate-800">
          <h2 className="text-sm font-semibold">Cadastros</h2>

          <div className="flex items-center gap-2 justify-between sm:justify-end">
            {loading && (
              <span className="text-[0.7rem] text-slate-400">
                Carregando dados...
              </span>
            )}
            {error && (
              <span className="text-[0.7rem] text-red-400">{error}</span>
            )}

            <button
              onClick={() => exportToCsv(data)}
              className="rounded-md border border-slate-700 bg-slate-800 text-slate-200 px-3 py-1 text-xs hover:border-indigo-500 hover:bg-slate-700 transition-colors"
            >
              Exportar CSV
            </button>
          </div>
        </div>

        {/* TABLE SCROLL */}
        <div
          className="overflow-x-auto text-xs max-h-[55vh] md:max-h-[60vh] lg:max-h-[62vh] chat-scroll"
        >
          <table className="min-w-full border-collapse">
            <thead className="bg-slate-900 sticky top-0 z-10">
              <tr className="text-slate-400">
                <th className="px-3 py-2 text-left">Nome</th>
                <th className="px-3 py-2 text-left">Origem</th>
                <th className="px-3 py-2 text-left">Cidade</th>
                <th className="px-3 py-2 text-right">Score</th>
                <th className="px-3 py-2 text-left">Status</th>
                <th className="px-3 py-2 text-left">Criado em</th>
              </tr>
            </thead>

            <tbody>
              {data.map((row, idx) => (
                <tr
                  key={row.advbox_id}
                  onClick={() => onSelectRow(row)}
                  className={`cursor-pointer border-t border-slate-800 hover:bg-slate-800/70 transition-colors
                    ${idx % 2 === 0 ? 'bg-slate-900/40' : ''} 
                    ${selectedRow?.advbox_id === row.advbox_id ? 'ring-1 ring-indigo-500/60' : ''}`}
                >
                  <td className="px-3 py-2">
                    {row.name ?? <span className="text-slate-500">—</span>}
                  </td>
                  <td className="px-3 py-2 text-slate-300">{row.origin ?? '—'}</td>
                  <td className="px-3 py-2 text-slate-300">{row.city ?? '—'}</td>
                  <td className="px-3 py-2 text-right font-semibold">
                    {row.score_total.toFixed(1)}
                  </td>
                  <td className="px-3 py-2">
                    <StatusPill status={row.status} />
                  </td>
                  <td className="px-3 py-2 text-slate-400">
                    {row.created_at_raw
                      ? new Date(row.created_at_raw).toLocaleDateString('pt-BR')
                      : '—'}
                  </td>
                </tr>
              ))}

              {data.length === 0 && !loading && (
                <tr>
                  <td className="px-3 py-6 text-center text-slate-500" colSpan={6}>
                    Nenhum cadastro encontrado com os filtros atuais.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* PAGINATION */}
      <div className="flex items-center justify-between px-4 py-3 text-xs text-slate-400">
        <div>
          {totalCount > 0 ? (
            <span>
              Mostrando{' '}
              <span className="font-semibold text-slate-200">
                {page * pageSize + 1}
              </span>{' '}
              até{' '}
              <span className="font-semibold text-slate-200">
                {Math.min((page + 1) * pageSize, totalCount)}
              </span>{' '}
              de{' '}
              <span className="font-semibold text-slate-200">{totalCount}</span>{' '}
              registros
            </span>
          ) : (
            <span>Nenhum registro encontrado.</span>
          )}
        </div>

        <div className="flex items-center gap-3">
          <select
            className="rounded-md border border-slate-700 bg-slate-900 px-2 py-1 text-xs outline-none focus:border-indigo-500"
            value={pageSize}
            onChange={e => onPageSizeChange(Number(e.target.value))}
          >
            <option value={20}>20 p/ página</option>
            <option value={50}>50 p/ página</option>
            <option value={100}>100 p/ página</option>
          </select>

          <div className="inline-flex items-center gap-1">
            <button
              className="rounded-md border border-slate-700 px-2 py-1 disabled:opacity-40 disabled:cursor-not-allowed hover:border-indigo-500"
              onClick={() => onPageChange(Math.max(page - 1, 0))}
              disabled={page === 0 || loading}
            >
              Anterior
            </button>

            <span className="px-1">
              Página{' '}
              <span className="font-semibold text-slate-200">
                {totalCount === 0 ? 0 : page + 1}
              </span>
            </span>

            <button
              className="rounded-md border border-slate-700 px-2 py-1 disabled:opacity-40 disabled:cursor-not-allowed hover:border-indigo-500"
              onClick={() => {
                const maxPage = Math.max(Math.ceil(totalCount / pageSize) - 1, 0)
                onPageChange(Math.min(page + 1, maxPage))
              }}
              disabled={loading || (page + 1) * pageSize >= totalCount}
            >
              Próxima
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
