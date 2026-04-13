import type { Filters } from './FiltersBar'

interface LowScoreSwitchProps {
  filters: Filters
  setFilters: (fn: (prev: Filters) => Filters) => void
  lowScoreCount?: number
}

export function LowScoreSwitch({ filters, setFilters, lowScoreCount }: LowScoreSwitchProps) {
  const isActive = filters.scoreMax === '25'

  const toggle = () => {
    setFilters(prev =>
      isActive
        ? { ...prev, scoreMin: '', scoreMax: '' } // desligar
        : { ...prev, scoreMin: '', scoreMax: '25' } // ligar
    )
  }

  return (
    <div className="relative group">
      {/* Botão principal (switch + label) */}
      <button
        onClick={toggle}
        className="flex items-center gap-3 select-none"
        type="button"
      >
        {/* Indicador ON/OFF + ícone */}
        <span
          className={`flex items-center gap-1 text-xs font-semibold transition-colors duration-300 ${
            isActive ? 'text-red-400' : 'text-slate-500'
          }`}
        >
          <span>{isActive ? '🔴' : '⚪'}</span>
          <span>{isActive ? 'ON' : 'OFF'}</span>
        </span>

        {/* Switch visual */}
        <div
          className={`
            relative w-14 h-7 rounded-full transition-all duration-300
            ${isActive
              ? 'bg-red-600 shadow-[0_0_14px_rgba(248,113,113,0.7)]'
              : 'bg-slate-600 shadow-inner'}
          `}
        >
          <div
            className={`
              absolute top-0.5 h-6 w-6 rounded-full bg-white shadow
              transition-all duration-300 ease-out
              ${isActive ? 'translate-x-7 scale-110' : 'translate-x-1 scale-100'}
              group-active:scale-95
            `}
          />
        </div>

        {/* Rótulo + badge */}
        <span
          className={`flex items-center gap-2 text-sm font-medium transition-colors duration-300 ${
            isActive ? 'text-red-300' : 'text-slate-300'
          }`}
        >
          <span>Scores baixos</span>

          {typeof lowScoreCount === 'number' && (
            <span className="inline-flex items-center justify-center rounded-full bg-red-600/80 text-[0.65rem] px-2 py-0.5 text-white">
              {lowScoreCount}
            </span>
          )}
        </span>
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
        Mostra apenas cadastros com score até 25 pontos (baixa qualidade).
      </div>
    </div>
  )
}
