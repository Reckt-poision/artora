import { Heart, ShoppingBag, Trash2 } from 'lucide-react'
import { Link } from 'react-router'

import { useStore } from '../lib/store'
import { money } from '../lib/format'
import { useDocumentTitle } from '../lib/useDocumentTitle'
import { ArtworkImage } from '../components/art/Media'
import { Button, ButtonLink } from '../components/Button'
import { EmptyState, PageHeader } from '../components/Primitives'
import { useToast } from '../components/Toast'

export function Wishlist() {
  useDocumentTitle('Your wishlist — Artora')
  const { wishlist, artworks, artists, moveToCart, toggleWishlist } = useStore()
  const toast = useToast()
  const saved = wishlist.map((slug) => artworks.find((a) => a.slug === slug)).filter((a): a is NonNullable<typeof a> => !!a)
  const available = saved.filter((a) => a.availability !== 'Sold out' || a.printStock > 0)

  return (
    <>
      <PageHeader
        eyebrow="Saved works"
        title="Your wishlist"
        body="Keep the pieces you are considering here. Saved works follow your account (or this device as a guest), and you can move them to your cart whenever you are ready."
      >
        {saved.length > 0 && (
          <Button
            variant="outline"
            size="sm"
            disabled={!available.length}
            onClick={() => {
              available.forEach((a) => moveToCart(a.slug))
              toast(`${available.length} ${available.length === 1 ? 'work' : 'works'} moved to your cart`)
            }}
            icon={<ShoppingBag className="size-3.5" />}
          >
            Move all to cart
          </Button>
        )}
      </PageHeader>

      <div className="container-page py-10 md:py-14">
        {saved.length === 0 ? (
          <EmptyState
            icon={Heart}
            title="Your wishlist is empty"
            body="Tap the heart on any painting to keep it here while you decide. Nothing is reserved until you check out."
            action={<ButtonLink to="/shop">Discover paintings</ButtonLink>}
          />
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {saved.map((artwork) => {
              const maker = artists.find((a) => a.slug === artwork.artist)?.name ?? ''
              const sold = artwork.availability === 'Sold out' && artwork.printStock <= 0
              return (
                <article key={artwork.slug} className="flex gap-4 border border-line bg-surface p-4 sm:gap-6 sm:p-5">
                  <Link to={`/shop/${artwork.slug}`} className="block w-28 shrink-0 overflow-hidden bg-canvas-2 sm:w-40">
                    <ArtworkImage artwork={artwork} className="aspect-[4/5]" />
                  </Link>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <p className="text-[9px] tracking-[0.18em] uppercase text-muted">{artwork.style}</p>
                    <h2 className="mt-1.5 font-display text-[23px] leading-tight">
                      <Link to={`/shop/${artwork.slug}`} className="hover:text-gold-ink">
                        {artwork.title}
                      </Link>
                    </h2>
                    <p className="mt-0.5 text-[12px] text-muted">{maker}</p>
                    <p className="mt-2 text-[14px] tabular">{money(artwork.price)}</p>
                    <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-2 pt-4">
                      <Button
                        size="sm"
                        disabled={sold}
                        onClick={() => {
                          const moved = moveToCart(artwork.slug)
                          toast(moved ? `${artwork.title} moved to your cart` : 'This work is no longer available')
                        }}
                        icon={<ShoppingBag className="size-3.5" />}
                      >
                        {sold ? 'Sold out' : 'Move to cart'}
                      </Button>
                      <button
                        type="button"
                        onClick={() => {
                          toggleWishlist(artwork.slug)
                          toast('Removed from your wishlist')
                        }}
                        className="inline-flex items-center gap-1.5 text-[10px] tracking-[0.14em] uppercase text-muted transition-colors hover:text-danger"
                      >
                        <Trash2 className="size-3.5" /> Remove
                      </button>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </div>
    </>
  )
}
