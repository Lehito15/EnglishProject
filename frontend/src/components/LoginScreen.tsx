import { CircleCheck, Filter, Info, Mail, Zap, type LucideIcon } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { api } from '../lib/api'
import { Logo, Wordmark } from './Logo'

const FEATURES: { icon: LucideIcon; title: string; text: string }[] = [
  { icon: Zap, title: 'Live availability', text: 'See current occupancy at a glance' },
  { icon: Filter, title: 'Smart filters', text: 'Quiet space, power sockets, group work & more' },
  { icon: Info, title: 'Detailed info', text: 'Opening hours, amenities and photos' },
  { icon: CircleCheck, title: 'Check-in & check-out', text: 'Update availability instantly' },
]

export function LoginScreen({ onLogin }: { onLogin: (email: string) => Promise<void> }) {
  const [email, setEmail] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [domains, setDomains] = useState<string[]>([])

  useEffect(() => {
    api.authConfig().then((c) => setDomains(c.allowedDomains)).catch(() => undefined)
  }, [])

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      await onLogin(email)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not sign in')
    } finally {
      setBusy(false)
    }
  }

  const example = domains[0] ? `name@${domains[0]}` : '123456@student.pwr.edu.pl'

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-600 via-blue-500 to-sky-300 text-white">
      <div className="mx-auto grid min-h-screen max-w-5xl gap-10 px-6 py-10 md:grid-cols-2 md:items-center">
        <section className="space-y-8">
          <div className="flex items-center gap-4">
            <Logo className="h-20 w-auto shrink-0 text-white drop-shadow" />
            <Wordmark className="text-4xl sm:text-5xl" />
          </div>
          <p className="text-2xl font-semibold leading-snug">
            Find a free study space on campus —{' '}
            <span className="scribble whitespace-nowrap text-sky-200">in real time!</span>
          </p>
          <ul className="hidden space-y-5 md:block">
            {FEATURES.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex items-center gap-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white text-blue-600 shadow-lg">
                  <Icon className="h-6 w-6" strokeWidth={2.5} />
                </span>
                <span>
                  <span className="block text-lg font-extrabold">{title}</span>
                  <span className="text-blue-50">{text}</span>
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-3xl bg-white p-7 text-navy-900 shadow-2xl shadow-navy-900/30">
          <h1 className="text-2xl font-extrabold">Sign in</h1>
          <p className="mt-1 text-slate-500">
            Use your student e-mail
            {domains.length > 0 && (
              <>
                {' '}(<span className="font-semibold text-blue-600">@{domains.join(', @')}</span>)
              </>
            )}
            .
          </p>
          <form onSubmit={submit} className="mt-6 space-y-4">
            <label className="block">
              <span className="text-sm font-bold">University e-mail</span>
              <span className="mt-1 flex items-center gap-2 rounded-2xl bg-blue-50 px-4 ring-1 ring-blue-100 focus-within:ring-2 focus-within:ring-blue-500">
                <Mail className="h-5 w-5 text-blue-400" />
                <input
                  type="email"
                  required
                  autoFocus
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={example}
                  className="w-full bg-transparent py-3.5 outline-none placeholder:text-slate-400"
                />
              </span>
            </label>
            {error && <p role="alert" className="rounded-xl bg-rose-50 px-3 py-2 text-sm font-semibold text-rose-700">{error}</p>}
            <button
              type="submit"
              disabled={busy}
              className="w-full rounded-2xl bg-blue-600 py-3.5 text-lg font-extrabold text-white shadow-lg shadow-blue-600/30 hover:bg-blue-700 disabled:opacity-60"
            >
              {busy ? 'Signing in…' : 'Find my study spot'}
            </button>
          </form>
          <p className="mt-6 border-t border-slate-100 pt-4 text-center font-bold text-navy-800">
            Study smarter. <span className="text-blue-600">Not longer.</span>
          </p>
        </section>
      </div>
    </div>
  )
}
