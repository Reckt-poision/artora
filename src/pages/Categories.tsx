import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router'

import { useStore } from '../lib/store'
import { useDocumentTitle } from '../lib/useDocumentTitle'
import { PageHeader } from '../components/Primitives'

export function Categories() {
  useDocumentTitle('Collections — Artora')
  const { artworks, collections } = useStore()

  return (
    <>
      <PageHeader
        eyebrow="Collections"
        title="Art, arranged by"
        accent="feeling."
        body="Every work in the gallery belongs to one or more collections. Start with a mood, a palette or a tradition — our studio is happy to help you choose."
      />

      <div className="container-page py-12 md:py-16">
        <div className="grid gap-x-6 gap-y-12 md:grid-cols-2">
          {collections.map((c, i) => {
            const works = artworks.filter((a) => a.collections.includes(c.id))
            const preview = works[0]
            return (
              <Link key={c.id} to={`/shop?collection=${c.id}`} className="group block">
                <div className="relative aspect-[4/3] overflow-hidden bg-canvas-2">
                  <img
                    src={preview?.image ?? c.image}
                    alt={`${c.name} — ${preview?.title ?? c.blurb}`}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-[1100ms] ease-[var(--ease-out-soft)] group-hover:scale-[1.04]"
                  />
                  <span className="absolute inset-0 bg-gradient-to-t from-ink/45 via-transparent to-transparent" aria-hidden />
                  <span className="absolute top-4 left-4 text-[10px] tracking-[0.2em] text-white/80 tabular">0{i + 1}</span>
                  <span className="absolute right-4 bottom-4 inline-flex items-center gap-2 border border-white/60 px-3 py-2 text-[9px] tracking-[0.16em] uppercase text-white backdrop-blur-sm">
                    View collection <ArrowRight className="size-3" />
                  </span>
                </div>
                <div className="flex items-start justify-between gap-6 pt-4">
                  <div>
                    <h2 className="font-display text-[28px] leading-none transition-colors group-hover:text-gold-ink">{c.name}</h2>
                    <p className="mt-2 max-w-lg text-[13px] leading-relaxed text-muted">{c.description}</p>
                  </div>
                  <p className="shrink-0 pt-1 text-[10px] tracking-[0.14em] uppercase text-muted tabular">{works.length} works</p>
                </div>
              </Link>
            )
          })}
        </div>
      </div>
    </>
  )
}
