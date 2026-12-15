import { LogOut } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { FilterBar } from './components/FilterBar'
import { LoginScreen } from './components/LoginScreen'
import { Logo, Wordmark } from './components/Logo'
import { SpaceCard } from './components/SpaceCard'
import { SpaceDetails } from './components/SpaceDetails'
import { useAuth } from './hooks/useAuth'
import { useLocalStorage } from './hooks/useLocalStorage'
import { useNow } from './hooks/useNow'
import { useSpaces, type Connection } from './hooks/useSpaces'
import { SignedOutError, api } from './lib/api'
import type { Filters, ReportLevel, StudySpace, User } from './types'

export default function App() {
  const auth = useAuth()

  if (auth.state.status === 'loading') {
    return (
      <div className="flex min-h-screen items-center justify-center text-blue-600">
        <Logo className="h-16 w-auto animate-pulse" />
      </div>
    )
  }
  if (auth.state.status === 'signedOut') {
    return <LoginScreen onLogin={auth.login} />
  }
  return (
    <SpaceFinder
      user={auth.state.user}
      onLogout={auth.logout}
      onSessionExpired={auth.expire}
      onCheckedInChange={auth.setCheckedInSpaceId}
    />
  )
}

const NO_FILTERS: Filters = { quiet: false, sockets: false, groupWork: false, openNow: false, favourites: false }
type Sort = 'default' | 'mostFree'

interface FinderProps {
  user: User
  onLogout: () => void
  onSessionExpired: () => void
  onCheckedInChange: (spaceId: number | null) => void
}

function SpaceFinder({ user, onLogout, onSessionExpired, onCheckedInChange }: FinderProps) {
  const { spaces, connection, updateTicks, upsert } = useSpaces()
  const now = useNow()
  const [filters, setFilters] = useState<Filters>(NO_FILTERS)
  const [sort, setSort] = useState<Sort>('default')
  const [favourites, setFavourites] = useLocalStorage<number[]>(`favourites:${user.email}`, [])
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [busy, setBusy] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  const checkedInId = user.checkedInSpaceId

  useEffect(() => {
    if (!toast) return
    const id = setTimeout(() => setToast(null), 3000)
    return () => clearTimeout(id)
  }, [toast])

  const visible = useMemo(() => {
    const list = spaces.filter(
      (s) =>
        (!filters.quiet || s.quiet) &&
        (!filters.sockets || s.hasSockets) &&
        (!filters.groupWork || s.groupWork) &&
        (!filters.openNow || s.openNow) &&
        (!filters.favourites || favourites.includes(s.id)),
    )
    return sort === 'mostFree'
      ? [...list].sort((a, b) => Number(b.openNow) - Number(a.openNow) || b.freeSeats - a.freeSeats)
      : list
  }, [spaces, filters, sort, favourites])

  const openWithSeats = spaces.filter((s) => s.openNow && s.freeSeats > 0)
  const totalFree = openWithSeats.reduce((sum, s) => sum + s.freeSeats, 0)
  const selected = spaces.find((s) => s.id === selectedId) ?? null

  const run = useCallback(
    async (action: () => Promise<void>) => {
      setBusy(true)
      try {
        await action()
      } catch (e) {
        if (e instanceof SignedOutError) {
          onSessionExpired()
          return
        }
        setToast(e instanceof Error ? e.message : 'Something went wrong')
      } finally {
        setBusy(false)
      }
    },
    [onSessionExpired],
  )

  // The server frees the previous seat itself; the SSE stream updates that card.
  const checkIn = (space: StudySpace) =>
    run(async () => {
      upsert(await api.checkIn(space.id))
      onCheckedInChange(space.id)
      setToast(`Checked in to ${space.name}`)
    })

  const checkOut = (space: StudySpace) =>
    run(async () => {
      upsert(await api.checkOut(space.id))
      onCheckedInChange(null)
      setToast(`Checked out of ${space.name}`)
    })

  const report = (space: StudySpace, level: ReportLevel) =>
    run(async () => {
      upsert(await api.report(space.id, level))
      setToast('Thanks for the feedback!')
    })

  const toggleFavourite = (id: number) =>
    setFavourites((f) => (f.includes(id) ? f.filter((x) => x !== id) : [...f, id]))

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-100 via-blue-50 to-white">
      <div className="mx-auto max-w-3xl px-4 pb-24">
        <header className="sticky top-0 z-10 -mx-4 space-y-3 bg-blue-50/85 px-4 pb-3 pt-4 backdrop-blur-md">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 text-navy-900">
              <Logo className="h-12 w-auto shrink-0 text-blue-700" />
              <Wordmark className="text-xl" />
            </div>
            <div className="flex items-center gap-2">
              <LiveIndicator connection={connection} />
              <button
                type="button"
                onClick={onLogout}
                title={`Signed in as ${user.email} – sign out`}
                aria-label="Sign out"
                className="rounded-full bg-white p-2 text-navy-800 ring-1 ring-blue-100 hover:bg-blue-50"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          </div>
          <p className="font-semibold text-navy-800">
            {spaces.length === 0 ? (
              'Loading spaces…'
            ) : (
              <>
                <span className="text-blue-600">{totalFree} seats</span> free in {openWithSeats.length} places right now
              </>
            )}
          </p>
          <FilterBar filters={filters} onChange={setFilters} />
          <div className="flex items-center justify-between text-sm text-slate-500">
            <span>{visible.length} of {spaces.length} spaces</span>
            <label className="flex items-center gap-1">
              Sort:
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as Sort)}
                className="rounded-md bg-transparent font-bold text-navy-900"
              >
                <option value="default">Default</option>
                <option value="mostFree">Most free seats</option>
              </select>
            </label>
          </div>
        </header>

        <main className="space-y-3 pt-1">
          {visible.map((space) => (
            <SpaceCard
              key={space.id}
              space={space}
              now={now}
              flashKey={updateTicks[space.id] ?? 0}
              favourite={favourites.includes(space.id)}
              checkedIn={checkedInId === space.id}
              onToggleFavourite={() => toggleFavourite(space.id)}
              onOpen={() => setSelectedId(space.id)}
            />
          ))}
          {spaces.length > 0 && visible.length === 0 && (
            <div className="rounded-3xl border-2 border-dashed border-blue-200 bg-white/60 p-8 text-center text-slate-500">
              <p>No spaces match these filters.</p>
              <button type="button" onClick={() => setFilters(NO_FILTERS)} className="mt-2 font-bold text-blue-600 underline">
                Clear filters
              </button>
            </div>
          )}
        </main>

        <footer className="mt-10 text-center text-sm text-slate-500">
          <p className="font-hand text-2xl text-navy-800">Never walk to a full room again!</p>
          <p className="mt-1">Signed in as <span className="font-semibold">{user.email}</span></p>
        </footer>
      </div>

      {selected && (
        <SpaceDetails
          space={selected}
          now={now}
          busy={busy}
          checkedIn={checkedInId === selected.id}
          checkedInElsewhere={checkedInId !== null && checkedInId !== selected.id}
          onClose={() => setSelectedId(null)}
          onCheckIn={() => checkIn(selected)}
          onCheckOut={() => checkOut(selected)}
          onReport={(level) => report(selected, level)}
        />
      )}

      {toast && (
        <div role="status" className="fixed inset-x-0 bottom-6 z-30 mx-auto w-fit max-w-[90vw] rounded-full bg-navy-900 px-5 py-2.5 text-sm font-semibold text-white shadow-xl">
          {toast}
        </div>
      )}
    </div>
  )
}

function LiveIndicator({ connection }: { connection: Connection }) {
  const live = connection === 'live'
  return (
    <span className={`flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold ${live ? 'bg-white text-emerald-700 ring-1 ring-emerald-100' : 'bg-amber-50 text-amber-700'}`}>
      <span className={`h-2 w-2 rounded-full ${live ? 'animate-pulse bg-emerald-500' : 'bg-amber-500'}`} />
      {live ? 'Live' : connection === 'connecting' ? 'Connecting…' : 'Reconnecting…'}
    </span>
  )
}
