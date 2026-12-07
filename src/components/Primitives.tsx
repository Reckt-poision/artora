import { Check as CheckIcon, Minus, Plus } from 'lucide-react'
import { useId, type ReactNode } from 'react'
import { Link } from 'react-router'

import { cx } from '../lib/cx'
import type { Force } from './Button'

// ---------------------------------------------------------------------------
// Card: the quiet surface most content sits on.

export function Card({ as: As = 'div', className, children, ...rest }: { as?: 'div' | 'section' | 'article' | 'aside' | 'li'; className?: string; children: ReactNode } & React.HTMLAttributes<HTMLElement>) {
  return (
    <As className={cx('rounded-[var(--radius-sm)]', !/(^|\s)bg-/.test(className ?? '') && 'bg-surface', className)} {...rest}>
      {children}
    </As>
  )
}

export type BadgeTone = 'neutral' | 'ink' | 'gold' | 'success' | 'danger'

export function Badge({ tone = 'neutral', children, className }: { tone?: BadgeTone; children: ReactNode; className?: string }) {
  return (
    <span
      className={cx(
        'inline-flex h-[26px] items-center rounded-[2px] px-2.5 text-[10px] font-medium tracking-[0.16em] uppercase whitespace-nowrap',
        tone === 'neutral' && 'bg-canvas text-ink',
        tone === 'ink' && 'bg-ink text-white',
        tone === 'gold' && 'bg-gold-soft text-gold-ink',
        tone === 'success' && 'bg-success-soft text-success',
        tone === 'danger' && 'bg-danger-soft text-danger',
        className,
      )}
    >
      {children}
    </span>
  )
}

/** A toggleable filter pill. */
export function Chip({ selected, children, force, className, ...rest }: { selected?: boolean; force?: Force } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      data-force={force}
      className={cx(
        'inline-flex h-9 items-center gap-2 border px-3.5 text-[12px] tracking-[0.06em] whitespace-nowrap transition-colors duration-[var(--duration-fast)] disabled:pointer-events-none disabled:opacity-40',
        selected ? 'border-ink bg-ink text-white' : 'border-line-strong bg-surface text-ink hover:border-ink',
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  )
}

/** Radio-like set of pills (edition, frame, delivery). */
export function Segmented<T extends string>({
  label,
  options,
  value,
  onChange,
  className,
  disabledOptions = [],
}: {
  label: string
  options: { value: T; label: ReactNode; note?: string }[]
  value: T
  onChange: (v: T) => void
  className?: string
  disabledOptions?: T[]
}) {
  const name = useId()
  return (
    <div role="radiogroup" aria-label={label} className={cx('flex flex-wrap gap-2', className)}>
      {options.map((o) => {
        const disabled = disabledOptions.includes(o.value)
        return (
          <label
            key={o.value}
            className={cx(
              'relative inline-flex min-h-11 flex-col justify-center border px-4 py-2 text-[12px] tracking-wide transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-gold-ink',
              value === o.value ? 'border-ink bg-ink text-white' : 'border-line-strong bg-surface text-ink hover:border-ink',
              disabled && 'pointer-events-none opacity-35 line-through',
            )}
          >
            <input type="radio" name={name} className="sr-only" checked={value === o.value} disabled={disabled} onChange={() => onChange(o.value)} />
            <span>{o.label}</span>
            {o.note && <span className={cx('mt-0.5 text-[10px] tracking-wide', value === o.value ? 'text-white/60' : 'text-muted')}>{o.note}</span>}
          </label>
        )
      })}
    </div>
  )
}

export function QuantityStepper({ value, onChange, min = 1, max = 9, label }: { value: number; onChange: (n: number) => void; min?: number; max?: number; label: string }) {
  return (
    <div className="inline-flex h-11 items-center border border-line-strong bg-surface" role="group" aria-label={label}>
      <button type="button" className="inline-flex size-11 items-center justify-center hover:bg-ink/5 disabled:opacity-30" onClick={() => onChange(value - 1)} disabled={value <= min} aria-label="Decrease quantity">
        <Minus className="size-3.5" />
      </button>
      <span className="w-8 text-center text-[14px] tabular" aria-live="polite">
        {value}
      </span>
      <button type="button" className="inline-flex size-11 items-center justify-center hover:bg-ink/5 disabled:opacity-30" onClick={() => onChange(value + 1)} disabled={value >= max} aria-label="Increase quantity">
        <Plus className="size-3.5" />
      </button>
    </div>
  )
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cx('skeleton rounded-[var(--radius-sm)]', className)} aria-hidden />
}

export function EmptyState({ icon: Icon, title, body, action, className }: { icon?: React.ComponentType<{ className?: string; strokeWidth?: number }>; title: string; body: ReactNode; action?: ReactNode; className?: string }) {
  return (
    <div className={cx('flex flex-col items-center border border-line px-6 py-20 text-center', !/(^|\s)bg-/.test(className ?? '') && 'bg-surface', className)}>
      {Icon && (
        <span className="mb-6 inline-flex size-16 items-center justify-center rounded-full border border-line-strong text-gold-ink">
          <Icon className="size-6" strokeWidth={1.2} />
        </span>
      )}
      <h2 className="font-display text-[30px] leading-tight">{title}</h2>
      <p className="mt-3 max-w-sm text-[15px] leading-relaxed text-muted">{body}</p>
      {action && <div className="mt-8">{action}</div>}
    </div>
  )
}

export function PageHeader({ eyebrow, title, accent, body, children }: { eyebrow?: string; title: string; accent?: string; body?: ReactNode; children?: ReactNode }) {
  return (
    <header className="border-b border-line">
      <div className="container-page flex flex-col gap-8 py-12 md:flex-row md:items-end md:justify-between md:py-16">
        <div className="max-w-2xl">
          {eyebrow && <p className="eyebrow mb-4 text-gold-ink">{eyebrow}</p>}
          <h1 className="font-display text-[clamp(2.7rem,1.8rem+3vw,4.6rem)]">
            {title} {accent && <em className="font-light text-gold-ink">{accent}</em>}
          </h1>
          {body && <div className="mt-5 max-w-xl text-[15px] leading-relaxed text-muted">{body}</div>}
        </div>
        {children}
      </div>
    </header>
  )
}

/** Section title used across the home page and listing pages. */
export function SectionHead({
  eyebrow,
  title,
  body,
  link,
}: {
  eyebrow?: string
  title: ReactNode
  body?: ReactNode
  link?: { to: string; label: string }
}) {
  return (
    <div className="mb-10 flex flex-col gap-5 border-b border-line pb-6 md:mb-12 md:flex-row md:items-end md:justify-between">
      <div className="max-w-2xl">
        {eyebrow && <p className="eyebrow mb-3 text-gold-ink">{eyebrow}</p>}
        <h2 className="font-display text-[clamp(2rem,1.4rem+1.8vw,3.1rem)] leading-[1.05]">{title}</h2>
        {body && <p className="mt-4 max-w-xl text-[14px] leading-relaxed text-muted">{body}</p>}
      </div>
      {link && (
        <Link
          to={link.to}
          className="group inline-flex shrink-0 items-center gap-2 border-b border-ink/30 pb-1 text-[11px] font-medium tracking-[0.18em] uppercase transition-colors hover:border-gold-ink hover:text-gold-ink"
        >
          {link.label}
          <span aria-hidden className="transition-transform group-hover:translate-x-1">→</span>
        </Link>
      )}
    </div>
  )
}

/** Numbered progress for multi-step flows. */
export function Steps({ steps, current }: { steps: string[]; current: number }) {
  return (
    <ol className="flex flex-wrap items-center gap-3" aria-label="Progress">
      {steps.map((s, i) => (
        <li key={s} className="flex items-center gap-2.5" aria-current={i === current ? 'step' : undefined}>
          <span
            className={cx(
              'round inline-flex size-7 items-center justify-center rounded-full border text-[11px] tracking-normal',
              i < current ? 'border-ink bg-ink text-white' : i === current ? 'border-gold bg-gold text-ink' : 'border-line-strong text-muted',
            )}
          >
            {i < current ? <CheckIcon className="size-3.5" aria-hidden /> : i + 1}
          </span>
          <span className={cx('text-[11px] tracking-[0.14em] uppercase', i === current ? 'text-ink' : 'text-muted')}>{s}</span>
          {i < steps.length - 1 && <span className="mx-1 h-px w-6 bg-line-strong" aria-hidden />}
        </li>
      ))}
    </ol>
  )
}

/** Native <details> accordion, styled. */
export function Accordion({ items }: { items: { q: string; a: ReactNode }[] }) {
  return (
    <div className="border-t border-line">
      {items.map((it) => (
        <details key={it.q} className="group border-b border-line">
          <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-6 py-5 text-[15px] font-normal [&::-webkit-details-marker]:hidden">
            {it.q}
            <Plus className="size-4 shrink-0 text-gold-ink transition-transform duration-[var(--duration-base)] group-open:rotate-45" aria-hidden />
          </summary>
          <div className="max-w-2xl pb-6 text-[14px] leading-relaxed text-muted">{it.a}</div>
        </details>
      ))}
    </div>
  )
}

export function Price({ value, className, prefixClass }: { value: number; className?: string; prefixClass?: string }) {
  const parts = new Intl.NumberFormat('en-US', { minimumFractionDigits: value % 1 ? 2 : 0, maximumFractionDigits: 2 }).format(value)
  return (
    <span className={cx('tabular', className)}>
      <span className={prefixClass}>$</span>
      {parts}
    </span>
  )
}
