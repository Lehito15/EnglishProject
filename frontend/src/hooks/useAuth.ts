import { useCallback, useEffect, useState } from 'react'
import { api, authToken } from '../lib/api'
import type { User } from '../types'

type AuthState = { status: 'loading' } | { status: 'signedOut' } | { status: 'signedIn'; user: User }

export function useAuth() {
  const [state, setState] = useState<AuthState>(() =>
    authToken.get() ? { status: 'loading' } : { status: 'signedOut' },
  )

  // Restore the session on load. The backend forgets sessions on restart, so a 401 just means "sign in again".
  useEffect(() => {
    if (!authToken.get()) return
    api
      .me()
      .then((user) => setState({ status: 'signedIn', user }))
      .catch(() => {
        authToken.clear()
        setState({ status: 'signedOut' })
      })
  }, [])

  const login = useCallback(async (email: string) => {
    const { token, user } = await api.login(email)
    authToken.set(token)
    setState({ status: 'signedIn', user })
  }, [])

  const logout = useCallback(async () => {
    await api.logout().catch(() => undefined)
    authToken.clear()
    setState({ status: 'signedOut' })
  }, [])

  /** Called when the server says the session is gone. */
  const expire = useCallback(() => {
    authToken.clear()
    setState({ status: 'signedOut' })
  }, [])

  const setCheckedInSpaceId = useCallback((checkedInSpaceId: number | null) => {
    setState((s) => (s.status === 'signedIn' ? { status: 'signedIn', user: { ...s.user, checkedInSpaceId } } : s))
  }, [])

  return { state, login, logout, expire, setCheckedInSpaceId }
}
