import { ShoppingBag, Trash2 } from 'lucide-react'
import { Link } from 'react-router'

import { SHIPPING } from '../data'
import { cx } from '../lib/cx'
import { money, moneyExact } from '../lib/format'
import { useStore } from '../lib/store'
import type { PricedLine, Totals } from '../shared/pricing'
import { ArtworkImage } from './art/Media'
import { ButtonLink, IconButton } from './Button'
import { Drawer } from './Overlay'
import { EmptyState, QuantityStepper } from './Primitives'

export function LineThumb({ line, className }: { line: PricedLine; className?: string }) {
  return <ArtworkImage artwork={line.artwork} className={className} />
}

export function CartLines({ compact = false }: { compact?: boolean }) {
  const { summary, setQty, remove, setCartOpen } = useStore()
  return (
    <ul className="flex flex-col divide-y divide-line">
      {summary.lines.map((p) => (
        <li key={p.line.key} className="flex gap-4 py-5 first:pt-0">
          <Link
            to={`/shop/${p.line.slug}`}
            onClick={() => setCartOpen(false)}
            className="block w-20 shrink-0 overflow-hidden bg-canvas-2 sm:w-24"
            aria-label={`View ${p.artwork.title}`}
          >
            <LineThumb line={p} className="aspect-[4/5]" />
          </Link>
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate font-display text-[19px] leading-tight">{p.artwork.title}</p>
                <p className="mt-0.5 text-[12px] tracking-wide text-muted">{p.detail}</p>
              </div>
              <p className="text-[14px] tabular">{money(p.total)}</p>
            </div>
            <div className="mt-auto flex items-center justify-between gap-2">
              <QuantityStepper
                label={`Quantity of ${p.artwork.title}`}
                value={p.line.qty}
                max={p.maxQty}
                onChange={(n) => setQty(p.line.key, n)}
                {...(compact ? {} : {})}
              />
              <IconButton aria-label={`Remove ${p.artwork.title}`} tone="bare" size="sm" onClick={() => remove(p.line.key)}>
                <Trash2 className="size-[16px]" strokeWidth={1.4} />
              </IconButton>
            </div>
          </div>
        </li>
      ))}
    </ul>
  )
}

export function SummaryRows({ summary, className }: { summary: Pick<Totals, 'subtotal' | 'shipping' | 'tax' | 'total' | 'remainingForFree'>; className?: string }) {
  return (
    <dl className={cx('flex flex-col gap-3 text-[14px]', className)}>
      <Row label="Subtotal" value={moneyExact(summary.subtotal)} />
      <Row label="Insured delivery" value={summary.shipping ? moneyExact(summary.shipping) : 'Complimentary'} />
      {summary.remainingForFree > 0 && summary.subtotal > 0 && (
        <p className="-mt-1 text-[12px] text-muted">Add {moneyExact(summary.remainingForFree)} for complimentary insured delivery.</p>
      )}
      <Row label={`Estimated tax (${Math.round(SHIPPING.taxRate * 100)}%)`} value={moneyExact(summary.tax)} />
      <div className="my-1 h-px bg-line" />
      <Row label="Total" value={moneyExact(summary.total)} strong />
      <p className="text-[11px] leading-relaxed text-faint">Certificate of authenticity and archival packaging included with every order.</p>
    </dl>
  )
}

function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className={cx('flex justify-between gap-4', strong && 'border-t border-line pt-4 text-[18px] font-normal')}>
      <dt className={strong ? 'font-display text-[21px]' : undefined}>{label}</dt>
      <dd className="tabular">{value}</dd>
    </div>
  )
}

export function CartDrawer() {
  const { cartOpen, setCartOpen, summary } = useStore()
  const empty = summary.lines.length === 0
  return (
    <Drawer
      open={cartOpen}
      onClose={() => setCartOpen(false)}
      title="Your collection"
      description={empty ? undefined : `${summary.itemCount} ${summary.itemCount === 1 ? 'work' : 'works'} selected`}
      footer={
        empty ? undefined : (
          <div className="flex flex-col gap-5">
            <SummaryRows summary={summary} />
            <div className="grid grid-cols-2 gap-2">
              <ButtonLink to="/cart" variant="outline" onClick={() => setCartOpen(false)}>
                View cart
              </ButtonLink>
              <ButtonLink to="/checkout" onClick={() => setCartOpen(false)}>
                Checkout
              </ButtonLink>
            </div>
          </div>
        )
      }
    >
      {empty ? (
        <EmptyState
          icon={ShoppingBag}
          title="Nothing collected yet"
          body="Add an original or a print and it will stay here, even after you close the page."
          className="border-0 bg-transparent"
          action={
            <ButtonLink to="/shop" onClick={() => setCartOpen(false)}>
              Browse paintings
            </ButtonLink>
          }
        />
      ) : (
        <CartLines compact />
      )}
    </Drawer>
  )
}
