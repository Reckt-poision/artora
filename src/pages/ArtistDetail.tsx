import { ArrowLeft } from 'lucide-react'
import { Link, useParams } from 'react-router'

import { useStore } from '../lib/store'
import { useDocumentTitle } from '../lib/useDocumentTitle'
import { ArtistPortrait } from '../components/art/Media'
import { ButtonLink } from '../components/Button'
import { Badge, EmptyState } from '../components/Primitives'
import { ArtworkCard } from '../components/ProductCards'

export function ArtistDetail() {
  const { slug = '' } = useParams()
  const { artists, artworks } = useStore()
  const artist = artists.find((a) => a.slug === slug)
  const works = artworks.filter((a) => a.artist === slug)

  useDocumentTitle(artist ? `${artist.name} — Artora` : 'Artist — Artora')

  if (!artist) {
    return (
      <div className="container-page py-20">
        <EmptyState
          title="Artist not found"
          body="This artist is no longer part of the represented roster."
          action={<ButtonLink to="/artists">Meet the artists</ButtonLink>}
        />
      </div>
    )
  }

  return (
    <>
      <div className="border-b border-line bg-canvas-2/50">
        <div className="container-page py-10 md:py-16">
          <Link to="/artists" className="inline-flex items-center gap-2 text-[10px] tracking-[0.16em] uppercase text-muted hover:text-ink">
            <ArrowLeft className="size-3" /> All artists
          </Link>
          <div className="mt-8 grid gap-8 md:grid-cols-[300px_1fr] md:items-center md:gap-14">
            <div className="w-full max-w-[300px] overflow-hidden bg-sand">
              <ArtistPortrait artist={artist} className="aspect-[4/5]" />
            </div>
            <div>
              <p className="eyebrow text-gold-ink">{artist.style}</p>
              <h1 className="mt-3 font-display text-[clamp(2.6rem,1.9rem+2.6vw,4.4rem)] leading-none">{artist.name}</h1>
              <p className="mt-3 text-[12px] tracking-[0.12em] uppercase text-muted">
                b. {artist.born} · {artist.based}
              </p>
              <blockquote className="mt-6 max-w-2xl font-display text-[clamp(1.25rem,1rem+0.9vw,1.7rem)] leading-[1.4] italic">
                “{artist.statement}”
              </blockquote>
              <p className="mt-5 max-w-2xl text-[14px] leading-relaxed text-muted">{artist.bio}</p>
              <div className="mt-6 flex flex-wrap gap-1.5">
                {artist.disciplines.map((d) => (
                  <Badge key={d} tone="neutral">
                    {d}
                  </Badge>
                ))}
              </div>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <ButtonLink to={`/shop?artist=${artist.slug}`} size="md">
                  Shop {works.length} works
                </ButtonLink>
                <Link
                  to="/contact?subject=Private%20commission"
                  className="inline-flex h-12 items-center border border-ink/30 px-6 text-[11px] font-medium tracking-[0.16em] uppercase transition-colors hover:border-ink hover:bg-ink hover:text-white"
                >
                  Commission a work
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      <section className="container-page py-14 md:py-20">
        <div className="mb-9 flex items-end justify-between gap-4 border-b border-line pb-5">
          <div>
            <p className="eyebrow mb-2 text-gold-ink">In the collection</p>
            <h2 className="font-display text-[clamp(1.9rem,1.4rem+1.4vw,2.8rem)]">Works by {artist.name.split(' ')[0]}</h2>
          </div>
          <p className="hidden text-[10px] tracking-[0.14em] uppercase text-muted sm:block">{works.length} available</p>
        </div>
        {works.length ? (
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-6 lg:grid-cols-4">
            {works.map((a) => (
              <ArtworkCard key={a.slug} artwork={a} />
            ))}
          </div>
        ) : (
          <EmptyState
            title="No works listed right now"
            body="This artist's current collection has sold. Contact the studio to hear when the next body of work arrives."
            action={<ButtonLink to="/contact">Contact the studio</ButtonLink>}
          />
        )}
      </section>
    </>
  )
}
