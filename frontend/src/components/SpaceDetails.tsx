import { ChevronLeft, Clock, LogIn, LogOut, MapPin, Star } from 'lucide-react'
import { useEffect } from 'react'
import type { ReportLevel, StudySpace } from '../types'
import { TYPE_LABEL, openingHours, timeAgo } from '../lib/format'
import { amenityList } from './Amenities'
import { SpacePhoto } from './SpacePhoto'
import { SeatBar, StatusBadge } from './StatusBadge'

interface Props {
  space: StudySpace
  now: number
  checkedIn: boolean
  checkedInElsewhere: boolean
  busy: boolean
  onClose: () => void
  onCheckIn: () => void
  onCheckOut: () => void
  onReport: (level: ReportLevel) => void
}

const REPORTS: { level: ReportLevel; label: string }[] = [
  { level: 'QUIET', label: 'Quiet' },
  { level: 'CROWDED', label: 'Crowded' },
  { level: 'FULL', label: 'Full' },
]

export function SpaceDetails(props: Props) {
  const { space, now, checkedIn, checkedInElsewhere, busy, onClose, onCheckIn, onCheckOut, onReport } = props

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const fb = space.feedback
  const totalReports = fb.quiet + fb.crowded + fb.full
  const canCheckIn = space.freeSeats > 0 && space.openNow
  const amenities = amenityList(space)

  return (
    <div className="fixed inset-0 z-20 flex items-end justify-center bg-navy-950/50 sm:items-center" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="space-title"
        onClick={(e) => e.stopPropagation()}
        className="sheet-up max-h-[94vh] w-full overflow-y-auto rounded-t-[2rem] bg-white shadow-2xl sm:max-w-md sm:rounded-[2rem]"
      >
        <div className="sticky top-0 z-10 grid grid-cols-[2.5rem_1fr_2.5rem] items-center bg-white/95 px-3 py-3 backdrop-blur">
          <button type="button" onClick={onClose} aria-label="Back" className="rounded-full p-2 text-navy-900 hover:bg-blue-50">
            <ChevronLeft className="h-6 w-6" />
          </button>
          <p className="text-center font-extrabold text-navy-900">Room Details</p>
        </div>

        <div className="space-y-5 px-5 pb-6">
          <SpacePhoto space={space} className="h-48 w-full rounded-3xl" />

          <header className="space-y-1.5">
            <h2 id="space-title" className="text-2xl font-extrabold text-navy-900">{space.name}</h2>
            <StatusBadge status={space.status} closed={!space.openNow} size="lg" />
            <p className="text-lg text-slate-700">
              <span className="font-extrabold text-navy-900">{space.freeSeats}</span> of {space.capacity} seats free
            </p>
            <SeatBar occupied={space.occupiedSeats} capacity={space.capacity} status={space.status} />
            <p className="pt-1 text-xs text-slate-400">Updated {timeAgo(space.lastUpdated, now)}</p>
          </header>

          <ul className="divide-y divide-blue-50 rounded-2xl bg-blue-50/60 px-4 text-[15px] text-navy-900">
            <li className="flex items-center gap-3 py-3">
              <Clock className="h-5 w-5 shrink-0 text-blue-600" />
              <span>
                {space.openFrom === space.openTo ? 'Open 24/7' : `Open: ${openingHours(space)}`}
                <span className={`ml-2 font-bold ${space.openNow ? 'text-emerald-600' : 'text-rose-600'}`}>
                  {space.openNow ? 'Open now' : 'Closed now'}
                </span>
              </span>
            </li>
            <li className="flex items-center gap-3 py-3">
              <MapPin className="h-5 w-5 shrink-0 text-blue-600" />
              <span>{space.building}, {space.floor} · {TYPE_LABEL[space.type]}</span>
            </li>
            <li className="flex items-center gap-3 py-3">
              <Star className="h-5 w-5 shrink-0 text-blue-600" />
              <span>{amenities.length ? amenities.map((a) => a.label).join(', ') : 'No extra amenities'}</span>
            </li>
          </ul>

          <p className="text-[15px] text-slate-600">{space.description}</p>

          <section>
            {checkedIn ? (
              <button
                type="button"
                disabled={busy}
                onClick={onCheckOut}
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-navy-900 py-3.5 text-lg font-extrabold text-white hover:bg-navy-800 disabled:opacity-50"
              >
                <LogOut className="h-5 w-5" /> Check out – I'm leaving
              </button>
            ) : (
              <>
                <button
                  type="button"
                  disabled={busy || !canCheckIn}
                  onClick={onCheckIn}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl bg-blue-600 py-3.5 text-lg font-extrabold text-white shadow-lg shadow-blue-600/30 hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:shadow-none"
                >
                  <LogIn className="h-5 w-5" />
                  {!space.openNow ? 'Closed now' : space.freeSeats > 0 ? 'Check in – I took a seat' : 'No free seats'}
                </button>
                {checkedInElsewhere && canCheckIn && (
                  <p className="mt-2 text-center text-xs text-slate-500">You'll be checked out of your current space automatically.</p>
                )}
              </>
            )}
          </section>

          <section className="space-y-3">
            <h3 className="text-lg font-extrabold text-navy-900">How busy is it?</h3>
            <div className="flex gap-2">
              {REPORTS.map((r) => (
                <button
                  key={r.level}
                  type="button"
                  disabled={busy}
                  onClick={() => onReport(r.level)}
                  className="flex-1 rounded-full py-2 font-bold text-blue-700 ring-2 ring-blue-200 hover:bg-blue-50 hover:ring-blue-400 disabled:opacity-50"
                >
                  {r.label}
                </button>
              ))}
            </div>
            <p className="text-xs text-slate-500">
              {totalReports === 0
                ? 'No reports in the last 30 minutes. Be the first!'
                : `Last 30 min: ${fb.quiet} quiet · ${fb.crowded} crowded · ${fb.full} full` +
                  (fb.lastReportAt ? ` (latest ${timeAgo(fb.lastReportAt, now)})` : '')}
            </p>
          </section>
        </div>
      </div>
    </div>
  )
}
