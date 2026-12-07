import { CheckCircle2, Mail, Truck } from 'lucide-react'
import { Link, useParams } from 'react-router'

import { moneyExact, longDate } from '../lib/format'
import { useStore } from '../lib/store'
import { useDocumentTitle } from '../lib/useDocumentTitle'
import { ButtonLink } from '../components/Button'
import { Badge, EmptyState } from '../components/Primitives'

export function OrderConfirmation() {
  const { id = '' } = useParams()
  const { orders } = useStore()
  const order = orders.find((o) => o.id.toLowerCase() === id.toLowerCase())
  useDocumentTitle(order ? `Order ${order.id} — Artora` : 'Order — Artora')

  if (!order) {
    return (
      <div className="container-page py-16 md:py-24">
        <EmptyState
          title="We could not find that order"
          body="We could not find that order in your account. Sign in with the account used at checkout, or contact the studio and we will locate your order."
          action={<ButtonLink to="/shop">Continue shopping</ButtonLink>}
        />
      </div>
    )
  }

  return (
    <div className="container-page py-12 md:py-20">
      <div className="mx-auto max-w-3xl">
        <div className="flex flex-col items-center text-center">
          <span className="flex size-16 items-center justify-center rounded-full border border-gold/50 text-gold-ink">
            <CheckCircle2 className="size-8" strokeWidth={1} />
          </span>
          <p className="eyebrow mt-6 text-gold-ink">Order confirmed</p>
          <h1 className="mt-3 font-display text-[clamp(2.5rem,1.8rem+2.6vw,4rem)] leading-none">Thank you, {order.customer.name.split(' ')[0]}.</h1>
          <p className="mt-4 max-w-md text-[14px] leading-relaxed text-muted">
            Your acquisition is reserved. A specialist will email <span className="text-ink">{order.customer.email}</span> within one working day to confirm framing and delivery.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <span className="border border-line px-4 py-2 text-[11px] tracking-[0.14em] uppercase">
              Order <span className="text-gold-ink tabular">{order.id}</span>
            </span>
            <Badge tone="success">{order.status}</Badge>
          </div>
        </div>

        <div className="mt-12 border border-line bg-surface">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-5 py-4 sm:px-7">
            <h2 className="font-display text-[22px]">Your works</h2>
            <p className="text-[11px] tracking-[0.1em] uppercase text-muted">{longDate(order.createdAt)}</p>
          </div>
          <ul className="divide-y divide-line px-5 sm:px-7">
            {order.lines.map((l) => (
              <li key={l.slug + l.edition + l.frame} className="flex gap-4 py-5">
                <Link to={`/shop/${l.slug}`} className="block w-16 shrink-0 overflow-hidden bg-canvas-2 sm:w-20">
                  <img src={l.image} alt={l.title} className="aspect-[4/5] w-full object-cover" />
                </Link>
                <div className="min-w-0 flex-1">
                  <p className="font-display text-[19px] leading-tight">{l.title}</p>
                  <p className="mt-0.5 text-[11px] tracking-wide text-muted">
                    {l.edition} · {l.frame === 'none' ? 'Unframed' : `${l.frame} frame`} · Qty {l.qty}
                  </p>
                </div>
                <p className="text-[13px] tabular">{moneyExact(l.total)}</p>
              </li>
            ))}
          </ul>
          <dl className="flex flex-col gap-2 border-t border-line px-5 py-5 text-[13px] sm:px-7">
            <div className="flex justify-between">
              <dt className="text-muted">Subtotal</dt>
              <dd className="tabular">{moneyExact(order.totals.subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted">Delivery</dt>
              <dd className="tabular">{order.totals.shipping ? moneyExact(order.totals.shipping) : 'Complimentary'}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted">Tax</dt>
              <dd className="tabular">{moneyExact(order.totals.tax)}</dd>
            </div>
            <div className="mt-1 flex items-baseline justify-between border-t border-line pt-3">
              <dt className="font-display text-[21px]">Total</dt>
              <dd className="text-[18px] tabular">{moneyExact(order.totals.total)}</dd>
            </div>
          </dl>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="border border-line p-5">
            <p className="eyebrow mb-2 text-muted">Delivering to</p>
            <p className="text-[14px] leading-relaxed">
              {order.customer.name}
              <br />
              {order.customer.address}
              <br />
              {order.customer.city}, {order.customer.state} {order.customer.postcode}
              <br />
              {order.customer.country}
            </p>
          </div>
          <div className="border border-line p-5">
            <p className="eyebrow mb-2 text-muted">Delivery & payment</p>
            <p className="flex items-start gap-2 text-[13px] text-muted">
              <Truck className="mt-0.5 size-4 shrink-0 text-gold-ink" strokeWidth={1.3} />
              {order.shippingMethod}
            </p>
            <p className="mt-2 flex items-start gap-2 text-[13px] text-muted">
              <Mail className="mt-0.5 size-4 shrink-0 text-gold-ink" strokeWidth={1.3} />
              {order.payment}
            </p>
            <p className="mt-3 text-[11px] text-faint">Demo order — no payment has been taken.</p>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <ButtonLink to="/shop">Continue shopping</ButtonLink>
          <ButtonLink to="/account" variant="outline">
            View order history
          </ButtonLink>
        </div>
      </div>
    </div>
  )
}
