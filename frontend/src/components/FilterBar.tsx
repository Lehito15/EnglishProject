import type { Filters } from '../types'

const CHIPS: { key: keyof Filters; label: string }[] = [
  { key: 'quiet', label: 'Quiet' },
  { key: 'sockets', label: 'Sockets' },
  { key: 'groupWork', label: 'Group work' },
  { key: 'openNow', label: 'Open now' },
  { key: 'favourites', label: '★ Favourites' },
]

const chip = (active: boolean) =>
  `shrink-0 rounded-full px-4 py-1.5 text-sm font-bold transition ${
    active ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30' : 'bg-white text-navy-900 ring-1 ring-blue-100 hover:bg-blue-50'
  }`

export function FilterBar({ filters, onChange }: { filters: Filters; onChange: (f: Filters) => void }) {
  const noneActive = Object.values(filters).every((v) => !v)
  const clear = Object.fromEntries(Object.keys(filters).map((k) => [k, false])) as unknown as Filters
  return (
    <div className="-mx-4 flex gap-2 overflow-x-auto px-4 py-1 [scrollbar-width:none]">
      <button type="button" aria-pressed={noneActive} onClick={() => onChange(clear)} className={chip(noneActive)}>
        All
      </button>
      {CHIPS.map(({ key, label }) => (
        <button
          key={key}
          type="button"
          aria-pressed={filters[key]}
          onClick={() => onChange({ ...filters, [key]: !filters[key] })}
          className={chip(filters[key])}
        >
          {label}
        </button>
      ))}
    </div>
  )
}
