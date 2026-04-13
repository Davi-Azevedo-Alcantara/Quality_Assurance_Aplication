// src/components/DetailsModal.tsx
import type { QualityRow } from '../types/dashboard'
import { FIELD_LABELS, FIELDS_ORDER } from '../constants/fields'
import { StatusPill } from './StatusPill'

interface DetailsModalProps {
  row: QualityRow
  onClose: () => void
}

export function DetailsModal({ row, onClose }: DetailsModalProps) {
  const missing = row.missing_fields ?? []

  const formatValue = (key: keyof QualityRow, value: any) => {
    if (!value) return ''
    if (key === 'birthdate' || key === 'created_at_raw') {
      const d = new Date(value)
      if (!isNaN(d.getTime())) {
        return d.toLocaleDateString('pt-BR')
      }
    }
    return String(value)
  }

  return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm fade-in"
        onClick={onClose}
      >
        <div
          className="w-full max-w-3xl max-h-[80vh] overflow-auto rounded-2xl border border-slate-700 bg-slate-900 p-4 sm:p-5 shadow-2xl text-xs modal-animate"
          onClick={e => e.stopPropagation()}
        >
        {/* Cabeçalho */}
        <div className="flex items-start justify-between mb-3">
          <div>
            <h3 className="text-sm font-semibold">Detalhes do cadastro</h3>
            <p className="text-slate-300 mt-1">
              {row.name ?? 'Sem nome'}{' '}
              <span className="text-slate-600">·</span>{' '}
              {row.origin ?? 'Sem origem'}
            </p>
            <p className="text-[0.7rem] text-slate-500 mt-1">
              ID ADVBOX: {row.advbox_id}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <StatusPill status={row.status} />
            <button
              onClick={onClose}
              className="rounded-full border border-slate-600 px-2 py-1 text-[0.7rem] text-slate-300 hover:border-indigo-400 hover:text-indigo-200"
            >
              Fechar
            </button>
          </div>
        </div>

        {/* Conteúdo */}
        <div className="grid gap-4 md:grid-cols-[2fr,1fr]">
          {/* Coluna esquerda: todos os campos */}
          <div className="space-y-2">
            {FIELDS_ORDER.map(fieldKey => {
              const label = FIELD_LABELS[fieldKey as string] ?? fieldKey
              const value = formatValue(fieldKey, (row as any)[fieldKey])
              const isMissing = missing.includes(fieldKey as string)

              return (
                <div
                  key={fieldKey as string}
                  className="flex justify-between gap-2 border-b border-slate-800 pb-1"
                >
                  <div>
                    <p className="text-[0.7rem] text-slate-400">{label}</p>
                    <p
                      className={`text-xs ${
                        isMissing && !value
                          ? 'text-red-300'
                          : 'text-slate-200'
                      }`}
                    >
                      {value || (isMissing ? 'Não preenchido' : '—')}
                    </p>
                  </div>
                  {isMissing && (
                    <span className="self-center rounded-full border border-red-500/50 bg-red-500/10 px-2 py-0.5 text-[0.65rem] text-red-200">
                      Faltando
                    </span>
                  )}
                </div>
              )
            })}
          </div>

          {/* Coluna direita: resumo dos faltantes */}
          <div className="rounded-xl border border-slate-800 bg-slate-900 p-3">
            <h4 className="text-[0.8rem] font-semibold mb-2">
              Campos faltando
            </h4>
            {missing.length === 0 ? (
              <p className="text-[0.7rem] text-emerald-300">
                Nenhum campo ausente para este cadastro. 🎉
              </p>
            ) : (
              <ul className="space-y-1">
                {missing.map(field => (
                  <li
                    key={field}
                    className="flex justify-between gap-2 text-[0.75rem]"
                  >
                    <span>{FIELD_LABELS[field] ?? field}</span>
                    <span className="text-slate-500 text-[0.65rem]">
                      ({field})
                    </span>
                  </li>
                ))}
              </ul>
            )}

            <div className="mt-3 border-t border-slate-800 pt-2 text-[0.65rem] text-slate-500">
              Score total:{' '}
              <span className="text-slate-200 font-semibold">
                {row.score_total.toFixed(1)}
              </span>
              <br />
              Criado em:{' '}
              <span className="text-slate-300">
                {row.created_at_raw
                  ? new Date(row.created_at_raw).toLocaleDateString('pt-BR')
                  : '—'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
