import { LoaderCircle } from 'lucide-react'
import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Link, type LinkProps } from 'react-router'

import { cx } from '../lib/cx'

export type ButtonVariant = 'solid' | 'gold' | 'white' | 'outline' | 'ghost'
export type ButtonSize = 'sm' | 'md' | 'lg'
export type Force = 'hover' | 'focus' | 'pressed'

// Editorial controls: squared corners, generous tracking, quiet transitions.
// `data-force` pins a state for the style guide; hover classes are mirrored.
const base =
  'relative inline-flex select-none items-center justify-center gap-2.5 whitespace-nowrap rounded-[2px] font-sans text-[12px] font-medium tracking-[0.16em] uppercase transition-[background-color,color,border-color,transform,box-shadow] duration-[var(--duration-fast)] ease-[var(--ease-out-soft)] active:scale-[0.99] data-[force=pressed]:scale-[0.99] disabled:pointer-events-none disabled:opacity-40 aria-disabled:pointer-events-none aria-disabled:opacity-40'

const variants: Record<ButtonVariant, string> = {
  solid: 'bg-ink text-white hover:bg-gold-ink data-[force=hover]:bg-gold-ink',
  gold: 'bg-gold text-ink hover:bg-ink hover:text-white data-[force=hover]:bg-ink data-[force=hover]:text-white',
  white: 'border border-line-strong bg-surface text-ink hover:border-ink hover:bg-ink hover:text-white data-[force=hover]:border-ink data-[force=hover]:bg-ink data-[force=hover]:text-white',
  outline: 'border border-ink/35 text-ink hover:border-ink hover:bg-ink hover:text-white data-[force=hover]:border-ink data-[force=hover]:bg-ink data-[force=hover]:text-white',
  ghost: 'text-ink hover:bg-ink/5 data-[force=hover]:bg-ink/5',
}

const sizes: Record<ButtonSize, string> = {
  sm: 'h-10 px-4 text-[11px]',
  md: 'h-12 px-7',
  lg: 'h-14 px-9',
}

export function buttonClass(variant: ButtonVariant = 'solid', size: ButtonSize = 'md', className?: string) {
  return cx(base, variants[variant], sizes[size], className)
}

type Common = { variant?: ButtonVariant; size?: ButtonSize; icon?: ReactNode; iconRight?: ReactNode; force?: Force }

export function Button({
  variant = 'solid',
  size = 'md',
  loading = false,
  icon,
  iconRight,
  force,
  className,
  children,
  disabled,
  type = 'button',
  ...rest
}: Common & ButtonHTMLAttributes<HTMLButtonElement> & { loading?: boolean }) {
  return (
    <button
      type={type}
      data-force={force}
      className={buttonClass(variant, size, className)}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {loading ? <LoaderCircle className="size-4 animate-spin" aria-hidden /> : icon}
      <span>{children}</span>
      {!loading && iconRight}
    </button>
  )
}

export function ButtonLink({ variant = 'solid', size = 'md', icon, iconRight, force, className, children, ...rest }: Common & LinkProps) {
  return (
    <Link data-force={force} className={buttonClass(variant, size, className)} {...rest}>
      {icon}
      <span>{children}</span>
      {iconRight}
    </Link>
  )
}

/** Round icon-only button. Always pass an aria-label. */
export function IconButton({
  className,
  tone = 'white',
  size = 'md',
  force,
  badge,
  children,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  tone?: 'white' | 'ink' | 'bare'
  size?: 'sm' | 'md'
  force?: Force
  badge?: number
  'aria-label': string
}) {
  return (
    <button type="button" data-force={force} className={iconClass(tone, size, className)} {...rest}>
      {children}
      <Badge count={badge} />
    </button>
  )
}

function Badge({ count }: { count?: number }) {
  return count ? (
    <span className="round absolute -top-1 -right-1 inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-gold px-1 text-[10px] font-medium tracking-normal text-white tabular">
      {count}
    </span>
  ) : null
}

function iconClass(tone: 'white' | 'ink' | 'bare', size: 'sm' | 'md', className?: string) {
  return cx(
    'round relative inline-flex shrink-0 items-center justify-center rounded-full border transition-[background-color,color,border-color,transform] duration-[var(--duration-fast)] active:scale-95 data-[force=pressed]:scale-95 disabled:pointer-events-none disabled:opacity-40',
    size === 'md' ? 'size-11' : 'size-9',
    tone === 'white' && 'border-line bg-surface text-ink hover:border-ink hover:bg-ink hover:text-white data-[force=hover]:border-ink data-[force=hover]:bg-ink data-[force=hover]:text-white',
    tone === 'ink' && 'border-ink bg-ink text-white hover:bg-gold-ink hover:border-gold-ink data-[force=hover]:bg-gold-ink',
    tone === 'bare' && 'border-transparent text-current hover:bg-ink/6 data-[force=hover]:bg-ink/6',
    className,
  )
}

/** Round icon-only link (e.g. the account button). */
export function IconLink({ className, tone = 'white', size = 'md', badge, children, ...rest }: LinkProps & { tone?: 'white' | 'ink' | 'bare'; size?: 'sm' | 'md'; badge?: number; 'aria-label': string }) {
  return (
    <Link className={iconClass(tone, size, className)} {...rest}>
      {children}
      <Badge count={badge} />
    </Link>
  )
}
