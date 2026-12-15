export type SpaceType = 'LIBRARY' | 'HALL' | 'GROUP_ROOM'
export type Status = 'FREE' | 'BUSY' | 'FULL'
export type ReportLevel = 'QUIET' | 'CROWDED' | 'FULL'

export interface Feedback {
  quiet: number
  crowded: number
  full: number
  dominant: ReportLevel | null
  lastReportAt: string | null
}

export interface StudySpace {
  id: number
  name: string
  building: string
  floor: string
  type: SpaceType
  description: string
  capacity: number
  occupiedSeats: number
  freeSeats: number
  status: Status
  quiet: boolean
  hasSockets: boolean
  groupWork: boolean
  openFrom: string // "07:00:00"
  openTo: string
  openNow: boolean
  photoUrl: string | null
  lastUpdated: string // ISO instant
  feedback: Feedback
}

export interface Filters {
  quiet: boolean
  sockets: boolean
  groupWork: boolean
  openNow: boolean
  favourites: boolean
}

export interface User {
  email: string
  checkedInSpaceId: number | null
}
