import { SlidersHorizontal, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router'

import {
  AVAILABILITIES,
  COLOR_FAMILIES,
  ORIENTATIONS,
  SIZES,
  STYLES,
  type CollectionId,
  type ColorFamily,
} from '../data'
import { money } from '../lib/format'
import { useStore } from '../lib/store'
import { useDocumentTitle } from '../lib/useDocumentTitle'
import { Button } from '../components/Button'
import { Drawer } from '../components/Overlay'
import { Chip, EmptyState, PageHeader } from '../components/Primitives'
import { ArtworkCard } from '../components/ProductCards'

const SORTS = [
  { value: 'featured', label: 'Featured' },
  { value: 'newest', label: 'Newest' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
  { value: 'bestselling', label: 'Best-selling' },
]

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="border-t border-line py-5 first:border-t-0 first:pt-0">
      <h3 className="eyebrow mb-3.5 text-ink">{title}</h3>
      {children}
    </section>
  )
}

export function Shop() {
  useDocumentTitle('Shop paintings — Artora')
  const { artworks, artists, collections, catalogueLoading, catalogueError, resetCatalogue } = useStore()
  const [params, setParams] = useSearchParams()
  const [filtersOpen, setFiltersOpen] = useState(false)

  const q = params.get('q') ?? ''
  const selectedCollections = (params.get('collection') ?? '').split(',').filter(Boolean) as CollectionId[]
  const style = params.get('style') ?? ''
  const size = params.get('size') ?? ''
  const orientation = params.get('orientation') ?? ''
  const color = params.get('color') ?? ''
  const artist = params.get('artist') ?? ''
  const availability = params.get('availability') ?? ''
  const min = params.get('min') ?? ''
  const max = params.get('max') ?? ''
  const sort = params.get('sort') ?? 'featured'
  const showParam = params.get('show')
  const show = showParam === 'exclusive' || showParam === 'limited' ? showParam : ''

  function update(key: string, value: string) {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }

  function toggleCollection(id: CollectionId) {
    const has = selectedCollections.includes(id)
    const next = has ? selectedCollections.filter((c) => c !== id) : [...selectedCollections, id]
    update('collection', next.join(','))
  }

  function reset() {
    setParams(new URLSearchParams(), { replace: true })
  }

  const activeCount =
    selectedCollections.length + [style, size, orientation, color, artist, availability, min, max].filter(Boolean).length + (show ? 1 : 0) + (q ? 1 : 0)

  const results = useMemo(() => {
    const needle = q.trim().toLowerCase()
    const minN = min ? Number(min) : 0
    const maxN = max ? Number(max) : Infinity
    const list = artworks.filter((a) => {
      const maker = artists.find((x) => x.slug === a.artist)
      const haystack = [a.title, a.style, a.medium, a.materials, a.description, maker?.name ?? '', ...a.collections.map((c) => collections.find((x) => x.id === c)?.name ?? '')]
        .join(' ')
        .toLowerCase()
      if (needle && !haystack.includes(needle)) return false
      if (selectedCollections.length && !selectedCollections.some((c) => a.collections.includes(c))) return false
      if (show === 'limited' && !a.limited) return false
      if (show === 'exclusive' && !a.exclusive) return false
      if (a.price < minN || a.price > maxN) return false
      if (style && a.style !== style) return false
      if (size && a.size !== size) return false
      if (orientation && a.orientation !== orientation) return false
      if (color && !a.colors.includes(color as ColorFamily)) return false
      if (artist && a.artist !== artist) return false
      if (availability && a.availability !== availability) return false
      return true
    })
    const byNewest = (x: (typeof list)[number], y: (typeof list)[number]) => y.year - x.year
    switch (sort) {
      case 'newest':
        return [...list].sort(byNewest)
      case 'price-asc':
        return [...list].sort((x, y) => x.price - y.price)
      case 'price-desc':
        return [...list].sort((x, y) => y.price - x.price)
      case 'bestselling':
        return [...list].sort((x, y) => Number(!!y.bestseller) - Number(!!x.bestseller) || y.reviewCount - x.reviewCount)
      default:
        return [...list].sort((x, y) => Number(!!y.featured) - Number(!!x.featured) || byNewest(x, y))
    }
  }, [artworks, artists, collections, q, selectedCollections, show, min, max, style, size, orientation, color, artist, availability, sort])

  const fromPrice = results.reduce((min, r) => {
    const original = r.availability !== 'Sold out' ? r.price : Infinity
    const print = r.printStock > 0 && r.printPrice > 0 ? r.printPrice : Infinity
    return Math.min(min, original, print)
  }, Infinity)

  const panel = (
    <div className="text-[13px]">
      <Section title="Search">
        <input
          type="search"
          value={q}
          onChange={(e) => update('q', e.target.value)}
          placeholder="Title, artist or style"
          aria-label="Search paintings"
          className="h-10 w-full border border-line-strong bg-surface px-3 text-[13px] outline-none transition-colors focus:border-ink"
        />
      </Section>
      <Section title="Collection">
        <ul className="flex flex-col">
          {collections.map((c) => {
            const count = artworks.filter((a) => a.collections.includes(c.id)).length
            const checked = selectedCollections.includes(c.id)
            return (
              <li key={c.id}>
                <label className="flex min-h-9 cursor-pointer items-center justify-between gap-3 py-1 text-[13px]">
                  <span className="flex items-center gap-2.5">
                    <input type="checkbox" checked={checked} onChange={() => toggleCollection(c.id)} className="size-3.5 accent-[var(--color-ink)]" />
                    <span className={checked ? 'text-ink' : 'text-muted'}>{c.name}</span>
                  </span>
                  <span className="text-[11px] text-faint tabular">{count}</span>
                </label>
              </li>
            )
          })}
        </ul>
      </Section>
      <Section title="Price">
        <div className="flex items-center gap-2">
          <label className="flex-1">
            <span className="sr-only">Minimum price</span>
            <input
              type="number"
              min={0}
              value={min}
              onChange={(e) => update('min', e.target.value)}
              placeholder="Min"
              className="h-10 w-full border border-line-strong bg-surface px-3 text-[13px] outline-none focus:border-ink"
            />
          </label>
          <span className="text-faint">—</span>
          <label className="flex-1">
            <span className="sr-only">Maximum price</span>
            <input
              type="number"
              min={0}
              value={max}
              onChange={(e) => update('max', e.target.value)}
              placeholder="Max"
              className="h-10 w-full border border-line-strong bg-surface px-3 text-[13px] outline-none focus:border-ink"
            />
          </label>
        </div>
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {[
            { label: 'Under $2k', min: '', max: '2000' },
            { label: '$2k–$4k', min: '2000', max: '4000' },
            { label: '$4k+', min: '4000', max: '' },
          ].map((r) => (
            <Chip
              key={r.label}
              selected={min === r.min && max === r.max}
              className="h-8 px-2.5 text-[11px]"
              onClick={() => {
                const next = new URLSearchParams(params)
                if (r.min) next.set('min', r.min)
                else next.delete('min')
                if (r.max) next.set('max', r.max)
                else next.delete('max')
                setParams(next, { replace: true })
              }}
            >
              {r.label}
            </Chip>
          ))}
        </div>
      </Section>
      <Section title="Painting style">
        <select value={style} onChange={(e) => update('style', e.target.value)} className="h-10 w-full border border-line-strong bg-surface px-3 text-[13px] outline-none focus:border-ink">
          <option value="">All styles</option>
          {STYLES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </Section>
      <Section title="Size">
        <div className="flex flex-wrap gap-1.5">
          {SIZES.map((s) => (
            <Chip key={s} selected={size === s} className="h-8 px-3 text-[11px]" onClick={() => update('size', size === s ? '' : s)}>
              {s}
            </Chip>
          ))}
        </div>
      </Section>
      <Section title="Orientation">
        <div className="flex flex-wrap gap-1.5">
          {ORIENTATIONS.map((o) => (
            <Chip key={o} selected={orientation === o} className="h-8 px-3 text-[11px]" onClick={() => update('orientation', orientation === o ? '' : o)}>
              {o}
            </Chip>
          ))}
        </div>
      </Section>
      <Section title="Colour">
        <div className="flex flex-wrap gap-1.5">
          {COLOR_FAMILIES.map((c) => (
            <Chip key={c} selected={color === c} className="h-8 px-3 text-[11px]" onClick={() => update('color', color === c ? '' : c)}>
              {c}
            </Chip>
          ))}
        </div>
      </Section>
      <Section title="Artist">
        <select value={artist} onChange={(e) => update('artist', e.target.value)} className="h-10 w-full border border-line-strong bg-surface px-3 text-[13px] outline-none focus:border-ink">
          <option value="">All artists</option>
          {artists.map((a) => (
            <option key={a.slug} value={a.slug}>
              {a.name}
            </option>
          ))}
        </select>
      </Section>
      <Section title="Availability">
        <div className="flex flex-wrap gap-1.5">
          {AVAILABILITIES.map((a) => (
            <Chip key={a} selected={availability === a} className="h-8 px-3 text-[11px]" onClick={() => update('availability', availability === a ? '' : a)}>
              {a}
            </Chip>
          ))}
        </div>
      </Section>
      <Section title="Editions">
        <div className="flex flex-wrap gap-1.5">
          <Chip selected={show === 'limited'} className="h-8 px-3 text-[11px]" onClick={() => update('show', show === 'limited' ? '' : 'limited')}>
            Limited editions
          </Chip>
          <Chip selected={show === 'exclusive'} className="h-8 px-3 text-[11px]" onClick={() => update('show', show === 'exclusive' ? '' : 'exclusive')}>
            Exclusive to Artora
          </Chip>
        </div>
      </Section>
      {activeCount > 0 && (
        <button type="button" onClick={reset} className="mt-5 inline-flex items-center gap-1.5 text-[11px] tracking-[0.14em] uppercase text-muted underline-offset-4 hover:text-ink hover:underline">
          <X className="size-3.5" /> Clear all filters
        </button>
      )}
    </div>
  )

  return (
    <>
      <PageHeader
        eyebrow="The gallery"
        title="Original paintings"
        accent="for your walls."
        body="A small, considered collection of originals and archival prints. Every work ships with a signed certificate and insured delivery."
      >
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            className="lg:hidden"
            icon={<SlidersHorizontal className="size-3.5" />}
            onClick={() => setFiltersOpen(true)}
          >
            Filters{activeCount ? ` (${activeCount})` : ''}
          </Button>
          <label className="flex items-center gap-2 text-[11px] tracking-[0.12em] uppercase text-muted">
            Sort
            <select
              value={sort}
              onChange={(e) => update('sort', e.target.value)}
              className="h-10 border border-line-strong bg-surface px-3 text-[12px] tracking-normal text-ink outline-none focus:border-ink"
            >
              {SORTS.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </PageHeader>

      <div className="container-page grid gap-10 py-10 lg:grid-cols-[248px_1fr] lg:gap-12">
        <aside className="hidden lg:block">
          <div className="sticky top-28 max-h-[calc(100svh-8rem)] overflow-y-auto pr-2">{panel}</div>
        </aside>

        <div className="min-w-0">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
            <p className="text-[11px] tracking-[0.14em] uppercase text-muted">
              {results.length} {results.length === 1 ? 'work' : 'works'}
              {q && <span className="text-ink"> for “{q}”</span>}
            </p>
            {(selectedCollections.length > 0 || show) && (
              <div className="flex flex-wrap gap-1.5">
                {selectedCollections.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => toggleCollection(c)}
                    className="inline-flex items-center gap-1.5 border border-line-strong px-2.5 py-1 text-[10px] tracking-[0.1em] uppercase text-muted hover:border-ink hover:text-ink"
                  >
                    {collections.find((x) => x.id === c)?.name}
                    <X className="size-3" />
                  </button>
                ))}
                {show && (
                  <button type="button" onClick={() => update('show', '')} className="inline-flex items-center gap-1.5 border border-line-strong px-2.5 py-1 text-[10px] tracking-[0.1em] uppercase text-muted hover:border-ink hover:text-ink">
                    {show === 'limited' ? 'Limited' : 'Exclusive'} <X className="size-3" />
                  </button>
                )}
              </div>
            )}
          </div>

          {catalogueLoading ? (
            <div role="status" aria-live="polite" className="border border-line bg-surface px-6 py-16 text-center">
              <p className="text-[11px] tracking-[0.16em] uppercase text-muted">Loading the collection…</p>
            </div>
          ) : results.length ? (
            <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-6">
              {results.map((a, i) => (
                <ArtworkCard key={a.slug} artwork={a} priority={i < 3} />
              ))}
            </div>
          ) : catalogueError ? (
            <EmptyState
              title="We could not reach the gallery"
              body={catalogueError}
              action={<Button onClick={resetCatalogue}>Try again</Button>}
            />
          ) : (
            <EmptyState
              title="No works match those filters"
              body="Try removing a filter, widening the price range, or searching for a different artist or collection."
              action={<Button onClick={reset}>Clear all filters</Button>}
            />
          )}

          {results.length > 0 && (
            <p className="mt-14 border-t border-line pt-6 text-center text-[11px] tracking-[0.14em] uppercase text-muted">
              Prices from {money(Number.isFinite(fromPrice) ? fromPrice : 0)} · Prints available on most works
            </p>
          )}
        </div>
      </div>

      <Drawer open={filtersOpen} onClose={() => setFiltersOpen(false)} title="Filters" description={`${results.length} works`}>
        {panel}
        <div className="mt-6 border-t border-line pt-5">
          <Button className="w-full" onClick={() => setFiltersOpen(false)}>
            Show {results.length} {results.length === 1 ? 'work' : 'works'}
          </Button>
        </div>
      </Drawer>
    </>
  )
}
