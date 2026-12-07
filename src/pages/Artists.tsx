import { Link } from 'react-router'

import { useStore } from '../lib/store'
import { useDocumentTitle } from '../lib/useDocumentTitle'
import { PageHeader } from '../components/Primitives'
import { ArtistCard } from '../components/ProductCards'

export function Artists() {
  useDocumentTitle('Artists — Artora')
  const { artists, artworks } = useStore()

  return (
    <>
      <PageHeader
        eyebrow="The artists"
        title="A small roster,"
        accent="deeply considered."
        body="Artora represents a handful of painters working across abstraction, landscape and figuration. We visit every studio and share 70% of each sale directly with the artist."
      />

      <div className="container-page py-12 md:py-16">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {artists.map((artist) => (
            <ArtistCard key={artist.slug} artist={artist} works={artworks.filter((a) => a.artist === artist.slug)} />
          ))}
        </div>

        <div className="mt-16 grid gap-8 border border-line bg-canvas-2/50 px-6 py-10 md:grid-cols-[1fr_auto] md:items-center md:px-12">
          <div>
            <p className="eyebrow mb-3 text-gold-ink">Commissions</p>
            <h2 className="font-display text-[clamp(1.9rem,1.4rem+1.4vw,2.8rem)] leading-tight">Looking for something made for your room?</h2>
            <p className="mt-3 max-w-xl text-[14px] leading-relaxed text-muted">
              Several of our artists accept private commissions. Tell us the dimensions, palette and how the light falls in the space, and we will make an introduction.
            </p>
          </div>
          <Link
            to="/contact?subject=Private%20commission"
            className="inline-flex h-12 items-center justify-center border border-ink px-7 text-[11px] font-medium tracking-[0.16em] uppercase transition-colors hover:bg-ink hover:text-white"
          >
            Enquire about a commission
          </Link>
        </div>
      </div>
    </>
  )
}
