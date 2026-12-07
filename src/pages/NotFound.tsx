import { Link } from 'react-router'

import { ARTWORKS } from '../data'
import { useDocumentTitle } from '../lib/useDocumentTitle'
import { ButtonLink } from '../components/Button'

export function NotFound() {
  useDocumentTitle('Page not found — Artora')
  const work = ARTWORKS[2]
  return (
    <section className="container-page py-12 md:py-20">
      <div className="grid items-center gap-10 lg:grid-cols-[1fr_1fr] lg:gap-16">
        <div>
          <p className="eyebrow text-gold-ink">Error 404</p>
          <h1 className="mt-4 font-display text-[clamp(2.8rem,1.9rem+3vw,4.6rem)] leading-none">
            This wall is <em className="italic text-gold-ink">empty.</em>
          </h1>
          <p className="mt-5 max-w-md text-[14px] leading-relaxed text-muted">
            The page you were looking for has been moved, sold or never existed. The gallery is still open — start again from the collection.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink to="/shop">Browse paintings</ButtonLink>
            <ButtonLink to="/" variant="outline">Return home</ButtonLink>
          </div>
          <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-[11px] tracking-[0.12em] uppercase text-muted">
            <Link to="/categories" className="hover:text-ink">Collections</Link>
            <Link to="/artists" className="hover:text-ink">Artists</Link>
            <Link to="/contact" className="hover:text-ink">Contact the studio</Link>
          </div>
        </div>
        <div className="mx-auto w-full max-w-md">
          <div className="artwork-frame aspect-[4/5] overflow-hidden bg-canvas-2">
            <img src={work.image} alt={work.imageAlt} className="h-full w-full object-cover" />
          </div>
          <p className="mt-4 text-center font-display text-[18px]">{work.title}</p>
          <p className="mt-1 text-center text-[10px] tracking-[0.16em] uppercase text-muted">Still available in the gallery</p>
        </div>
      </div>
    </section>
  )
}
