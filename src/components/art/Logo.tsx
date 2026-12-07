import { Link } from 'react-router'

import { cx } from '../../lib/cx'

/** A small gold diamond: the gallery mark. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden className={className}>
      <path d="M12 2.5 18.5 12 12 21.5 5.5 12 12 2.5Z" stroke="currentColor" strokeWidth="1" />
      <path d="M12 7.5 15.3 12 12 16.5 8.7 12 12 7.5Z" fill="currentColor" opacity="0.85" />
    </svg>
  )
}

export function Logo({ dark = false, className }: { dark?: boolean; className?: string }) {
  return (
    <Link
      to="/"
      aria-label="Artora — home"
      className={cx('group inline-flex items-center gap-3', className)}
    >
      <LogoMark className={cx('size-6 shrink-0 transition-transform duration-[var(--duration-slow)] group-hover:rotate-90', dark ? 'text-gold' : 'text-gold-ink')} />
      <span className="flex flex-col leading-none">
        <span
          className={cx(
            'font-display text-[26px] font-medium leading-none tracking-[0.32em] sm:text-[30px]',
            dark ? 'text-white' : 'text-ink',
          )}
        >
          ARTORA
        </span>
        <span className={cx('mt-1.5 text-[8px] font-medium tracking-[0.42em] uppercase', dark ? 'text-white/50' : 'text-muted')}>
          Fine Art Gallery
        </span>
      </span>
    </Link>
  )
}
