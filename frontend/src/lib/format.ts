import type { StudySpace } from '../types'

export function timeAgo(iso: string, now: number): string {
  const seconds = Math.max(0, Math.round((now - new Date(iso).getTime()) / 1000))
  if (seconds < 10) return 'just now'
  if (seconds < 60) return `${seconds} s ago`
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes} min ago`
  const hours = Math.floor(minutes / 60)
  return `${hours} h ago`
}

/** "07:00:00" -> "07:00" */
export const hhmm = (time: string) => time.slice(0, 5)

export function openingHours(space: StudySpace): string {
  if (space.openFrom === space.openTo) return 'Open 24/7'
  return `${hhmm(space.openFrom)} – ${hhmm(space.openTo)}`
}

export const TYPE_LABEL: Record<StudySpace['type'], string> = {
  LIBRARY: 'Library',
  HALL: 'Building hall',
  GROUP_ROOM: 'Group room',
}
