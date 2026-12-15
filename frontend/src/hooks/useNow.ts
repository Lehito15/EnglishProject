import { useEffect, useState } from 'react'

/** Current time, refreshed every intervalMs, for "updated X min ago" labels. */
export function useNow(intervalMs = 10_000) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), intervalMs)
    return () => clearInterval(id)
  }, [intervalMs])
  return now
}
