import { ArrowUpRight, Heart, ShoppingBag } from 'lucide-react'
import { Link } from 'react-router'

import type { Artist, Artwork } from '../data'
import { cx } from '../lib/cx'
import { money } from '../lib/format'
import { useStore } from '../lib/store'
import { ArtworkImage, ArtistPortrait } from './art/Media'
import { Button, IconButton } from './Button'
import { Badge } from './Primitives'
import { useToast } from './Toast'

export function Stars({ rating, count, className }: { rating: number; count?: number; className?: string }) {
  return (
    <span className={cx('inline-flex items-center gap-1.5', className)}>
      <span aria-hidden className="flex items-center gap-0.5 text-gold">
        {Array.from({ length: 5 }).map((_, i) => (
          <svg key={i} viewBox="0 0 20 20" className="size-3" fill={i < Math.round(rating) ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.1">
            <path d="M10 1.8l2.5 5.1 5.6.8-4 3.9.9 5.6L10 14.5l-5 2.7.9-5.6-4-3.9 5.6-.8L10 1.8Z" />
          </svg>
        ))}
      </span>
      <span className="text-[12px] tracking-wide text-muted tabular">
        {rating.toFixed(1)}
        {count !== undefined && <span className="text-faint"> ({count})</span>}
      </span>
    </span>
  )
}

export function WishButton({ artwork, className }: { artwork: Artwork; className?: string }) {
  const { inWishlist, toggleWishlist } = useStore()
  const toast = useToast()
  const saved = inWishlist(artwork.slug)
  return (
    <IconButton
      aria-label={saved ? `Remove ${artwork.title} from wishlist` : `Save ${artwork.title} to wishlist`}
      aria-pressed={saved}
      size="sm"
      className={cx('border-line-strong/70 backdrop-blur', className)}
      onClick={(e) => {
        e.preventDefault()
        e.stopPropagation()
        const added = toggleWishlist(artwork.slug)
        toast(added ? 'Saved to your wishlist' : 'Removed from your wishlist')
      }}
    >
      <Heart className={cx('size-[15px] transition-colors', saved && 'fill-gold text-gold')} strokeWidth={1.5} />
    </IconButton>
  )
}

export function ArtworkCard({ artwork, priority, className }: { artwork: Artwork; priority?: boolean; className?: string }) {
  const { add, artists, collections } = useStore()
  const toast = useToast()
  const hasPrint = artwork.printStock > 0 && artwork.printPrice > 0
  const sold = artwork.availability === 'Sold out' && !hasPrint
  const edition = artwork.availability !== 'Sold out' ? 'Original' : 'Print'
  const maker = artists.find((a) => a.slug === artwork.artist)?.name ?? artwork.artist.replace(/-/g, ' ')
  const collectionName = collections.find((c) => c.id === artwork.collection)?.name ?? artwork.style

  return (
    <article className={cx('group relative flex h-full flex-col', className)}>
      <div className="relative overflow-hidden bg-canvas-2">
        <Link to={`/shop/${artwork.slug}`} className="block aspect-[4/5] overflow-hidden" aria-label={`View ${artwork.title} by ${maker}`}>
          <ArtworkImage
            artwork={artwork}
            eager={priority}
            className={cx(
              'transition-transform duration-[900ms] ease-[var(--ease-out-soft)] group-hover:scale-[1.035]',
              sold && 'opacity-70',
            )}
          />
        </Link>
        <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between p-3">
          <div className="flex flex-col items-start gap-1.5">
            {artwork.availability === 'Sold out' ? (
              <Badge tone="ink">Sold</Badge>
            ) : artwork.exclusive ? (
              <Badge tone="ink">Exclusive</Badge>
            ) : artwork.limited ? (
              <Badge tone="gold">Limited edition</Badge>
            ) : artwork.newArrival ? (
              <Badge tone="neutral">New</Badge>
            ) : null}
            <span className="rounded-[2px] bg-surface/90 px-2 py-1 text-[9px] font-medium tracking-[0.2em] uppercase backdrop-blur">
              {edition === 'Print' ? 'Print' : 'Original'}
            </span>
          </div>
          <span className="pointer-events-auto">
            <WishButton artwork={artwork} />
          </span>
        </div>
        <div className="absolute inset-x-0 bottom-0 p-3 opacity-100 transition-all duration-[var(--duration-base)] ease-[var(--ease-out-soft)] md:translate-y-2 md:opacity-0 md:group-focus-within:translate-y-0 md:group-focus-within:opacity-100 md:group-hover:translate-y-0 md:group-hover:opacity-100">
          <Button
            size="sm"
            variant="white"
            className="w-full shadow-[var(--shadow-pill)]"
            disabled={sold}
            onClick={() => {
              add({ kind: 'artwork', slug: artwork.slug, edition, frame: 'none' })
              toast(`${artwork.title} added to your cart`)
            }}
            icon={<ShoppingBag className="size-3.5" />}
          >
            {sold ? 'Sold out' : edition === 'Print' ? 'Add print' : 'Add to cart'}
          </Button>
        </div>
      </div>

      <div className="flex flex-1 flex-col pt-4">
        <div className="flex items-center justify-between gap-3">
          <p className="eyebrow text-muted">{collectionName}</p>
          <Stars rating={artwork.rating} className="shrink-0" />
        </div>
        <h3 className="mt-2 font-display text-[23px] leading-tight">
          <Link to={`/shop/${artwork.slug}`} className="transition-colors hover:text-gold-ink">
            {artwork.title}
          </Link>
        </h3>
        <p className="mt-0.5 text-[13px] tracking-wide text-muted">
          <Link to={`/artists/${artwork.artist}`} className="hover:text-ink">
            {maker}
          </Link>
          <span className="mx-1.5 text-faint">·</span>
          {artwork.year}
        </p>
        <div className="mt-3 flex items-end justify-between gap-2 border-t border-line pt-3">
          <p className="text-[15px] tracking-wide tabular">
            {money(artwork.price)}
            {hasPrint && <span className="ml-2 text-[12px] text-muted">/ {money(artwork.printPrice)} print</span>}
          </p>
          <Link
            to={`/shop/${artwork.slug}`}
            className="group/link inline-flex h-8 items-center gap-1.5 border border-line-strong px-3 text-[9px] font-medium tracking-[0.14em] uppercase text-ink transition-colors hover:border-ink hover:bg-ink hover:text-white"
          >
            View details
            <ArrowUpRight className="size-3 transition-transform group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5" strokeWidth={1.5} />
          </Link>
        </div>
      </div>
    </article>
  )
}

export function ArtistCard({ artist, works, className }: { artist: Artist; works: Artwork[]; className?: string }) {
  return (
    <article className={cx('group flex h-full flex-col border border-line bg-surface', className)}>
      <Link to={`/artists/${artist.slug}`} className="relative block aspect-[4/5] overflow-hidden bg-sand">
        <ArtistPortrait artist={artist} className="transition-transform duration-[900ms] ease-[var(--ease-out-soft)] group-hover:scale-[1.03]" />
      </Link>
      <div className="flex flex-1 flex-col p-6">
        <p className="eyebrow text-gold-ink">{artist.style}</p>
        <h3 className="mt-2 font-display text-[28px] leading-none">
          <Link to={`/artists/${artist.slug}`} className="hover:text-gold-ink">
            {artist.name}
          </Link>
        </h3>
        <p className="mt-1 text-[12px] tracking-wide text-muted">{artist.based}</p>
        <p className="mt-4 line-clamp-3 text-[14px] leading-relaxed text-muted">{artist.bio}</p>
        <div className="mt-auto flex items-center justify-between gap-3 pt-6">
          <Link
            to={`/artists/${artist.slug}`}
            className="inline-flex items-center gap-2 border-b border-ink/30 pb-1 text-[11px] font-medium tracking-[0.18em] uppercase transition-colors hover:border-gold-ink hover:text-gold-ink"
          >
            View collection
            <ArrowUpRight className="size-3.5" strokeWidth={1.5} />
          </Link>
          <span className="text-[11px] tracking-wide text-muted tabular">{works.length} works</span>
        </div>
      </div>
    </article>
  )
}
