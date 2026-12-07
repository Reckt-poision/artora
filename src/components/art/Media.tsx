import { useId } from 'react'

import type { Artist, Artwork } from '../../data'
import { cx } from '../../lib/cx'

/** The painting itself. Local assets, so it always loads. */
export function ArtworkImage({
  artwork,
  className,
  eager = false,
  objectPosition,
}: {
  artwork: Artwork
  className?: string
  eager?: boolean
  objectPosition?: string
}) {
  return (
    <img
      src={artwork.image}
      alt={artwork.imageAlt}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      style={objectPosition ? { objectPosition } : undefined}
      className={cx('block h-full w-full object-cover', className)}
    />
  )
}

const HAIR: Record<number, string> = {
  0: 'M118 214c-2-66 34-108 82-108s88 38 86 108c-2 30-8 48-8 48l-14-58c-34 16-88 22-128 6l-8 54s-9-22-10-50Z',
  1: 'M120 202c-6-58 30-96 80-96s86 34 82 96c-1 18-4 30-4 30l-10-44c-30 10-78 12-112-2l-6 46s-2-18-3-30Z',
  2: 'M124 216c-8-64 26-110 76-110s86 44 80 110c-3 34-10 52-10 52l-8-70c-28 8-76 10-112-4l-8 70s-6-24-8-48Z',
  3: 'M112 236c-8-74 30-128 88-128s94 54 88 128c-2 26-6 42-6 42l-8-58c-12 26-26 36-26 36V206H168v52s-16-12-26-38l-10 58s-8-20-8-42Z',
  4: 'M126 210c0-62 32-104 74-104s78 42 78 104c0 26-6 42-6 42l-12-54c-32 14-76 18-116 4l-10 52s-8-18-8-44Z',
}

const LETTER = (name: string) => name.split(' ').map((p) => p[0]).join('')

/**
 * Editorial artist portrait: a warm architectural arch with a soft silhouette.
 * Deliberately illustrative rather than photographic, and unique per artist.
 */
export function ArtistPortrait({ artist, className, variant }: { artist: Artist; className?: string; variant?: number }) {
  const id = useId().replace(/:/g, '')
  const index = variant ?? artist.slug.length % 5
  const [light, deep] = artist.portrait
  return (
    <svg viewBox="0 0 400 500" role="img" aria-label={`Illustrated portrait of ${artist.name}`} className={cx('block h-full w-full', className)}>
      <defs>
        <linearGradient id={`${id}-bg`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={light} />
          <stop offset="1" stopColor={deep} stopOpacity="0.55" />
        </linearGradient>
        <linearGradient id={`${id}-figure`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3b3025" />
          <stop offset="1" stopColor="#181410" />
        </linearGradient>
        <radialGradient id={`${id}-glow`} cx="0.5" cy="0.35" r="0.7">
          <stop offset="0" stopColor="#fff" stopOpacity="0.45" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="400" height="500" fill={`url(#${id}-bg)`} />
      <circle cx="200" cy="190" r="170" fill={`url(#${id}-glow)`} />
      <path d="M40 500V190a160 160 0 0 1 320 0v310" fill="none" stroke="#fff" strokeOpacity="0.35" strokeWidth="1" />
      <path d="M64 500V196a136 136 0 0 1 272 0v304" fill="#fff" fillOpacity="0.06" />
      <g>
        <path d="M92 500c8-92 46-138 108-138s100 46 108 138Z" fill={`url(#${id}-figure)`} opacity="0.92" />
        <rect x="180" y="286" width="40" height="80" rx="16" fill="#2b231b" />
        <ellipse cx="200" cy="232" rx="70" ry="88" fill={`url(#${id}-figure)`} />
        <path d={HAIR[index]} fill="#221c15" opacity="0.96" />
        <path d="M132 236c14 20 34 28 44 30" stroke="#fff" strokeOpacity="0.16" strokeWidth="2" fill="none" strokeLinecap="round" />
        <circle cx="166" cy="236" r="3" fill="#f5ede0" opacity="0.55" />
        <circle cx="232" cy="236" r="3" fill="#f5ede0" opacity="0.55" />
      </g>
      <path d="M0 430h400" stroke="#fff" strokeOpacity="0.2" />
      <text x="34" y="468" fill="#fff" fillOpacity="0.75" fontFamily="Cormorant Garamond, serif" fontSize="22" letterSpacing="4">
        {LETTER(artist.name)}
      </text>
      <text x="366" y="468" textAnchor="end" fill="#fff" fillOpacity="0.55" fontFamily="Jost, sans-serif" fontSize="10" letterSpacing="3">
        ARTORA
      </text>
    </svg>
  )
}
