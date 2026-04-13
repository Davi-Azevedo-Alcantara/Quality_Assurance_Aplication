// src/components/SummaryCards.tsx
import { SummaryCard } from './SummaryCard'

interface SummaryCardsProps {
  total: number
  criticos: number
  atencao: number
  bons: number
  excelentes: number
  onClickTotal?: () => void
  onClickCriticos?: () => void
  onClickAtencao?: () => void
  onClickBons?: () => void
  onClickExcelentes?: () => void
}

export function SummaryCards({
  total,
  criticos,
  atencao,
  bons,
  excelentes,
  onClickTotal,
  onClickCriticos,
  onClickAtencao,
  onClickBons,
  onClickExcelentes,
}: SummaryCardsProps) {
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
      <SummaryCard
        label="Total de clientes"
        value={total}
        description="Todos os cadastros encontrados com os filtros"
        tone="indigo"
        delayMs={0}
        onClick={onClickTotal}
      />

      <SummaryCard
        label="Críticos"
        value={criticos}
        description="Cadastros com baixa qualidade"
        tone="red"
        delayMs={60}
        onClick={onClickCriticos}
      />

      <SummaryCard
        label="atenção"
        value={atencao}
        description="Cadastros que precisam de revisão"
        tone="yellow"
        delayMs={120}
        onClick={onClickAtencao}
      />

      <SummaryCard
        label="Bons"
        value={bons}
        description="Cadastros com boa consistência"
        tone="blue"
        delayMs={180}
        onClick={onClickBons}
      />

      <SummaryCard
        label="Excelentes"
        value={excelentes}
        description="Cadastros muito completos"
        tone="emerald"
        delayMs={240}
        onClick={onClickExcelentes}
      />
    </section>
  )
}
