import { ArrowLeft, Heart, RotateCcw, ShieldCheck, ShoppingBag, Truck } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'

import { FRAMES, SHIPPING, findFrame, type Edition } from '../data'
import { cx } from '../lib/cx'
import { longDate, money, moneyExact } from '../lib/format'
import { useStore } from '../lib/store'
import { useDocumentTitle } from '../lib/useDocumentTitle'
import { ArtworkImage, ArtistPortrait } from '../components/art/Media'
import { Button, ButtonLink } from '../components/Button'
import { Field, Textarea } from '../components/Field'
import { Accordion, Badge, EmptyState, QuantityStepper, Segmented } from '../components/Primitives'
import { ArtworkCard, Stars } from '../components/ProductCards'
import { useToast } from '../components/Toast'

const VIEWS = [
  { label: 'Full work', position: 'center' },
  { label: 'Surface detail', position: 'left top' },
  { label: 'Close study', position: 'right bottom' },
]

export function ArtworkDetail() {
  const { slug = '' } = useParams()
  const navigate = useNavigate()
  const toast = useToast()
  const { artworks, artists, add, setCartOpen, inWishlist, toggleWishlist, reviewsFor, addReview, user, catalogueLoading } = useStore()
  const found = artworks.find((a) => a.slug === slug)

  const [view, setView] = useState(0)
  const [edition, setEdition] = useState<Edition>(found && found.availability !== 'Sold out' ? 'Original' : 'Print')
  const [frame, setFrame] = useState('none')
  const [qty, setQty] = useState(1)
  const [reviewRating, setReviewRating] = useState(5)
  const [reviewBody, setReviewBody] = useState('')
  const [reviewError, setReviewError] = useState('')
  const [reviewBusy, setReviewBusy] = useState(false)
  const [reviewDone, setReviewDone] = useState(false)

  useDocumentTitle(found ? `${found.title} by ${artists.find((a) => a.slug === found.artist)?.name ?? 'Artora'} — Artora` : 'Artwork — Artora')

  if (!found && catalogueLoading) {
    return (
      <div className="container-page py-20">
        <p role="status" aria-live="polite" className="text-center text-[11px] tracking-[0.16em] uppercase text-muted">
          Loading this painting…
        </p>
      </div>
    )
  }

  if (!found) {
    return (
      <div className="container-page py-20">
        <EmptyState
          title="This painting has left the gallery"
          body="The work you were looking for is no longer listed. Browse the current collection to find something else."
          action={<ButtonLink to="/shop">Browse paintings</ButtonLink>}
        />
      </div>
    )
  }

  const artwork = found
  const artist = artists.find((a) => a.slug === artwork.artist)
  const sold = artwork.availability === 'Sold out' && artwork.printStock <= 0
  const chosenFrame = findFrame(frame) ?? FRAMES[0]
  const unit = (edition === 'Print' ? artwork.printPrice : artwork.price) + chosenFrame.price
  const maxQty = edition === 'Print' ? Math.min(9, artwork.printStock) : 1
  const effectiveQty = Math.min(qty, Math.max(1, maxQty))
  const saved = inWishlist(artwork.slug)
  const related = artworks.filter((a) => a.slug !== artwork.slug && (a.collections.some((c) => artwork.collections.includes(c)) || a.artist === artwork.artist)).slice(0, 4)
  const fallbackRelated = artworks.filter((a) => a.slug !== artwork.slug).slice(0, 4)
  const suggestions = related.length >= 2 ? related : fallbackRelated

  const reviews = reviewsFor(artwork.slug)

  async function submitReview(e: React.FormEvent) {
    e.preventDefault()
    setReviewError('')
    setReviewBusy(true)
    const result = await addReview(artwork.slug, reviewRating, reviewBody)
    setReviewBusy(false)
    if (!result.ok) return setReviewError(result.error ?? 'Your review could not be saved.')
    setReviewBody('')
    setReviewDone(true)
  }

  function addToCart(goToCheckout = false) {
    if (sold) return
    add({ kind: 'artwork', slug: artwork.slug, edition, frame }, effectiveQty)
    if (goToCheckout) {
      navigate('/checkout')
    } else {
      toast(`${artwork.title} added to your cart`)
      setCartOpen(true)
    }
  }

  return (
    <div className="container-page py-8 md:py-12">
      <nav aria-label="Breadcrumb" className="mb-8 flex flex-wrap items-center gap-2 text-[10px] tracking-[0.16em] uppercase text-muted">
        <Link to="/shop" className="inline-flex items-center gap-1.5 hover:text-ink">
          <ArrowLeft className="size-3" /> Shop
        </Link>
        <span className="text-faint">/</span>
        <Link to={`/categories`} className="hover:text-ink">
          Collections
        </Link>
        <span className="text-faint">/</span>
        <span className="text-ink">{artwork.title}</span>
      </nav>

      <div className="grid gap-10 lg:grid-cols-[1.08fr_0.92fr] lg:gap-16">
        {/* Gallery */}
        <div>
          <div className="artwork-frame relative aspect-[4/5] overflow-hidden bg-[#f4efe5]">
            <ArtworkImage
              artwork={artwork}
              eager
              className={cx('transition-all duration-[900ms] ease-[var(--ease-out-soft)]', view === 0 ? 'object-contain p-2 sm:p-4' : 'scale-[1.55] object-cover')}
              objectPosition={view === 0 ? undefined : VIEWS[view].position}
            />
            <div className="absolute top-3 left-3 flex flex-col items-start gap-1.5">
              <Badge tone={artwork.availability === 'Sold out' ? 'ink' : 'gold'}>{artwork.availability === 'Sold out' ? 'Original sold' : 'Original work'}</Badge>
              {artwork.exclusive && <Badge tone="ink">Exclusive to Artora</Badge>}
              {artwork.limited && <Badge tone="neutral">Limited edition</Badge>}
            </div>
          </div>

          <div className="mt-3 grid grid-cols-3 gap-3">
            {VIEWS.map((v, i) => (
              <button
                key={v.label}
                type="button"
                onClick={() => setView(i)}
                aria-pressed={view === i}
                className={cx('group relative block aspect-square overflow-hidden border bg-canvas-2', view === i ? 'border-ink' : 'border-line hover:border-line-strong')}
              >
                <ArtworkImage artwork={artwork} className={cx('transition-transform duration-700', i > 0 ? 'scale-[1.7]' : 'object-contain p-1.5')} objectPosition={v.position} />
                <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/55 to-transparent px-2 pt-5 pb-1.5 text-left text-[9px] tracking-[0.14em] uppercase text-white">
                  {v.label}
                </span>
              </button>
            ))}
          </div>
          <p className="mt-3 text-[10px] tracking-[0.12em] uppercase text-faint">Actual colours may vary slightly with your screen. Free colour consultation available.</p>
        </div>

        {/* Purchase panel */}
        <div className="lg:pt-2">
          <p className="eyebrow text-gold-ink">{artwork.style}</p>
          <h1 className="mt-3 font-display text-[clamp(2.4rem,1.8rem+2.2vw,3.6rem)] leading-[1.02]">{artwork.title}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-muted">
            <Link to={`/artists/${artwork.artist}`} className="underline-offset-4 hover:text-ink hover:underline">
              {artist?.name ?? artwork.artist}
            </Link>
            <span className="text-faint">·</span>
            <span>{artwork.year}</span>
            <span className="text-faint">·</span>
            <span>{artwork.medium}</span>
          </div>
          <div className="mt-4 flex items-center gap-4">
            <Stars rating={artwork.rating} count={artwork.reviewCount} />
            <span className={cx('text-[11px] tracking-[0.12em] uppercase', artwork.availability === 'Sold out' ? 'text-danger' : 'text-success')}>{artwork.availability}</span>
          </div>

          <div className="mt-6 flex flex-wrap items-baseline gap-3 border-y border-line py-5">
            <p className="font-display text-[34px] leading-none tabular">{money(unit)}</p>
            {edition === 'Print' && <p className="text-[12px] text-muted">Archival print · edition of {artwork.editionSize}</p>}
            {edition === 'Original' && artwork.printStock > 0 && (
              <p className="text-[12px] text-muted">Prints from {moneyExact(artwork.printPrice)}</p>
            )}
          </div>

          <p className="mt-5 text-[14px] leading-relaxed text-muted">{artwork.description}</p>

          <div className="mt-7">
            <p className="eyebrow mb-2.5">Edition</p>
            <Segmented<Edition>
              label="Edition"
              value={edition}
              onChange={(v) => {
                setEdition(v)
                setQty(1)
              }}
              options={[
                { value: 'Original', label: 'Original', note: artwork.availability === 'Sold out' ? 'Sold' : 'One of one' },
                { value: 'Print', label: 'Archival print', note: artwork.printStock > 0 && artwork.printPrice > 0 ? `Edition of ${artwork.editionSize}` : 'Sold out' },
              ]}
              disabledOptions={[
                ...(artwork.availability === 'Sold out' ? (['Original'] as Edition[]) : []),
                ...(artwork.printStock <= 0 || artwork.printPrice <= 0 ? (['Print'] as Edition[]) : []),
              ]}
            />
          </div>

          <div className="mt-6">
            <p className="eyebrow mb-2.5">Frame</p>
            <Segmented<string>
              label="Frame"
              value={frame}
              onChange={setFrame}
              options={FRAMES.map((f) => ({
                value: f.id,
                label: (
                  <span className="flex items-center gap-2">
                    <span className="size-3 rounded-full border border-black/10" style={{ background: f.swatch }} aria-hidden />
                    {f.name}
                  </span>
                ),
                note: f.price ? `+ ${money(f.price)}` : 'Included',
              }))}
            />
            <p className="mt-2 text-[11px] text-muted">{chosenFrame.note}. Museum glass and archival mount included with framed prints.</p>
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-4">
            <div>
              <p className="eyebrow mb-2.5">Quantity</p>
              <QuantityStepper label={`Quantity of ${artwork.title}`} value={effectiveQty} min={1} max={Math.max(1, maxQty)} onChange={setQty} />
            </div>
            <div className="mt-[26px] flex-1 text-[11px] leading-relaxed text-muted">
              {edition === 'Original' ? 'Original works are one of one. Only one can be purchased.' : `${Math.max(0, artwork.printStock - effectiveQty)} prints remain in this edition after your selection.`}
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-2 sm:flex-row">
            <Button size="lg" className="flex-1" disabled={sold} onClick={() => addToCart()} icon={<ShoppingBag className="size-4" />}>
              Add to cart
            </Button>
            <Button size="lg" variant="gold" className="flex-1" disabled={sold} onClick={() => addToCart(true)}>
              Buy now
            </Button>
            <Button
              size="lg"
              variant="outline"
              aria-pressed={saved}
              aria-label={saved ? 'Remove from wishlist' : 'Add to wishlist'}
              className="px-5"
              onClick={() => toast(toggleWishlist(artwork.slug) ? 'Saved to your wishlist' : 'Removed from your wishlist')}
            >
              <Heart className={cx('size-4', saved && 'fill-gold text-gold')} strokeWidth={1.4} />
            </Button>
          </div>

          <div className="mt-6 grid gap-2 border-t border-line pt-5 text-[12px] text-muted">
            <p className="flex items-start gap-2.5">
              <Truck className="mt-0.5 size-4 shrink-0 text-gold-ink" strokeWidth={1.3} />
              Insured delivery in 3–7 working days. Complimentary over {moneyExact(SHIPPING.freeOver)}; {moneyExact(SHIPPING.flat)} below.
            </p>
            <p className="flex items-start gap-2.5">
              <RotateCcw className="mt-0.5 size-4 shrink-0 text-gold-ink" strokeWidth={1.3} />
              {SHIPPING.returnsDays}-day returns in original packaging, less return shipping.
            </p>
            <p className="flex items-start gap-2.5">
              <ShieldCheck className="mt-0.5 size-4 shrink-0 text-gold-ink" strokeWidth={1.3} />
              Signed certificate of authenticity and care card included.
            </p>
          </div>

          <div className="mt-8">
            <Accordion
              items={[
                {
                  q: 'Artwork details',
                  a: (
                    <dl className="grid grid-cols-2 gap-x-6 gap-y-3">
                      {[
                        ['Dimensions', artwork.dimensions],
                        ['Medium', artwork.medium],
                        ['Materials', artwork.materials],
                        ['Year', String(artwork.year)],
                        ['Orientation', artwork.orientation],
                        ['Edition', edition === 'Original' ? 'One-of-one original' : `Archival print, edition of ${artwork.editionSize}`],
                        ...artwork.details.map((d) => ['Includes', d] as [string, string]),
                      ].map(([label, value]) => (
                        <div key={label + value}>
                          <dt className="text-[10px] tracking-[0.14em] uppercase text-faint">{label}</dt>
                          <dd className="mt-0.5 text-[13px] text-ink">{value}</dd>
                        </div>
                      ))}
                    </dl>
                  ),
                },
                {
                  q: 'Delivery & returns',
                  a: 'Originals are crated archivally and shipped with an insured art courier. Prints travel flat in rigid museum board. You will receive tracking within two working days. Returns are accepted within 14 days of delivery in the original packaging, less the cost of return shipping. Commissioned and custom-framed works are final sale.',
                },
                {
                  q: 'Care & framing',
                  a: 'Keep the work out of direct sunlight and away from heat sources. Dust with a soft, dry brush — never a damp cloth. We recommend museum glass for works on paper and a float frame for canvases with painted edges.',
                },
                {
                  q: 'The story behind this work',
                  a: artwork.story,
                },
              ]}
            />
          </div>
        </div>
      </div>

      {/* Artist */}
      {artist && (
        <section className="mt-16 border-t border-line pt-10 md:mt-24 md:pt-14">
          <div className="grid gap-8 md:grid-cols-[260px_1fr] md:items-center md:gap-14">
            <Link to={`/artists/${artist.slug}`} className="block w-full max-w-[240px] overflow-hidden bg-sand">
              <ArtistPortrait artist={artist} className="aspect-[4/5]" />
            </Link>
            <div>
              <p className="eyebrow text-gold-ink">About the artist</p>
              <h2 className="mt-3 font-display text-[clamp(2rem,1.5rem+1.6vw,2.9rem)] leading-none">{artist.name}</h2>
              <p className="mt-1.5 text-[12px] tracking-[0.1em] uppercase text-muted">
                {artist.style} · {artist.based}
              </p>
              <blockquote className="mt-5 max-w-2xl font-display text-[21px] leading-[1.45] italic text-ink/85">“{artist.statement}”</blockquote>
              <p className="mt-4 max-w-2xl text-[14px] leading-relaxed text-muted">{artist.bio}</p>
              <div className="mt-6">
                <Link
                  to={`/artists/${artist.slug}`}
                  className="inline-flex items-center gap-2 border-b border-ink/30 pb-1 text-[11px] font-medium tracking-[0.18em] uppercase transition-colors hover:border-gold-ink hover:text-gold-ink"
                >
                  View {artist.name.split(' ')[0]}’s collection →
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Reviews */}
      <section className="mt-16 border-t border-line pt-10 md:mt-24 md:pt-14">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow text-gold-ink">Collector reviews</p>
            <h2 className="mt-3 font-display text-[clamp(1.9rem,1.4rem+1.4vw,2.6rem)]">
              {artwork.reviewCount > 0 ? `Rated ${artwork.rating.toFixed(1)} by ${artwork.reviewCount} ${artwork.reviewCount === 1 ? 'collector' : 'collectors'}` : 'Be the first to review this work'}
            </h2>
          </div>
          <Stars rating={artwork.rating} count={artwork.reviewCount} />
        </div>

        <div className="grid gap-10 lg:grid-cols-[1fr_380px] lg:gap-14">
          <div>
            {reviews.length ? (
              <ul className="flex flex-col divide-y divide-line border-t border-line">
                {reviews.map((review) => (
                  <li key={review.id} className="py-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Stars rating={review.rating} />
                      <span className="text-[10px] tracking-[0.14em] uppercase text-faint">{longDate(review.createdAt)}</span>
                    </div>
                    <blockquote className="mt-3 font-display text-[19px] leading-[1.5]">“{review.body}”</blockquote>
                    <p className="mt-3 text-[11px] tracking-[0.1em] uppercase text-muted">{review.author}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="border-t border-line pt-5 text-[13px] leading-relaxed text-muted">
                No collector notes on this work yet. If it lives with you, tell others how it reads in the room.
              </p>
            )}
          </div>

          <div className="border border-line bg-canvas-2/50 p-6">
            <p className="eyebrow mb-4 text-gold-ink">Write a review</p>
            {user ? (
              <form onSubmit={submitReview} noValidate className="flex flex-col gap-4">
                <div>
                  <p className="eyebrow mb-2.5">Rating</p>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((value) => (
                      <button
                        key={value}
                        type="button"
                        aria-label={`${value} ${value === 1 ? 'star' : 'stars'}`}
                        aria-pressed={reviewRating === value}
                        onClick={() => setReviewRating(value)}
                        className={cx('text-[22px] leading-none transition-colors', value <= reviewRating ? 'text-gold-ink' : 'text-line-strong hover:text-gold-ink/60')}
                      >
                        ★
                      </button>
                    ))}
                  </div>
                </div>
                <Field label="Your note" error={reviewError || undefined} hint="Shared publicly with your account name.">
                  {(p) => (
                    <Textarea
                      {...p}
                      rows={4}
                      value={reviewBody}
                      onChange={(e) => setReviewBody(e.target.value)}
                      placeholder="How does the work read in your room?"
                    />
                  )}
                </Field>
                {reviewDone && <p role="status" className="text-[12px] text-success">Thank you — your review is published.</p>}
                <Button type="submit" loading={reviewBusy} className="w-full">
                  Publish review
                </Button>
              </form>
            ) : (
              <div className="flex flex-col gap-3">
                <p className="text-[13px] leading-relaxed text-muted">Sign in to leave a review on this work. Ratings appear here for every visitor.</p>
                <ButtonLink to="/login" variant="outline" size="sm">
                  Sign in to review
                </ButtonLink>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Related */}
      <section className="mt-16 border-t border-line pt-10 md:mt-24 md:pt-14">
        <div className="mb-8 flex items-end justify-between gap-4">
          <h2 className="font-display text-[clamp(1.9rem,1.4rem+1.4vw,2.6rem)]">You may also love</h2>
          <Link to="/shop" className="text-[11px] tracking-[0.16em] uppercase text-muted hover:text-ink">
            Shop all →
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 md:gap-x-6">
          {suggestions.map((a) => (
            <ArtworkCard key={a.slug} artwork={a} />
          ))}
        </div>
      </section>
    </div>
  )
}
