import { ArrowRight } from 'lucide-react'
import { useState, type FormEvent } from 'react'

import { postJson } from '../lib/api'
import { cx } from '../lib/cx'
import { validateSubscribe } from '../shared/validation'
import { Button } from './Button'

export function NewsletterForm({ id = 'newsletter', tone = 'light', className }: { id?: string; tone?: 'light' | 'dark'; className?: string }) {
  const [email, setEmail] = useState('')
  const [error, setError] = useState<string>()
  const [done, setDone] = useState(false)
  const [busy, setBusy] = useState(false)
  const dark = tone === 'dark'

  async function submit(e: FormEvent) {
    e.preventDefault()
    const errors = validateSubscribe({ email })
    if (errors.email) return setError(errors.email)
    setBusy(true)
    const res = await postJson('/api/subscribe', { email })
    setBusy(false)
    if (!res.ok) return setError(res.fieldErrors?.email ?? res.error)
    setError(undefined)
    setDone(true)
  }

  if (done)
    return (
      <p role="status" className={cx('flex h-12 items-center text-[15px]', dark ? 'text-white/80' : 'text-muted', className)}>
        You are on the list. Studio notes arrive once a month.
      </p>
    )

  return (
    <form onSubmit={submit} noValidate className={cx('w-full max-w-md', className)}>
      <label htmlFor={id} className={cx('mb-2 block text-[12px] tracking-[0.08em]', dark ? 'text-white/60' : 'text-muted')}>
        New works, studio notes and private previews.
      </label>
      <div className={cx('flex items-center gap-2 border-b pb-1', dark ? 'border-white/25' : 'border-line-strong')}>
        <input
          id={id}
          type="email"
          autoComplete="email"
          placeholder="Your email address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          className={cx(
            'h-11 min-w-0 flex-1 bg-transparent text-[15px] outline-none placeholder:text-faint focus-visible:outline-none',
            dark ? 'text-white placeholder:text-white/40' : 'text-ink',
          )}
        />
        <Button type="submit" variant={dark ? 'gold' : 'solid'} size="sm" loading={busy} className={cx('mb-0.5', dark && 'on-dark')} iconRight={<ArrowRight className="size-3.5" />}>
          Subscribe
        </Button>
      </div>
      {error && (
        <p id={`${id}-error`} role="alert" className={cx('mt-2 text-[12px]', dark ? 'text-[#f0b4ad]' : 'text-danger')}>
          {error}
        </p>
      )}
    </form>
  )
}
