import { useCallback, useEffect, useState } from 'react'
import { STREAM_URL } from '../lib/api'
import type { StudySpace } from '../types'

export type Connection = 'connecting' | 'live' | 'reconnecting'

/**
 * Live list of spaces. The SSE stream sends a full "snapshot" on (re)connect and a
 * "space-update" whenever any device or the sensor simulator changes a space.
 */
export function useSpaces() {
  const [spaces, setSpaces] = useState<StudySpace[]>([])
  const [connection, setConnection] = useState<Connection>('connecting')
  // Bumped per space on each live update, so cards can flash.
  const [updateTicks, setUpdateTicks] = useState<Record<number, number>>({})

  const upsert = useCallback((space: StudySpace) => {
    setSpaces((current) => {
      const existing = current.find((s) => s.id === space.id)
      // Ignore stale data (e.g. a POST response that arrives after a newer SSE update).
      if (existing && Date.parse(existing.lastUpdated) > Date.parse(space.lastUpdated)) return current
      return existing ? current.map((s) => (s.id === space.id ? space : s)) : [...current, space]
    })
  }, [])

  useEffect(() => {
    const source = new EventSource(STREAM_URL)

    source.addEventListener('snapshot', (e) => {
      setSpaces(JSON.parse((e as MessageEvent).data))
      setConnection('live')
    })
    source.addEventListener('space-update', (e) => {
      const space: StudySpace = JSON.parse((e as MessageEvent).data)
      upsert(space)
      setUpdateTicks((t) => ({ ...t, [space.id]: (t[space.id] ?? 0) + 1 }))
    })
    source.onerror = () => setConnection('reconnecting') // EventSource retries by itself

    return () => source.close()
  }, [upsert])

  return { spaces, connection, updateTicks, upsert }
}
