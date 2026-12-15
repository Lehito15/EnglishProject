import { ChevronRight, MessageCircle, Star } from 'lucide-react'
import type { ReportLevel, StudySpace } from '../types'
import { timeAgo } from '../lib/format'
import { AmenityIcons } from './Amenities'
import { SpacePhoto } from './SpacePhoto'
import { SeatBar, StatusBadge } from './StatusBadge'

const FEEDBACK_LABEL: Record<ReportLevel, string> = { QUIET: 'quiet', CROWDED: 'crowded', FULL: 'full' }

interface Props {
  space: StudySpace
  now: number
  flashKey: number
  favourite: boolean
  checkedIn: boolean
  onToggleFavourite: () => void
  onOpen: () => void
}

export function SpaceCard({ space, now, flashKey, favourite, checkedIn, onToggleFavourite, onOpen }: Props) {
  return (
    <article
      className={`relative rounded-3xl bg-white p-3 shadow-lg shadow-blue-900/5 ring-1 transition hover:shadow-xl hover:shadow-blue-900/10 ${
        checkedIn ? 'ring-2 ring-blue-500' : 'ring-blue-100'
      }`}
    >
      {flashKey > 0 && <span key={flashKey} className="flash pointer-events-none absolute inset-0 rounded-3xl" />}
      <button type="button" onClick={onOpen} className="flex w-full items-center gap-4 text-left">
        <SpacePhoto space={space} className="h-24 w-24 shrink-0 rounded-2xl sm:h-28 sm:w-28" />
        <div className="min-w-0 flex-1 space-y-1 pr-6">
          <h2 className="truncate text-lg font-extrabold text-navy-900">{space.name}</h2>
          <p className="truncate text-sm text-slate-500">
            {space.building} · {space.floor}
          </p>
          <StatusBadge status={space.status} closed={!space.openNow} />
          <p className="text-[15px] text-slate-700">
            <span className="font-extrabold text-navy-900">{space.freeSeats}</span> of {space.capacity} seats
          </p>
          <SeatBar occupied={space.occupiedSeats} capacity={space.capacity} status={space.status} />
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-0.5 text-xs text-slate-400">
            <AmenityIcons space={space} />
            <span>Updated {timeAgo(space.lastUpdated, now)}</span>
            {space.feedback.dominant && (
              <span className="flex items-center gap-1 text-slate-500">
                <MessageCircle className="h-3.5 w-3.5" /> {FEEDBACK_LABEL[space.feedback.dominant]}
              </span>
            )}
          </div>
          {checkedIn && (
            <span className="inline-block rounded-full bg-blue-600 px-2.5 py-0.5 text-xs font-bold text-white">You're here</span>
          )}
        </div>
        <ChevronRight className="h-6 w-6 shrink-0 text-navy-800" />
      </button>
      <button
        type="button"
        onClick={onToggleFavourite}
        aria-label={favourite ? 'Remove from favourites' : 'Add to favourites'}
        aria-pressed={favourite}
        className="absolute right-2 top-2 rounded-full p-2 hover:bg-blue-50"
      >
        <Star className={`h-5 w-5 ${favourite ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}`} />
      </button>
    </article>
  )
}
