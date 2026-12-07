import { Lock, ShieldCheck, Truck } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'

import { COUNTRIES } from '../shared/validation'
import { PAYMENT_METHODS, validateCheckout, type FieldErrors } from '../shared/validation'
import { moneyExact } from '../lib/format'
import { useStore, type Order } from '../lib/store'
import { useDocumentTitle } from '../lib/useDocumentTitle'
import { ArtworkImage } from '../components/art/Media'
import { Button } from '../components/Button'
import { Field, FormMessage, Input, Select, Textarea } from '../components/Field'
import { EmptyState, PageHeader, Segmented } from '../components/Primitives'

const EXPRESS_FEE = 90

type Method = (typeof PAYMENT_METHODS)[number]['value']

export function Checkout() {
  useDocumentTitle('Checkout — Artora')
  const { summary, addOrder, clear, user, placeOrder } = useStore()
  const navigate = useNavigate()
  const [shippingMethod, setShippingMethod] = useState<'standard' | 'express'>('standard')
  const [values, setValues] = useState({
    name: user?.name ?? '',
    email: user?.email ?? '',
    phone: '',
    address: '',
    city: '',
    state: '',
    postcode: '',
    country: 'United States',
    notes: '',
  })
  const [method, setMethod] = useState<Method>('card')
  const [card, setCard] = useState({ number: '', expiry: '', cvc: '', holder: '' })
  const [errors, setErrors] = useState<FieldErrors>({})
  const [formError, setFormError] = useState<string>()
  const [busy, setBusy] = useState(false)

  const fee = shippingMethod === 'express' ? EXPRESS_FEE : 0
  const shipping = summary.shipping + fee
  const total = summary.total + fee

  function set(key: keyof typeof values) {
    return (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setValues((v) => ({ ...v, [key]: e.target.value }))
  }
  function setCardField(key: keyof typeof card) {
    return (e: React.ChangeEvent<HTMLInputElement>) => setCard((v) => ({ ...v, [key]: e.target.value }))
  }

  async function submit(e: FormEvent) {
    e.preventDefault()
    const payment = { method, ...card }
    const found = validateCheckout({ ...values, payment })
    setErrors(found)
    if (Object.keys(found).length) {
      setFormError('Please check the highlighted fields before placing your order.')
      return
    }
    setFormError(undefined)
    setBusy(true)
    const paymentLabel = method === 'card' ? `Card ending ${card.number.replace(/\D/g, '').slice(-4)}` : PAYMENT_METHODS.find((m) => m.value === method)?.label ?? method
    // Only the intent is sent: Supabase reprices every line from the products
    // table and owns the totals, payment status and order ownership.
    const res = await placeOrder({
      items: summary.lines.map((l) => ({ slug: l.line.slug, edition: l.line.edition, frame: l.line.frame, quantity: l.line.qty })),
      customer: values,
      paymentMethod: method,
      paymentLabel,
      shippingMethod,
      notes: values.notes,
    })
    setBusy(false)
    if (!res.ok) return setFormError(res.error)
    const order: Order = {
      id: res.data.id,
      createdAt: new Date().toISOString(),
      lines: summary.lines.map((l) => ({
        slug: l.line.slug,
        title: l.artwork.title,
        artist: l.artwork.artist,
        image: l.artwork.image,
        edition: l.line.edition,
        frame: l.line.frame,
        qty: l.line.qty,
        unit: l.unit,
        total: l.total,
      })),
      totals: res.data.totals,
      customer: values,
      shippingMethod: shippingMethod === 'express' ? 'Express art courier' : 'Insured standard delivery',
      payment: paymentLabel,
      status: 'Confirmed',
    }
    addOrder(order)
    navigate(`/orders/${order.id}`)
    clear()
  }

  if (!summary.lines.length) {
    return (
      <div className="container-page py-16 md:py-24">
        <EmptyState
          title="There is nothing to check out"
          body="Add a painting or print to your cart first, then return here to complete the acquisition."
          action={
            <Link to="/shop" className="inline-flex h-12 items-center border border-ink px-6 text-[11px] tracking-[0.16em] uppercase hover:bg-ink hover:text-white">
              Browse paintings
            </Link>
          }
        />
      </div>
    )
  }

  return (
    <>
      <PageHeader
        eyebrow="Secure demo checkout"
        title="Complete your"
        accent="acquisition."
        body="No payment is taken in this demo. Every order is confirmed by an art specialist, who will arrange framing and delivery with you by email."
      />

      <form onSubmit={submit} noValidate className="container-page grid gap-10 py-10 md:py-14 lg:grid-cols-[1.2fr_0.8fr] lg:gap-16">
        <div className="flex flex-col gap-10">
          <section aria-labelledby="contact-heading">
            <div className="mb-5 flex items-baseline gap-3 border-b border-line pb-3">
              <span className="text-[10px] tracking-[0.2em] text-gold-ink tabular">01</span>
              <h2 id="contact-heading" className="font-display text-[24px] leading-none">Contact details</h2>
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Full name" error={errors.name}>
                {(p) => <Input {...p} autoComplete="name" value={values.name} onChange={set('name')} placeholder="Camille Laurent" />}
              </Field>
              <Field label="Email address" error={errors.email}>
                {(p) => <Input {...p} type="email" autoComplete="email" value={values.email} onChange={set('email')} placeholder="you@example.com" />}
              </Field>
              <Field label="Phone number" error={errors.phone} className="sm:col-span-2">
                {(p) => <Input {...p} type="tel" autoComplete="tel" value={values.phone} onChange={set('phone')} placeholder="+1 212 555 0184" />}
              </Field>
            </div>
          </section>

          <section aria-labelledby="address-heading">
            <div className="mb-5 flex items-baseline gap-3 border-b border-line pb-3">
              <span className="text-[10px] tracking-[0.2em] text-gold-ink tabular">02</span>
              <h2 id="address-heading" className="font-display text-[24px] leading-none">Delivery address</h2>
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Street address" error={errors.address} className="sm:col-span-2">
                {(p) => <Input {...p} autoComplete="street-address" value={values.address} onChange={set('address')} placeholder="24 Mercer Street, Apt 4" />}
              </Field>
              <Field label="City" error={errors.city}>
                {(p) => <Input {...p} autoComplete="address-level2" value={values.city} onChange={set('city')} placeholder="New York" />}
              </Field>
              <Field label="State / region" error={errors.state}>
                {(p) => <Input {...p} autoComplete="address-level1" value={values.state} onChange={set('state')} placeholder="NY" />}
              </Field>
              <Field label="Postal code" error={errors.postcode}>
                {(p) => <Input {...p} autoComplete="postal-code" value={values.postcode} onChange={set('postcode')} placeholder="10012" />}
              </Field>
              <Field label="Country" error={errors.country}>
                {(p) => (
                  <Select {...p} autoComplete="country-name" value={values.country} onChange={set('country')}>
                    {COUNTRIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </Select>
                )}
              </Field>
              <Field label="Delivery notes" optional error={errors.notes} className="sm:col-span-2" hint="Building access, preferred delivery window, or framing instructions.">
                {(p) => <Textarea {...p} rows={3} value={values.notes} onChange={set('notes')} placeholder="Leave with the concierge if I am out." />}
              </Field>
            </div>
          </section>

          <section aria-labelledby="shipping-heading">
            <div className="mb-5 flex items-baseline gap-3 border-b border-line pb-3">
              <span className="text-[10px] tracking-[0.2em] text-gold-ink tabular">03</span>
              <h2 id="shipping-heading" className="font-display text-[24px] leading-none">Delivery method</h2>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {[
                { id: 'standard', title: 'Insured standard', body: '3–7 working days, archival packing and full insurance.', price: summary.shipping ? moneyExact(summary.shipping) : 'Complimentary' },
                { id: 'express', title: 'Express art courier', body: '1–3 working days, dedicated courier and white-glove handling.', price: `+ ${moneyExact(EXPRESS_FEE)}` },
              ].map((s) => (
                <label
                  key={s.id}
                  className={`flex cursor-pointer flex-col border p-4 transition-colors ${shippingMethod === s.id ? 'border-ink bg-surface' : 'border-line-strong hover:border-ink/50'}`}
                >
                  <span className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-2 text-[13px] font-medium">
                      <input type="radio" name="shipping" value={s.id} checked={shippingMethod === s.id} onChange={() => setShippingMethod(s.id as 'standard' | 'express')} className="size-3.5 accent-[var(--color-ink)]" />
                      {s.title}
                    </span>
                    <span className="text-[12px] tracking-wide tabular">{s.price}</span>
                  </span>
                  <span className="mt-2 pl-6 text-[11px] leading-relaxed text-muted">{s.body}</span>
                </label>
              ))}
            </div>
          </section>

          <section aria-labelledby="payment-heading">
            <div className="mb-5 flex items-baseline gap-3 border-b border-line pb-3">
              <span className="text-[10px] tracking-[0.2em] text-gold-ink tabular">04</span>
              <h2 id="payment-heading" className="font-display text-[24px] leading-none">Payment</h2>
            </div>
            <Segmented<Method>
              label="Payment method"
              value={method}
              onChange={setMethod}
              options={PAYMENT_METHODS.map((m) => ({ value: m.value, label: m.label, note: m.note }))}
              className="sm:grid sm:grid-cols-3"
            />
            {method === 'card' && (
              <div className="mt-5 grid gap-5 border border-line bg-surface p-5 sm:grid-cols-2">
                <Field label="Card number" error={errors['card.number']} className="sm:col-span-2">
                  {(p) => <Input {...p} inputMode="numeric" autoComplete="cc-number" value={card.number} onChange={setCardField('number')} placeholder="4242 4242 4242 4242" />}
                </Field>
                <Field label="Name on card" error={errors['card.holder']}>
                  {(p) => <Input {...p} autoComplete="cc-name" value={card.holder} onChange={setCardField('holder')} placeholder="Camille Laurent" />}
                </Field>
                <div className="grid grid-cols-2 gap-4">
                  <Field label="Expiry" error={errors['card.expiry']}>
                    {(p) => <Input {...p} inputMode="numeric" autoComplete="cc-exp" value={card.expiry} onChange={setCardField('expiry')} placeholder="MM / YY" />}
                  </Field>
                  <Field label="CVC" error={errors['card.cvc']}>
                    {(p) => <Input {...p} inputMode="numeric" autoComplete="cc-csc" value={card.cvc} onChange={setCardField('cvc')} placeholder="123" />}
                  </Field>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 sm:col-span-2">
                  <p className="text-[11px] text-muted">Demo card only. No payment is processed and only the last four digits are stored.</p>
                  <button
                    type="button"
                    onClick={() => setCard({ number: '4242 4242 4242 4242', expiry: '12 / 30', cvc: '123', holder: values.name || 'Demo Collector' })}
                    className="text-[10px] tracking-[0.14em] uppercase text-gold-ink underline underline-offset-4 hover:text-ink"
                  >
                    Use demo card
                  </button>
                </div>
              </div>
            )}
            {method !== 'card' && (
              <p className="mt-4 border border-line bg-canvas-2/50 px-4 py-3 text-[12px] leading-relaxed text-muted">
                {method === 'transfer'
                  ? 'We email bank details and a proforma invoice, and reserve your work for 48 hours.'
                  : 'A gallery specialist will call to arrange payment, framing and a delivery window.'}
              </p>
            )}
          </section>
        </div>

        <aside>
          <div className="sticky top-28 border border-line bg-canvas-2/50 p-6">
            <h2 className="font-display text-[26px] leading-none">Order summary</h2>
            <ul className="mt-5 flex flex-col divide-y divide-line border-b border-line">
              {summary.lines.map((l) => (
                <li key={l.line.key} className="flex gap-3 py-3.5">
                  <div className="w-14 shrink-0 overflow-hidden bg-sand">
                    <ArtworkImage artwork={l.artwork} className="aspect-[4/5]" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-display text-[17px] leading-tight">{l.artwork.title}</p>
                    <p className="mt-0.5 text-[11px] text-muted">
                      {l.line.edition}
                      {l.line.frame !== 'none' && ` · ${l.line.frame}`} · Qty {l.line.qty}
                    </p>
                  </div>
                  <p className="text-[12px] tabular">{moneyExact(l.total)}</p>
                </li>
              ))}
            </ul>
            <dl className="mt-5 flex flex-col gap-2.5 text-[13px]">
              <div className="flex justify-between gap-3">
                <dt className="text-muted">Subtotal</dt>
                <dd className="tabular">{moneyExact(summary.subtotal)}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted">Delivery</dt>
                <dd className="tabular">{shipping ? moneyExact(shipping) : 'Complimentary'}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted">Estimated tax</dt>
                <dd className="tabular">{moneyExact(summary.tax)}</dd>
              </div>
              <div className="mt-2 flex items-baseline justify-between gap-3 border-t border-line pt-4">
                <dt className="font-display text-[22px]">Total</dt>
                <dd className="text-[19px] tabular">{moneyExact(total)}</dd>
              </div>
            </dl>

            {formError && (
              <div className="mt-5">
                <FormMessage tone="error">{formError}</FormMessage>
              </div>
            )}

            <Button type="submit" size="lg" loading={busy} className="mt-6 w-full" icon={<Lock className="size-3.5" />}>
              Place order
            </Button>
            <p className="mt-3 text-center text-[10px] leading-relaxed text-muted">
              By placing this demo order you agree to our{' '}
              <Link to="/contact" className="text-ink underline underline-offset-2">
                gallery terms
              </Link>
              . No card is charged.
            </p>
            <div className="mt-5 flex flex-col gap-2 border-t border-line pt-4 text-[11px] text-muted">
              <p className="flex items-center gap-2">
                <ShieldCheck className="size-3.5 text-gold-ink" strokeWidth={1.3} /> Certificate of authenticity included
              </p>
              <p className="flex items-center gap-2">
                <Truck className="size-3.5 text-gold-ink" strokeWidth={1.3} /> Insured, tracked art delivery
              </p>
            </div>
          </div>
        </aside>
      </form>
    </>
  )
}
