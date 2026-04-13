// src/types/dashboard.ts
export type Status = 'CRITICO' | 'ATENCAO' | 'BOM' | 'EXCELENTE'

export interface QualityRow {
  advbox_id: number
  name: string | null
  origin: string | null
  city: string | null
  state: string | null
  region: string | null
  street: string | null
  created_at_raw: string | null
  birthdate: string | null
  score_total: number
  status: Status
  dim_identificacao: number
  dim_contato: number
  dim_endereco: number
  dim_perfil: number
  dim_consistencia: number
  flags: string[] | null
  missing_fields: string[] | null
  evaluated_at: string
}

export interface DashboardStats {
  total: number
  byStatus: Record<Status, number>
  topMissing: [string, number][]
  bestOrigins: { origin: string; avgScore: number; count: number }[]
  worstOrigins: { origin: string; avgScore: number; count: number }[]
  statusChartData: { name: Status; value: number }[]
  bestOriginsChartData: { origin: string; avgScore: number }[]
  worstOriginsChartData: { origin: string; avgScore: number }[]
}
