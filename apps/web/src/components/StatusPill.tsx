// src/components/StatusPill.tsx
import type { Status } from '../types/dashboard'

interface StatusPillProps {
  status: Status
  size?: 'sm' | 'md'
}

const LABELS: Record<Status, string> = {
  CRITICO: 'Crítico',
  ATENCAO: 'Atenção',
  BOM: 'Bom',
  EXCELENTE: 'Excelente',
}

const STYLES: Record<Status, string> = {
  CRITICO:
    'border-red-500/50 bg-red-500/10 text-red-300 group-hover:bg-red-500/15',
  ATENCAO:
    'border-amber-500/50 bg-amber-500/10 text-amber-200 group-hover:bg-amber-500/15',
  BOM: 'border-sky-500/50 bg-sky-500/10 text-sky-200 group-hover:bg-sky-500/15',
  EXCELENTE:
    'border-emerald-500/50 bg-emerald-500/10 text-emerald-200 group-hover:bg-emerald-500/15',
}

export function StatusPill({ status, size = 'md' }: StatusPillProps) {
  const baseSize =
    size === 'sm'
      ? 'px-2 py-0.5 text-[0.65rem]'
      : 'px-2.5 py-0.5 text-[0.7rem]'

  return (
    <span
      className={`
        inline-flex items-center gap-1 rounded-full border
        font-medium
        transition-all duration-150
        ${baseSize}
        ${STYLES[status]}
      `}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      <span>{LABELS[status]}</span>
    </span>
  )
}
