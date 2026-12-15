import { Plug, Users, VolumeX, type LucideIcon } from 'lucide-react'
import type { StudySpace } from '../types'

export function amenityList(space: StudySpace) {
  return [
    space.quiet && { icon: VolumeX, label: 'Quiet' },
    space.hasSockets && { icon: Plug, label: 'Power sockets' },
    space.groupWork && { icon: Users, label: 'Group work' },
  ].filter(Boolean) as { icon: LucideIcon; label: string }[]
}

/** Small icons only, labels for screen readers / tooltips. */
export function AmenityIcons({ space }: { space: StudySpace }) {
  return (
    <span className="flex items-center gap-1.5 text-blue-500">
      {amenityList(space).map(({ icon: Icon, label }) => (
        <span key={label} title={label}>
          <Icon className="h-4 w-4" aria-label={label} />
        </span>
      ))}
    </span>
  )
}
