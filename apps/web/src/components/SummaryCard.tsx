// src/components/SummaryCard.tsx
interface SummaryCardProps {
  label: string
  value: number
  description?: string
  tone?: 'red' | 'yellow' | 'emerald' | 'blue' | 'indigo'
  /** Delay opcional em ms para fazer efeito em cascata na animação */
  delayMs?: number
  onClick?: () => void
}

export function SummaryCard({
  label,
  value,
  description,
  tone = 'yellow',
  delayMs,
  onClick,
}: SummaryCardProps) {
  const toneClasses: Record<NonNullable<SummaryCardProps['tone']>, string> = {
    red: 'border-red-500/40 bg-red-500/5 shadow-red-900/30',
    yellow: 'border-yellow-500/40 bg-indigo-500/5 shadow-yellow-900/20',
    emerald: 'border-emerald-500/40 bg-emerald-500/5 shadow-emerald-900/20',
    blue: 'border-sky-500/40 bg-sky-500/5 shadow-sky-900/20',
    indigo: 'border-indigo-500/60 bg-indigo-500/5 shadow-indigo-900/30',
  }



  const pillToneClasses: Record<NonNullable<SummaryCardProps['tone']>, string> =
    {
      red: 'bg-red-500/10 text-red-300 border-red-500/40',
      yellow: 'bg-yellow-500/10 text-yellow-200 border-yellow-500/40',
      emerald: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/40',
      blue: 'bg-sky-500/10 text-sky-300 border-sky-500/40',
      indigo: 'bg-indigo-500/10 text-indigo-200 border-indigo-500/50',
    }
  const clickableClasses = onClick
    ? 'cursor-pointer hover:-translate-y-1 hover:shadow-xl active:scale-[0.99] focus:outline-none focus:ring-2 focus:ring-indigo-500/50'
    : 'cursor-default'

  return (
    <button
      type={onClick ? 'button' : 'button'}
      onClick={onClick}
      className={`
        group relative flex flex-col justify-between
        overflow-hidden rounded-xl border bg-slate-900/80 p-4
        transition-all duration-200
        animate-slide-up
        ${toneClasses[tone]}
        ${clickableClasses}
      `}
      style={delayMs ? { animationDelay: `${delayMs}ms` } : undefined}
    >
      {/* linha de brilho no topo */}
      <span
        className="
          pointer-events-none absolute inset-x-0 top-0 h-0.5
          bg-linear-to-r from-transparent via-white/40 to-transparent
          opacity-0 transition-opacity duration-200
          group-hover:opacity-100
        "
      />

      <div>
        <p className="text-[0.7rem] uppercase tracking-wide text-slate-400 mb-1">
          {label}
        </p>

        <p className="text-2xl md:text-3xl font-semibold tabular-nums">
          {value.toLocaleString('pt-BR')}
        </p>

        {description && (
          <p className="mt-2 text-[0.7rem] text-slate-500 leading-snug">
            {description}
          </p>
        )}
      </div>

      <div
        className={`
          mt-3 inline-flex items-center gap-1 rounded-full border px-2 py-1
          text-[0.65rem]
          ${pillToneClasses[tone]}
        `}
      >
        <span className="inline-block h-1.5 w-1.5 rounded-full bg-current" />
        <span>Dashboard QA</span>
      </div>
    </button>
  )
}