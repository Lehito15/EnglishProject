import { BookOpen, Building2, Users, type LucideIcon } from 'lucide-react'
import { useState } from 'react'
import type { StudySpace } from '../types'

const PLACEHOLDER: Record<StudySpace['type'], { icon: LucideIcon; gradient: string }> = {
  LIBRARY: { icon: BookOpen, gradient: 'from-blue-600 to-sky-400' },
  HALL: { icon: Building2, gradient: 'from-navy-800 to-blue-500' },
  GROUP_ROOM: { icon: Users, gradient: 'from-indigo-600 to-blue-400' },
}

/** Shows photoUrl when there is one; until real photos are added, a blue placeholder per space type. */
export function SpacePhoto({ space, className = '' }: { space: StudySpace; className?: string }) {
  const [failed, setFailed] = useState(false)
  if (space.photoUrl && !failed) {
    return <img src={space.photoUrl} alt={space.name} onError={() => setFailed(true)} className={`object-cover ${className}`} />
  }
  const { icon: Icon, gradient } = PLACEHOLDER[space.type]
  return (
    <div className={`flex items-center justify-center bg-gradient-to-br ${gradient} ${className}`} aria-hidden>
      <Icon className="h-1/3 max-h-14 w-auto text-white/90" strokeWidth={1.75} />
    </div>
  )
}
