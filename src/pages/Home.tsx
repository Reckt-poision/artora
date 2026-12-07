import { ArrowRight, BadgeCheck, Frame, ShieldCheck, Truck } from 'lucide-react'
import { Link } from 'react-router'

import { ARTWORKS, REVIEWS, SITE } from '../data'
import { money } from '../lib/format'
import { useStore } from '../lib/store'
import { useDocumentTitle } from '../lib/useDocumentTitle'
import { ArtworkImage } from '../components/art/Media'
import { ButtonLink, buttonClass } from '../components/Button'
import { NewsletterForm } from '../components/NewsletterForm'
import { ArtistCard, ArtworkCard, Stars } from '../components/ProductCards'
import { Badge, SectionHead } from '../components/Primitives'

export function Home() {
  useDocumentTitle('Artora — Original paintings and limited-edition prints')
  const { artworks, artists, collections, settings } = useStore()

  const hero = artworks.find((a) => a.slug === settings.heroSlug) ?? artworks[0] ?? ARTWORKS[0]
  const inset = artworks.find((a) => a.slug === 'ivory-field') ?? ARTWORKS[3]
  const bestsellers = artworks.filter((a) => a.bestseller).slice(0, 4)
  const exclusive = artworks.filter((a) => a.exclusive)
  const limited = artworks.filter((a) => a.limited).slice(0, 2)
  const shown = new Set([...bestsellers, ...exclusive, ...limited].map((a) => a.slug))
  const newArrivals = artworks
    .filter((a) => !shown.has(a.slug))
    .sort((a, b) => Number(!!b.newArrival) - Number(!!a.newArrival) || b.year - a.year)
    .slice(0, 4)
  const featuredArtists = artists.slice(0, 4)

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-line">
        <div className="container-page grid items-center gap-12 py-12 md:py-16 lg:grid-cols-[1.02fr_0.98fr] lg:gap-16 lg:py-20">
          <div className="animate-fade-up">
            <p className="eyebrow flex items-center gap-3 text-gold-ink">
              <span className="h-px w-10 bg-gold" aria-hidden />
              {settings.heroEyebrow}
            </p>
            <h1 className="mt-6 max-w-[13ch] font-display text-display">
              {settings.heroTitle} <em className="font-light italic text-gold-ink">{settings.heroTitleAccent}</em>
            </h1>
            <p className="mt-6 max-w-md text-[15px] leading-relaxed text-muted">{settings.heroBody}</p>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <ButtonLink to="/shop" size="lg" iconRight={<ArrowRight className="size-4" />}>
                Shop Collection
              </ButtonLink>
              <ButtonLink to="/categories" variant="outline" size="lg">
                Explore Art
              </ButtonLink>
            </div>
            <dl className="mt-12 grid max-w-lg grid-cols-3 gap-5 border-t border-line pt-6">
              {[
                { value: 'One of one', label: 'Original paintings' },
                { value: 'Signed', label: 'Certificate of authenticity' },
                { value: 'Insured', label: 'Worldwide delivery' },
              ].map((s) => (
                <div key={s.label}>
                  <dt className="font-display text-[20px] leading-none">{s.value}</dt>
                  <dd className="mt-1.5 text-[10px] leading-snug tracking-[0.12em] uppercase text-muted">{s.label}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="relative mx-auto w-full max-w-[560px] lg:mx-0">
            <div className="relative ml-auto w-[86%] sm:w-[80%]">
              <Link to={`/shop/${hero.slug}`} className="group block">
                <div className="artwork-frame relative aspect-[4/5] overflow-hidden bg-canvas-2">
                  <ArtworkImage artwork={hero} eager className="transition-transform duration-[1200ms] ease-[var(--ease-out-soft)] group-hover:scale-[1.03]" />
                </div>
              </Link>
              <div className="mt-4 flex items-baseline justify-between gap-3">
                <p className="font-display text-[19px] leading-none">{hero.title}</p>
                <p className="text-[10px] tracking-[0.16em] uppercase text-muted">{artists.find((a) => a.slug === hero.artist)?.name ?? hero.artist}</p>
              </div>
            </div>

            <div className="absolute -bottom-6 left-0 hidden w-[42%] border border-line bg-canvas p-2.5 shadow-[var(--shadow-card)] sm:block">
              <div className="aspect-[4/5] overflow-hidden bg-canvas-2">
                <ArtworkImage artwork={inset} />
              </div>
              <p className="px-1 pt-2.5 pb-1 font-display text-[15px] leading-none">{inset.title}</p>
            </div>

            <div className="absolute top-0 -left-2 hidden items-center gap-2 lg:flex" aria-hidden>
              <span className="h-24 w-px bg-gold/60" />
              <span className="rotate-180 text-[9px] tracking-[0.3em] uppercase text-muted [writing-mode:vertical-rl]">Est. {SITE.founded}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Promise strip */}
      <section aria-label="Our promise" className="border-b border-line bg-surface">
        <div className="container-page grid gap-6 py-7 sm:grid-cols-3">
          {[
            { icon: ShieldCheck, title: 'Certificate of authenticity', body: 'Signed by the artist with every work.' },
            { icon: Truck, title: 'Insured art courier', body: 'Complimentary over $500, packed archivally.' },
            { icon: Frame, title: 'Museum framing', body: 'Oak, black or hand-finished gilt at checkout.' },
          ].map((f) => (
            <div key={f.title} className="flex items-start gap-3.5">
              <f.icon className="mt-0.5 size-5 shrink-0 text-gold-ink" strokeWidth={1.2} aria-hidden />
              <div>
                <p className="text-[12px] font-medium tracking-[0.1em] uppercase">{f.title}</p>
                <p className="mt-1 text-[12px] text-muted">{f.body}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Featured collections */}
      <section className="container-page py-16 md:py-20">
        <SectionHead
          eyebrow="Curated collections"
          title={<>Find the piece that <em className="italic text-gold-ink">belongs</em></>}
          body="Eight ways into the collection — from quiet minimalism to expressive abstract work."
          link={{ to: '/categories', label: 'All collections' }}
        />
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4 md:gap-x-5">
          {collections.map((c) => {
            const count = artworks.filter((a) => a.collections.includes(c.id)).length
            return (
              <Link key={c.id} to={`/shop?collection=${c.id}`} className="group block">
                <div className="relative aspect-[3/4] overflow-hidden bg-canvas-2">
                  <img
                    src={c.image}
                    alt={c.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-[1000ms] ease-[var(--ease-out-soft)] group-hover:scale-[1.05]"
                  />
                  <span className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-ink/55 to-transparent" aria-hidden />
                  <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-3.5">
                    <span className="font-display text-[19px] leading-tight text-white">{c.name}</span>
                    <span className="text-[9px] tracking-[0.16em] text-white/70 tabular">{count}</span>
                  </span>
                </div>
                <p className="mt-2.5 text-[11px] leading-snug text-muted">{c.blurb}</p>
              </Link>
            )
          })}
        </div>
      </section>

      {/* Best sellers */}
      <section className="border-t border-line">
        <div className="container-page py-16 md:py-20">
          <SectionHead eyebrow="Collected most" title="Best-selling paintings" link={{ to: '/shop?sort=bestselling', label: 'Shop bestsellers' }} />
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 md:gap-x-6">
            {bestsellers.map((a) => (
              <ArtworkCard key={a.slug} artwork={a} />
            ))}
          </div>
        </div>
      </section>

      {/* Exclusive to Artora */}
      <section className="border-t border-line bg-canvas-2/55">
        <div className="container-page py-16 md:py-20">
          <div className="mb-10 grid gap-6 md:grid-cols-[1fr_auto] md:items-end">
            <div className="max-w-2xl">
              <p className="eyebrow flex items-center gap-3 text-gold-ink">
                <span className="h-px w-10 bg-gold" aria-hidden />
                Exclusive to Artora
              </p>
              <h2 className="mt-5 font-display text-[clamp(2rem,1.4rem+1.8vw,3.1rem)] leading-[1.05]">
                Works you will not find <em className="italic text-gold-ink">anywhere else.</em>
              </h2>
              <p className="mt-4 max-w-xl text-[14px] leading-relaxed text-muted">
                A small group of paintings released only through our gallery, each held back from other exhibitions and dealers for one year.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <span className="border border-line-strong px-3 py-2 text-[10px] tracking-[0.16em] uppercase text-muted">
                {exclusive.length} exclusive {exclusive.length === 1 ? 'work' : 'works'}
              </span>
              <ButtonLink to="/shop?show=exclusive" variant="outline" size="md">
                Shop exclusives
              </ButtonLink>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-3 md:gap-6">
            {exclusive.map((a) => (
              <Link key={a.slug} to={`/shop/${a.slug}`} className="group block">
                <div className="relative aspect-[4/5] overflow-hidden bg-canvas">
                  <ArtworkImage artwork={a} className="transition-transform duration-[1000ms] ease-[var(--ease-out-soft)] group-hover:scale-[1.04]" />
                  <Badge tone="ink" className="absolute top-3 left-3">
                    Exclusive
                  </Badge>
                </div>
                <div className="mt-3 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-display text-[22px] leading-tight group-hover:text-gold-ink">{a.title}</p>
                    <p className="mt-0.5 text-[11px] tracking-[0.1em] uppercase text-muted">
                      {artists.find((x) => x.slug === a.artist)?.name ?? a.artist} · {a.dimensions}
                    </p>
                  </div>
                  <p className="shrink-0 text-[13px] tabular">{money(a.price)}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Limited edition */}
      <section className="bg-onyx text-white">
        <div className="container-page grid gap-10 py-16 md:py-20 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          <div>
            <p className="eyebrow flex items-center gap-3 text-gold">
              <span className="h-px w-10 bg-gold" aria-hidden />
              Limited editions
            </p>
            <h2 className="mt-5 font-display text-[clamp(2.3rem,1.6rem+2.4vw,3.7rem)] leading-[1.02]">
              {settings.limitedTitle}
              <span className="block text-white/45">held in small numbers.</span>
            </h2>
            <p className="mt-5 max-w-md text-[14px] leading-relaxed text-white/60">{settings.limitedBody}</p>
            <div className="mt-8">
              <ButtonLink to="/shop?show=limited" variant="gold" size="lg" className="on-dark">
                View limited editions
              </ButtonLink>
            </div>
            <p className="mt-6 text-[10px] tracking-[0.18em] uppercase text-white/35">Numbered · Signed · Certificate included</p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {limited.map((a, i) => (
              <Link key={a.slug} to={`/shop/${a.slug}`} className={`group block ${i === 1 ? 'mt-8' : ''}`}>
                <div className="overflow-hidden bg-white/5">
                  <ArtworkImage artwork={a} className="aspect-[4/5] transition-transform duration-[1000ms] group-hover:scale-[1.04]" />
                </div>
                <p className="mt-3 font-display text-[18px] leading-none">{a.title}</p>
                <p className="mt-1.5 text-[10px] tracking-[0.16em] uppercase text-white/45">Edition of {a.editionSize}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* New arrivals */}
      <section className="container-page py-16 md:py-20">
        <SectionHead eyebrow="Fresh from the studio" title="New arrivals" link={{ to: '/shop?sort=newest', label: 'See what is new' }} />
        <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 md:gap-x-6">
          {newArrivals.map((a) => (
            <ArtworkCard key={a.slug} artwork={a} />
          ))}
        </div>
      </section>

      {/* Artists */}
      <section className="border-t border-line bg-canvas-2/60">
        <div className="container-page py-16 md:py-20">
          <SectionHead eyebrow="The people behind the paint" title="Featured artists" link={{ to: '/artists', label: 'Meet the artists' }} />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 md:gap-5">
            {featuredArtists.map((artist) => (
              <ArtistCard key={artist.slug} artist={artist} works={artworks.filter((a) => a.artist === artist.slug)} />
            ))}
          </div>
        </div>
      </section>

      {/* Shop by category */}
      <section className="container-page py-16 md:py-20">
        <SectionHead eyebrow="Browse the gallery" title="Shop by category" />
        <ul className="border-t border-line">
          {collections.map((c, i) => {
            const count = artworks.filter((a) => a.collections.includes(c.id)).length
            return (
              <li key={c.id}>
                <Link
                  to={`/shop?collection=${c.id}`}
                  className="group grid grid-cols-[2.5rem_1fr_auto] items-center gap-4 border-b border-line py-5 transition-colors hover:bg-surface md:grid-cols-[3.5rem_1.1fr_1.4fr_auto] md:px-4"
                >
                  <span className="text-[10px] tracking-[0.2em] text-faint tabular">0{i + 1}</span>
                  <span className="font-display text-[26px] leading-none transition-colors group-hover:text-gold-ink md:text-[30px]">{c.name}</span>
                  <span className="hidden text-[13px] text-muted md:block">{c.blurb}</span>
                  <span className="flex items-center gap-4 text-[11px] tracking-[0.14em] uppercase text-muted">
                    {count} works
                    <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-1.5" strokeWidth={1.5} />
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>
      </section>

      {/* Reviews */}
      <section className="border-y border-line bg-surface">
        <div className="container-page py-16 md:py-20">
          <div className="mb-10 flex flex-col gap-5 md:mb-12 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="eyebrow mb-3 text-gold-ink">Collector stories</p>
              <h2 className="font-display text-[clamp(2rem,1.4rem+1.8vw,3.1rem)]">Loved in real rooms</h2>
            </div>
            <div className="flex items-center gap-4 border border-line px-5 py-3">
              <span className="font-display text-[30px] leading-none">5.0</span>
              <div>
                <Stars rating={5} />
                <p className="mt-1 text-[10px] tracking-[0.14em] uppercase text-muted">Verified collectors</p>
              </div>
            </div>
          </div>
          <div className="grid gap-px overflow-hidden border border-line bg-line md:grid-cols-3">
            {REVIEWS.slice(0, 3).map((r) => (
              <figure key={r.name} className="flex flex-col bg-canvas p-6 md:p-8">
                <Stars rating={r.rating} />
                <blockquote className="mt-4 flex-1 font-display text-[20px] leading-[1.4]">“{r.body}”</blockquote>
                <figcaption className="mt-6 border-t border-line pt-4">
                  <p className="text-[12px] tracking-[0.08em]">{r.name}</p>
                  <p className="mt-0.5 text-[10px] tracking-[0.1em] uppercase text-muted">
                    {r.place} · {r.work}
                  </p>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* Newsletter */}
      <section className="container-page py-16 md:py-20">
        <div className="grid gap-8 border border-line bg-canvas-2/50 px-6 py-10 md:px-12 md:py-14 lg:grid-cols-[1fr_auto] lg:items-center lg:gap-16">
          <div>
            <p className="eyebrow mb-3 text-gold-ink">Stay close</p>
            <h2 className="font-display text-[clamp(2rem,1.5rem+1.6vw,3rem)] leading-tight">{settings.newsletterTitle}</h2>
            <p className="mt-3 max-w-lg text-[14px] text-muted">{settings.newsletterBody}</p>
          </div>
          <NewsletterForm id="home-newsletter" className="lg:w-[420px]" />
        </div>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-[10px] tracking-[0.16em] uppercase text-muted">
          <span className="inline-flex items-center gap-2"><BadgeCheck className="size-4 text-gold-ink" strokeWidth={1.2} /> Authenticity guaranteed</span>
          <span className="inline-flex items-center gap-2"><Truck className="size-4 text-gold-ink" strokeWidth={1.2} /> Complimentary over $500</span>
          <Link to="/contact" className={buttonClass('ghost', 'sm', 'normal-case tracking-normal text-[12px]')}>
            Talk to the studio →
          </Link>
        </div>
      </section>
    </>
  )
}
