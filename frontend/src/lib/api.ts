import type { ReportLevel, StudySpace, User } from '../types'

const TOKEN_KEY = 'authToken'

export const authToken = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token: string) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
}

/** Thrown on 401, so the app can send the student back to the sign-in screen. */
export class SignedOutError extends Error {}

async function request<T>(method: 'GET' | 'POST', path: string, body?: unknown): Promise<T> {
  const headers: Record<string, string> = {}
  const token = authToken.get()
  if (token) headers.Authorization = `Bearer ${token}`
  if (body) headers['Content-Type'] = 'application/json'

  const res = await fetch(path, { method, headers, body: body ? JSON.stringify(body) : undefined })
  if (!res.ok) {
    const error = await res.json().catch(() => null)
    const message = error?.message || error?.error || `Request failed (${res.status})`
    throw res.status === 401 ? new SignedOutError(message) : new Error(message)
  }
  const text = await res.text()
  return (text ? JSON.parse(text) : undefined) as T
}

export const api = {
  authConfig: () => request<{ allowedDomains: string[] }>('GET', '/api/auth/config'),
  login: (email: string) => request<{ token: string; user: User }>('POST', '/api/auth/login', { email }),
  me: () => request<User>('GET', '/api/auth/me'),
  logout: () => request<void>('POST', '/api/auth/logout'),

  checkIn: (id: number) => request<StudySpace>('POST', `/api/spaces/${id}/check-in`),
  checkOut: (id: number) => request<StudySpace>('POST', `/api/spaces/${id}/check-out`),
  report: (id: number, level: ReportLevel) => request<StudySpace>('POST', `/api/spaces/${id}/reports`, { level }),
}

export const STREAM_URL = '/api/spaces/stream'
