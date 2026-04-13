// Tooltip customizado com fade-in
interface ChartTooltipProps {
  active?: boolean
  payload?: Array<{
    payload: any; color: string; name: string; value: number 
}>
  label?: string
}

export function ChartTooltip({ active, payload, label }: ChartTooltipProps) {
  if (!active || !payload || !payload.length) return null

  const item = payload[0]
  const color =
    // pega a cor do próprio ponto (Pie/Bar)
    (item.payload && (item.payload as any).fill) ||
    (item as any).color ||
    '#38bdf8'

  return (
    <div
      className="
        chart-tooltip 
        bg-[#020617] 
        border border-slate-700 
        text-slate-200 
        text-xs 
        px-3 py-2 
        rounded-lg 
        shadow-xl 
        pointer-events-none
      "
    >
      {label && (
        <p className="font-medium mb-1 text-slate-300">
          {label}
        </p>
      )}

      {payload.map((entry, idx) => (
        <div key={idx} className="flex items-center gap-2">
          <span
            className="inline-block w-2 h-2 rounded-full"
            style={{ backgroundColor: color }}
          />
          <span>{entry.name}: {entry.value}</span>
        </div>
      ))}
    </div>
  )
}
