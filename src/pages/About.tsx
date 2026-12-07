import { Link } from 'react-router'

import { ABOUT, ARTWORKS } from '../data'
import { useStore } from '../lib/store'
import { useDocumentTitle } from '../lib/useDocumentTitle'
import { ButtonLink } from '../components/Button'
import { SectionHead } from '../components/Primitives'

const hero = ARTWORKS[0]
const inset = ARTWORKS[3]

export function About() {
  useDocumentTitle('About Artora — Our mission')
  const { artworks, artists } = useStore()
  const stats = [
    { value: String(artists.length), label: 'Represented artists' },
    { value: String(artworks.length), label: 'Original works' },
    { value: '38', label: 'Countries shipped to' },
    { value: '100%', label: 'Certificate backed' },
  ]
  return (
    <>
      <section className="border-b border-line">
        <div className="container-page grid gap-10 py-14 md:py-20 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
          <div>
            <p className="eyebrow flex items-center gap-3 text-gold-ink">
              <span className="h-px w-10 bg-gold" aria-hidden />
              Our mission
            </p>
            <h1 className="mt-6 font-display text-[clamp(2.8rem,1.8rem+3.6vw,4.8rem)] leading-[1.02]">
              Art is not a luxury.
              <span className="block text-gold-ink italic">It is a daily thing.</span>
            </h1>
            <p className="mt-6 max-w-xl text-[15px] leading-relaxed text-muted">{ABOUT.mission}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink to="/shop" size="lg">Explore the collection</ButtonLink>
              <ButtonLink to="/artists" variant="outline" size="lg">Meet the artists</ButtonLink>
            </div>
          </div>
          <div className="relative">
            <div className="artwork-frame aspect-[4/5] overflow-hidden bg-canvas-2">
              <img src={hero.image} alt={hero.imageAlt} className="h-full w-full object-cover" />
            </div>
            <div className="absolute -bottom-6 -left-4 hidden w-32 border border-line bg-canvas p-2 sm:block">
              <img src={inset.image} alt={inset.imageAlt} className="aspect-square w-full object-cover" />
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-line bg-surface">
        <div className="container-page grid grid-cols-2 gap-6 py-10 md:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="text-center md:text-left">
              <p className="font-display text-[clamp(2.2rem,1.7rem+1.4vw,3.2rem)] leading-none">{s.value}</p>
              <p className="mt-2 text-[10px] tracking-[0.16em] uppercase text-muted">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container-page py-16 md:py-20">
        <SectionHead
          eyebrow="What we stand for"
          title="A gallery built on care"
          body="No algorithms, no drop-shipping, no reproductions passed off as originals. Just painters, paintings and the people who live with them."
        />
        <div className="grid gap-px overflow-hidden border border-line bg-line md:grid-cols-2">
          {ABOUT.values.map((v, i) => (
            <article key={v.title} className="bg-surface p-7 md:p-10">
              <p className="text-[10px] tracking-[0.2em] text-gold-ink tabular">0{i + 1}</p>
              <h3 className="mt-4 font-display text-[27px] leading-none">{v.title}</h3>
              <p className="mt-3 max-w-md text-[14px] leading-relaxed text-muted">{v.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="bg-onyx text-white">
        <div className="container-page grid gap-10 py-16 md:py-20 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          <div>
            <p className="eyebrow text-gold">How it works</p>
            <h2 className="mt-4 font-display text-[clamp(2.1rem,1.6rem+1.8vw,3.2rem)] leading-[1.05]">
              From the studio<br />
              <span className="text-white/45 italic">to your wall.</span>
            </h2>
            <p className="mt-5 max-w-sm text-[14px] leading-relaxed text-white/55">
              We keep the process human and unhurried. A specialist can answer questions, send scale mock-ups or hold a work while you measure the wall.
            </p>
            <div className="mt-7">
              <Link to="/contact" className="inline-flex h-12 items-center border border-white/30 px-6 text-[11px] tracking-[0.16em] uppercase text-white transition-colors hover:border-gold hover:bg-gold hover:text-ink">
                Ask the studio
              </Link>
            </div>
          </div>
          <ol className="flex flex-col">
            {ABOUT.process.map((p) => (
              <li key={p.step} className="grid grid-cols-[2.5rem_1fr] gap-4 border-t border-white/10 py-6 last:border-b md:grid-cols-[3.5rem_1fr] md:gap-6">
                <span className="text-[10px] tracking-[0.2em] text-gold tabular">{p.step}</span>
                <div>
                  <h3 className="font-display text-[24px] leading-none">{p.title}</h3>
                  <p className="mt-2 max-w-lg text-[13px] leading-relaxed text-white/55">{p.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="container-page py-16 md:py-20">
        <div className="grid gap-8 border border-line bg-canvas-2/50 px-6 py-10 md:grid-cols-[1fr_auto] md:items-center md:px-12">
          <div>
            <p className="eyebrow mb-3 text-gold-ink">Visit us</p>
            <h2 className="font-display text-[clamp(1.9rem,1.4rem+1.4vw,2.8rem)] leading-tight">The studio is open by appointment.</h2>
            <p className="mt-3 max-w-xl text-[14px] leading-relaxed text-muted">
              See works in person, discuss framing and take a coffee while you decide. We are in SoHo, two blocks from the subway.
            </p>
          </div>
          <ButtonLink to="/contact" variant="outline" size="lg">
            Book a visit
          </ButtonLink>
        </div>
      </section>
    </>
  )
}
