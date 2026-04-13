import type { QualityRow } from '../types/dashboard'
import { FIELD_LABELS } from '../constants/fields'

export function exportToCsv(rows: QualityRow[]) {
  if (!rows.length) {
    alert('Não há dados para exportar no recorte atual.')
    return
  }

  const columns: { key: keyof QualityRow | 'score_total' | 'status' | 'created_at_raw' | 'advbox_id'; label: string }[] = [
    { key: 'advbox_id', label: 'ID ADVBOX' },
    { key: 'name', label: FIELD_LABELS.name },
    { key: 'origin', label: FIELD_LABELS.origin },
    { key: 'city', label: FIELD_LABELS.city },
    { key: 'region', label: FIELD_LABELS.region },
    { key: 'score_total', label: 'Score total' },
    { key: 'status', label: 'Status' },
    { key: 'created_at_raw', label: 'Criado em' },
  ]

  // Cabeçalho
  const headerLine = columns.map(col => col.label).join(';')

  // Função para garantir que caracteres especiais e vírgulas sejam tratadas corretamente
  const escapeCsvValue = (value: string | number) => {
    if (value == null) return ''
    let stringValue = String(value)
    
    // Se o valor contém vírgula ou quebra de linha, adiciona aspas
    if (stringValue.includes(';') || stringValue.includes('\n') || stringValue.includes('"')) {
      stringValue = `"${stringValue.replace(/"/g, '""')}"` // Escapa as aspas internas
    }
    
    return stringValue
  }

  // Cria as linhas do CSV
  const csvRows = [
    headerLine,
    ...rows.map(r =>
      columns
        .map(col => {
          const value =
            col.key === 'score_total'
              ? r.score_total
              : col.key === 'created_at_raw'
              ? r.created_at_raw ?? ''
              : (r as any)[col.key] ?? ''
          
          return escapeCsvValue(value)
        })
        .join(';')
    ),
  ]

  //BOM (Byte Order Mark) para UTF-8
  const bom = '\uFEFF'
  const blob = new Blob([bom + csvRows.join('\n')], {
    type: 'text/csv;charset=utf-8;',
  })
  
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `qa_cadastros_${new Date().toISOString().slice(0, 10)}.csv`
  a.click()
  URL.revokeObjectURL(url)
}
