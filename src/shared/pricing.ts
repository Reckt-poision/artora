import { ARTWORKS, FRAMES, SHIPPING, type Artwork, type Edition } from '../data'

// Cart pricing shared by the pages and the Worker, so the Worker can reprice
// an order from the catalogue instead of trusting the browser.

export type CartLine = {
  key: string
  kind: 'artwork'
  slug: string
  qty: number
  edition: Edition
  frame: string
}

/** A cart line before it has a key and quantity. */
export type LineInput = Omit<CartLine, 'key' | 'qty'>

export const MAX_EDITION_QTY = 9

export function lineKey(line: LineInput) {
  return `art:${line.slug}:${line.edition}:${line.frame}`
}

export type PricedLine = {
  line: CartLine
  artwork: Artwork
  name: string
  artist: string
  image: string
  detail: string
  unit: number
  total: number
  maxQty: number
}

/** Prices one line from the catalogue; null when it is no longer available. */
export function priceLine(line: CartLine, catalogue: Artwork[] = ARTWORKS): PricedLine | null {
  const artwork = catalogue.find((a) => a.slug === line.slug)
  if (!artwork) return null
  const frame = FRAMES.find((f) => f.id === line.frame)
  if (!frame) return null

  if (line.edition === 'Original') {
    if (artwork.availability === 'Sold out') return null
    const unit = artwork.price + frame.price
    return {
      line,
      artwork,
      name: artwork.title,
      artist: artwork.artist,
      image: artwork.image,
      detail: `Original, ${artwork.dimensions}${frame.id === 'none' ? '' : ` · ${frame.name}`}`,
      unit,
      total: unit * line.qty,
      maxQty: 1,
    }
  }

  if (artwork.printStock <= 0 || artwork.printPrice <= 0) return null
  const unit = artwork.printPrice + frame.price
  return {
    line,
    artwork,
    name: `${artwork.title} — Archival Print`,
    artist: artwork.artist,
    image: artwork.image,
    detail: `Edition of ${artwork.editionSize}${frame.id === 'none' ? '' : ` · ${frame.name}`}`,
    unit,
    total: unit * line.qty,
    maxQty: Math.min(MAX_EDITION_QTY, artwork.printStock),
  }
}

export type Totals = {
  lines: PricedLine[]
  subtotal: number
  shipping: number
  tax: number
  total: number
  itemCount: number
  freeOver: number
  remainingForFree: number
}

const round = (n: number) => Math.round(n * 100) / 100

export function totals(lines: CartLine[], catalogue: Artwork[] = ARTWORKS): Totals {
  const priced = lines.map((l) => priceLine(l, catalogue)).filter((l): l is PricedLine => !!l)
  const subtotal = round(priced.reduce((s, p) => s + p.total, 0))
  const itemCount = priced.reduce((s, p) => s + p.line.qty, 0)
  const shipping = subtotal === 0 || subtotal >= SHIPPING.freeOver ? 0 : SHIPPING.flat
  const tax = round(subtotal * SHIPPING.taxRate)
  const total = round(subtotal + shipping + tax)
  return {
    lines: priced,
    subtotal,
    shipping,
    tax,
    total,
    itemCount,
    freeOver: SHIPPING.freeOver,
    remainingForFree: Math.max(0, round(SHIPPING.freeOver - subtotal)),
  }
}
