// src/components/FiltersBar.tsx
import { useState } from 'react'
import { XCircleIcon } from '@heroicons/react/24/solid'

export interface Filters {
  origin: string
  city: string
  region: string
  createdFrom: string
  createdTo: string
  scoreMin: string
  scoreMax: string
  status: string
}

interface FiltersBarProps {
  filters: Filters
  onChange: (field: keyof Filters, value: string) => void
  onQuickLowScore: () => void
}

export function FiltersBar({ filters, onChange }: FiltersBarProps) {
  const [open, setOpen] = useState(false)

  // Função para resetar todos os filtros
  const handleResetFilters = () => {
    onChange('origin', '');
    onChange('city', '');
    onChange('region', '');
    onChange('createdFrom', '');
    onChange('createdTo', '');
    onChange('scoreMin', '');
    onChange('scoreMax', '');
    onChange('status', '');
  };

  return (
    <div className="space-y-3">
      {/* Cabeçalho dos filtros com botão */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-sm font-semibold text-slate-100">Filtros</h2>
          <p className="text-[0.7rem] text-slate-500 hidden sm:block">
            Use os filtros para refinar a lista de cadastros por origem, cidade, datas ou score.
          </p>
        </div>

        <div className="flex gap-3">
          {/* Botão de Mostrar/Ocultar filtros */}
          <button
            type="button"
            onClick={() => setOpen(prev => !prev)}
            className="inline-flex items-center justify-center gap-1 rounded-md border border-slate-700 bg-slate-900/70 px-3 py-1.5 text-xs sm:text-sm text-slate-100 hover:border-indigo-500 hover:bg-slate-800 transition-all duration-150 active:scale-[0.97]"
          >
            {open ? 'Ocultar filtros' : 'Mostrar filtros'}
            <span className="text-[0.7rem]">
              {open ? '▲' : '▼'}
            </span>
          </button>

          {/* Botão Limpar Filtros (estilo mais elegante e menor) */}

<button
  type="button"
  onClick={handleResetFilters}
  className="inline-flex items-center justify-center gap-2 rounded-md border border-slate-600 bg-slate-700 px-6 py-2 text-sm font-medium text-slate-100 shadow-lg hover:shadow-xl hover:bg-slate-600 hover:border-slate-500 transition-all duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-indigo-400"
>
  <XCircleIcon className="h-5 w-5 text-slate-300" />
  Limpar Filtros
</button>

        </div>
      </div>

      {/* Conteúdo dos filtros – só aparece quando open = true */}
      {open && (
        <div className="space-y-3 fade-in">
          {/* Linha 1 – campos principais */}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="block text-[0.7rem] text-slate-400 mb-1">Origem</label>
              <input
                className="w-full rounded-md border border-slate-700 bg-slate-950/60 px-2.5 py-1.5 text-xs sm:text-sm outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/60 transition"
                value={filters.origin}
                onChange={e => onChange('origin', e.target.value)}
                placeholder="Ex.: GV - ADNE"
              />
            </div>

            <div>
              <label className="block text-[0.7rem] text-slate-400 mb-1">Cidade</label>
              <input
                className="w-full rounded-md border border-slate-700 bg-slate-950/60 px-2.5 py-1.5 text-xs sm:text-sm outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/60 transition"
                value={filters.city}
                onChange={e => onChange('city', e.target.value)}
                placeholder="Ex.: GOVERNADOR VALADARES"
              />
            </div>

            <div>
              <label className="block text-[0.7rem] text-slate-400 mb-1">Bairro / Rua</label>
              <input
                className="w-full rounded-md border border-slate-700 bg-slate-950/60 px-2.5 py-1.5 text-xs sm:text-sm outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/60 transition"
                value={filters.region}
                onChange={e => onChange('region', e.target.value)}
                placeholder="Bairro ou parte do endereço"
              />
            </div>

            <div className="flex gap-2">
              <div className="flex-1">
                <label className="block text-[0.7rem] text-slate-400 mb-1">Criado de</label>
                <input
                  type="date"
                  className="w-full rounded-md border border-slate-700 bg-slate-950/60 px-2.5 py-1.5 text-xs sm:text-sm outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/60 transition"
                  value={filters.createdFrom}
                  onChange={e => onChange('createdFrom', e.target.value)}
                />
              </div>
              <div className="flex-1">
                <label className="block text-[0.7rem] text-slate-400 mb-1">até</label>
                <input
                  type="date"
                  className="w-full rounded-md border border-slate-700 bg-slate-950/60 px-2.5 py-1.5 text-xs sm:text-sm outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/60 transition"
                  value={filters.createdTo}
                  onChange={e => onChange('createdTo', e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Linha 2 – score + botão rápido */}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1fr,1fr,auto] items-end">
            <div>
              <label className="block text-[0.7rem] text-slate-400 mb-1">Score mínimo</label>
              <input
                type="number"
                className="w-full rounded-md border border-slate-700 bg-slate-950/60 px-2.5 py-1.5 text-xs sm:text-sm outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/60 transition"
                value={filters.scoreMin}
                onChange={e => onChange('scoreMin', e.target.value)}
                placeholder="Ex.: 0"
              />
            </div>

            <div>
              <label className="block text-[0.7rem] text-slate-400 mb-1">Score máximo</label>
              <input
                type="number"
                className="w-full rounded-md border border-slate-700 bg-slate-950/60 px-2.5 py-1.5 text-xs sm:text-sm outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/60 transition"
                value={filters.scoreMax}
                onChange={e => onChange('scoreMax', e.target.value)}
                placeholder="Ex.: 25"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
