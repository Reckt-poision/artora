import { ArrowLeft, ShoppingBag } from 'lucide-react'
import { Link } from 'react-router'

import { useStore } from '../lib/store'
import { useDocumentTitle } from '../lib/useDocumentTitle'
import { ButtonLink } from '../components/Button'
import { CartLines, SummaryRows } from '../components/Cart'
import { EmptyState, PageHeader } from '../components/Primitives'

export function CartPage() {
  useDocumentTitle('Your cart — Artora')
  const { summary, clear } = useStore()
  const empty = summary.lines.length === 0

  return (
    <>
      <PageHeader
        eyebrow="Your selection"
        title="Shopping cart"
        body={empty ? 'Your cart is waiting.' : `${summary.itemCount} ${summary.itemCount === 1 ? 'work' : 'works'} reserved in your cart for this session.`}
      />

      <div className="container-page py-10 md:py-14">
        {empty ? (
          <EmptyState
            icon={ShoppingBag}
            title="Your cart is empty"
            body="Discover an original painting or an archival print and it will appear here, ready for checkout."
            action={<ButtonLink to="/shop">Browse paintings</ButtonLink>}
          />
        ) : (
          <div className="grid gap-10 lg:grid-cols-[1.35fr_0.65fr] lg:gap-16">
            <div>
              <div className="border border-line bg-surface px-5 py-6 sm:px-7">
                <CartLines />
              </div>
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                <Link to="/shop" className="inline-flex items-center gap-2 text-[11px] tracking-[0.16em] uppercase text-muted hover:text-ink">
                  <ArrowLeft className="size-3.5" /> Continue shopping
                </Link>
                <button type="button" onClick={clear} className="text-[10px] tracking-[0.14em] uppercase text-faint underline-offset-4 hover:text-danger hover:underline">
                  Clear cart
                </button>
              </div>
            </div>

            <aside>
              <div className="sticky top-28 border border-line bg-canvas-2/50 p-6">
                <h2 className="font-display text-[26px] leading-none">Order summary</h2>
                <div className="mt-6">
                  <SummaryRows summary={summary} />
                </div>
                <ButtonLink to="/checkout" size="lg" className="mt-7 w-full">
                  Proceed to checkout
                </ButtonLink>
                <p className="mt-4 text-center text-[11px] leading-relaxed text-muted">
                  Secure demo checkout. No payment is taken. An art specialist confirms framing and delivery by email.
                </p>
              </div>
            </aside>
          </div>
        )}
      </div>
    </>
  )
}
