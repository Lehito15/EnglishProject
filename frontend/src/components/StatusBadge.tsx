import type { Status } from '../types'

const STATUS: Record<Status, { label: string; dot: string }> = {
  FREE: { label: 'Free', dot: 'bg-emerald-500' },
  BUSY: { label: 'Busy', dot: 'bg-amber-400' },
  FULL: { label: 'Full', dot: 'bg-rose-500' },
}

/** Coloured dot + label, as on the flyer. */
export function StatusBadge({ status, closed, size = 'md' }: { status: Status; closed?: boolean; size?: 'md' | 'lg' }) {
  const s = closed ? { label: 'Closed', dot: 'bg-slate-400' } : STATUS[status]
  const big = size === 'lg'
  return (
    <span className={`inline-flex items-center gap-2 font-bold text-navy-900 ${big ? 'text-lg' : 'text-[15px]'}`}>
      <span className={`${big ? 'h-4 w-4' : 'h-3 w-3'} rounded-full ${s.dot}`} />
      {s.label}
    </span>
  )
}

const BAR_COLOR: Record<Status, string> = {
  FREE: 'bg-emerald-500',
  BUSY: 'bg-amber-400',
  FULL: 'bg-rose-500',
}

export function SeatBar({ occupied, capacity, status }: { occupied: number; capacity: number; status: Status }) {
  const percent = capacity > 0 ? (occupied / capacity) * 100 : 100
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-blue-100" role="presentation">
      <div className={`h-full rounded-full transition-all duration-700 ${BAR_COLOR[status]}`} style={{ width: `${percent}%` }} />
    </div>
  )
}
