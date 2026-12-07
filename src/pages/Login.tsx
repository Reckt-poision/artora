import { ArrowRight } from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'

import { ARTWORKS } from '../data'
import { useStore } from '../lib/store'
import { useDocumentTitle } from '../lib/useDocumentTitle'
import { Button } from '../components/Button'
import { Field, FormMessage, Input } from '../components/Field'

export function Login() {
  useDocumentTitle('Sign in — Artora')
  const { user, signIn, signUp } = useStore()
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const [mode, setMode] = useState<'signin' | 'signup'>(params.get('mode') === 'signup' ? 'signup' : 'signin')
  const [values, setValues] = useState({ name: '', email: '', password: '' })
  const [error, setError] = useState<string>()
  const [notice, setNotice] = useState<string>()
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [busy, setBusy] = useState(false)
  const artwork = ARTWORKS[8]

  // Already signed in when the page opens (for example from another tab): move
  // along from an effect, once. Firing this after a fresh sign-in would race the
  // handler's navigation and stall the route transition.
  const hadUserOnMount = useRef(Boolean(user))
  useEffect(() => {
    if (hadUserOnMount.current && user) navigate(user.admin ? '/admin' : '/account', { replace: true })
  }, [user, navigate])

  function set(key: keyof typeof values) {
    return (e: React.ChangeEvent<HTMLInputElement>) => setValues((v) => ({ ...v, [key]: e.target.value }))
  }

  async function submit(e: FormEvent) {
    e.preventDefault()
    const errors: Record<string, string> = {}
    if (mode === 'signup' && values.name.trim().length < 2) errors.name = 'Enter your full name.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(values.email.trim())) errors.email = 'Enter a valid email address.'
    if (values.password.length < 6) errors.password = 'Use at least 6 characters.'
    setFieldErrors(errors)
    setNotice(undefined)
    if (Object.keys(errors).length) return setError('Please check the highlighted fields.')
    setBusy(true)
    const result = mode === 'signup' ? await signUp(values.name, values.email, values.password) : await signIn(values.email, values.password)
    setBusy(false)
    if (!result.ok) return setError(result.error)
    setError(undefined)
    // Email confirmation on: the account exists but there is no session yet.
    if (result.notice) {
      setMode('signin')
      setValues((v) => ({ ...v, password: '' }))
      return setNotice(result.notice)
    }
    // Studio accounts are recognised by their admin role and land in the dashboard.
    navigate(result.admin ? '/admin' : '/account')
  }

  return (
    <div className="container-page py-10 md:py-16">
      <div className="grid overflow-hidden border border-line bg-surface lg:grid-cols-[1fr_1fr]">
        <div className="relative hidden min-h-[560px] overflow-hidden lg:block">
          <img src={artwork.image} alt={artwork.imageAlt} className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-ink/10 to-transparent" aria-hidden />
          <div className="absolute inset-x-0 bottom-0 p-9 text-white">
            <p className="eyebrow text-gold">Artora collectors</p>
            <p className="mt-3 max-w-xs font-display text-[27px] leading-tight">A quiet place for the works you are considering.</p>
            <p className="mt-3 text-[11px] tracking-[0.1em] uppercase text-white/60">Order history · Wishlist · Studio notes</p>
          </div>
        </div>

        <div className="px-6 py-10 sm:px-12 md:py-14">
          <p className="eyebrow text-gold-ink">Your account</p>
          <h1 className="mt-3 font-display text-[clamp(2.2rem,1.8rem+1.8vw,3.2rem)] leading-none">
            {mode === 'signin' ? 'Welcome back.' : 'Join the gallery.'}
          </h1>
          <p className="mt-3 text-[13px] leading-relaxed text-muted">
            {mode === 'signin' ? 'Sign in to see your orders and saved paintings.' : 'Create an account to keep your orders and wishlist in one place.'}
          </p>

          <div className="mt-8 flex border-b border-line">
            {(['signin', 'signup'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => {
                  setMode(m)
                  setError(undefined)
                  setNotice(undefined)
                  setFieldErrors({})
                }}
                className={`-mb-px flex-1 border-b-2 pb-3 text-[11px] tracking-[0.16em] uppercase transition-colors ${mode === m ? 'border-gold text-ink' : 'border-transparent text-muted hover:text-ink'}`}
              >
                {m === 'signin' ? 'Sign in' : 'Create account'}
              </button>
            ))}
          </div>

          <form onSubmit={submit} noValidate className="mt-7 flex flex-col gap-5">
            {mode === 'signup' && (
              <Field label="Full name" error={fieldErrors.name}>
                {(p) => <Input {...p} autoComplete="name" value={values.name} onChange={set('name')} placeholder="Camille Laurent" />}
              </Field>
            )}
            <Field label="Email address" error={fieldErrors.email}>
              {(p) => <Input {...p} type="email" autoComplete="email" value={values.email} onChange={set('email')} placeholder="you@example.com" />}
            </Field>
            <Field label="Password" error={fieldErrors.password} hint="Secured by Supabase Authentication.">
              {(p) => <Input {...p} type="password" autoComplete={mode === 'signin' ? 'current-password' : 'new-password'} value={values.password} onChange={set('password')} placeholder="At least 6 characters" />}
            </Field>
            {notice && <FormMessage tone="success">{notice}</FormMessage>}
            {error && <FormMessage tone="error">{error}</FormMessage>}
            <Button type="submit" size="lg" loading={busy} className="w-full" iconRight={<ArrowRight className="size-4" />}>
              {mode === 'signin' ? 'Sign in' : 'Create account'}
            </Button>
          </form>

          <p className="mt-6 text-center text-[11px] leading-relaxed text-muted">
            Passwords are handled by Supabase Authentication. You can also keep browsing as a guest — your cart and wishlist stay on this device until you sign in.
          </p>
          <p className="mt-4 text-center text-[10px] tracking-[0.12em] uppercase text-faint">
            Studio access? <Link to="/admin" className="text-gold-ink underline underline-offset-4">Open the dashboard</Link>
          </p>
        </div>
      </div>

    </div>
  )
}
