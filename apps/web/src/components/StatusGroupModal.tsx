// src/components/StatusGroupModal.tsx
import type { QualityRow, Status } from '../types/dashboard'
import { StatusPill } from './StatusPill' // se estiver em outro lugar, ajusta o import

type SummaryTarget = 'TOTAL' | Status

interface StatusGroupModalProps {
  open: boolean
  target: SummaryTarget | null
  loading: boolean
  rows: QualityRow[]
  onClose: () => void
}

const TARGET_LABEL: Record<SummaryTarget, string> = {
  TOTAL: 'Todos os cadastros',
  CRITICO: 'Cadastros críticos',
  ATENCAO: 'Cadastros em atenção',
  BOM: 'Cadastros bons',
  EXCELENTE: 'Cadastros excelentes',
}

export function StatusGroupModal({
  open,
  target,
  loading,
  rows,
  onClose,
}: StatusGroupModalProps) {
  if (!open || !target) return null

  const title = TARGET_LABEL[target]

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/70 animate-backdrop-in"
      onClick={onClose}
    >
      <div
        className="w-full max-w-5xl max-h-[80vh] rounded-2xl border border-slate-700 bg-slate-900/95 shadow-2xl p-4 md:p-5 modal-animate flex flex-col"
        onClick={e => e.stopPropagation()}
      >
        {/* Cabeçalho */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <div>
            <h3 className="text-base md:text-lg font-semibold text-slate-50">
              {title}
            </h3>
            <p className="text-[0.75rem] text-slate-400 mt-1">
              {loading
                ? 'Carregando cadastros...'
                : `Exibindo ${rows.length} registro(s) deste grupo.`}
            </p>
          </div>

          <button
            onClick={onClose}
            className="rounded-full border border-slate-600 px-3 py-1 text-[0.75rem] text-slate-200 hover:border-indigo-400 hover:text-indigo-200 transition-colors"
          >
            Fechar
          </button>
        </div>

        {/* Conteúdo */}
        <div className="mt-2 flex-1 overflow-auto rounded-xl border border-slate-800 bg-slate-950/40">
          {loading ? (
            <div className="p-6 text-center text-xs text-slate-400">
              Carregando...
            </div>
          ) : rows.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-400">
              Nenhum cadastro encontrado para este grupo com os filtros atuais.
            </div>
          ) : (
            <table className="w-full border-collapse text-xs">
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
                {rows.map(row => (
                  <tr
                    key={row.advbox_id}
                    className="border-t border-slate-800 hover:bg-slate-800/60"
                  >
                    <td className="px-3 py-2">
                      {row.name ?? (
                        <span className="text-slate-500">—</span>
                      )}
                    </td>
                    <td className="px-3 py-2 text-slate-300">
                      {row.origin ?? '—'}
                    </td>
                    <td className="px-3 py-2 text-slate-300">
                      {row.city ?? '—'}
                    </td>
                    <td className="px-3 py-2 text-right font-semibold">
                      {row.score_total.toFixed(1)}
                    </td>
                    <td className="px-3 py-2">
                      <StatusPill status={row.status} />
                    </td>
                    <td className="px-3 py-2 text-slate-400">
                      {row.created_at_raw
                        ? new Date(
                            row.created_at_raw
                          ).toLocaleDateString('pt-BR')
                        : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <p className="mt-2 text-[0.65rem] text-slate-500">
          * Por performance, a lista pode estar limitada a um número máximo de
          registros.
        </p>
      </div>
    </div>
  )
}
