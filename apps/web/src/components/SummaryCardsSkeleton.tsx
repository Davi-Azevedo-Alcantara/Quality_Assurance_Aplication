// src/components/SummaryCardsSkeleton.tsx
export function SummaryCardsSkeleton() {
  // mesmos breakpoints de colunas do SummaryCards
  return (
    <section
      className="
        grid gap-4
        grid-cols-1
        sm:grid-cols-2
        lg:grid-cols-3
        xl:grid-cols-5
      "
    >
      {Array.from({ length: 5 }).map((_, idx) => (
        <div
          key={idx}
          className="
            rounded-xl border border-slate-800/70 bg-slate-900/80
            p-4 flex flex-col justify-between
            animate-pulse
          "
        >
          <div className="space-y-2">
            <div className="h-3 w-24 rounded bg-slate-700/70" />
            <div className="h-7 w-20 rounded bg-slate-600/80" />
            <div className="h-3 w-32 rounded bg-slate-700/60" />
          </div>

          <div className="mt-4 h-5 w-24 rounded-full bg-slate-800/80" />
        </div>
      ))}
    </section>
  )
}
