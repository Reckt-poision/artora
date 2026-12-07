import { Clock, Mail, MapPin, Phone } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router'

import { FAQS } from '../data'
import { postJson } from '../lib/api'
import { useStore } from '../lib/store'
import { useDocumentTitle } from '../lib/useDocumentTitle'
import { Button } from '../components/Button'
import { Field, FormMessage, Input, Textarea } from '../components/Field'
import { Accordion, PageHeader } from '../components/Primitives'
import { validateContact, type FieldErrors } from '../shared/validation'

export function Contact() {
  useDocumentTitle('Contact the studio — Artora')
  const { settings } = useStore()
  const [params] = useSearchParams()
  const [values, setValues] = useState({
    name: '',
    email: '',
    subject: params.get('subject') ?? '',
    message: '',
  })
  const [errors, setErrors] = useState<FieldErrors>({})
  const [formError, setFormError] = useState<string>()
  const [reference, setReference] = useState<string>()
  const [busy, setBusy] = useState(false)

  function set(key: keyof typeof values) {
    return (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setValues((v) => ({ ...v, [key]: e.target.value }))
  }

  async function submit(e: FormEvent) {
    e.preventDefault()
    const found = validateContact(values)
    setErrors(found)
    if (Object.keys(found).length) return setFormError('Please check the highlighted fields.')
    setFormError(undefined)
    setBusy(true)
    const res = await postJson<{ reference: string }>('/api/contact', values)
    setBusy(false)
    if (!res.ok) {
      setErrors(res.fieldErrors ?? {})
      return setFormError(res.error)
    }
    setReference(res.data.reference)
  }

  return (
    <>
      <PageHeader
        eyebrow="Contact"
        title="Talk to a"
        accent="real person."
        body="Questions about a work, framing, delivery or a commission? The studio replies within one working day, Tuesday to Saturday."
      />

      <div className="container-page grid gap-12 py-12 md:py-16 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16">
        <div>
          {reference ? (
            <div className="border border-line bg-surface p-8 md:p-10">
              <p className="eyebrow text-gold-ink">Message received</p>
              <h2 className="mt-4 font-display text-[34px] leading-tight">Thank you, {values.name.split(' ')[0]}.</h2>
              <p className="mt-3 max-w-md text-[14px] leading-relaxed text-muted">
                Your message is with the studio. We will reply to <span className="text-ink">{values.email}</span> within one working day.
              </p>
              <p className="mt-5 inline-flex items-center gap-2 border border-line px-4 py-2 text-[11px] tracking-[0.14em] uppercase">
                Reference <span className="text-gold-ink tabular">{reference}</span>
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link to="/shop" className="inline-flex h-12 items-center border border-ink px-6 text-[11px] tracking-[0.16em] uppercase hover:bg-ink hover:text-white">
                  Continue browsing
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setReference(undefined)
                    setValues({ name: '', email: '', subject: '', message: '' })
                  }}
                  className="inline-flex h-12 items-center px-4 text-[11px] tracking-[0.16em] uppercase text-muted hover:text-ink"
                >
                  Send another message
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={submit} noValidate className="border border-line bg-surface p-6 md:p-9">
              <h2 className="font-display text-[30px] leading-none">Send us a note</h2>
              <p className="mt-2 text-[13px] text-muted">We read every message ourselves.</p>
              <div className="mt-7 grid gap-5 sm:grid-cols-2">
                <Field label="Your name" error={errors.name}>
                  {(p) => <Input {...p} autoComplete="name" value={values.name} onChange={set('name')} placeholder="Camille Laurent" />}
                </Field>
                <Field label="Email address" error={errors.email}>
                  {(p) => <Input {...p} type="email" autoComplete="email" value={values.email} onChange={set('email')} placeholder="you@example.com" />}
                </Field>
              </div>
              <div className="mt-5">
                <Field label="Subject" error={errors.subject}>
                  {(p) => <Input {...p} value={values.subject} onChange={set('subject')} placeholder="Artwork enquiry, commission, framing…" />}
                </Field>
              </div>
              <div className="mt-5">
                <Field label="Message" error={errors.message} hint="Include the artwork title or dimensions if you have them in mind.">
                  {(p) => <Textarea {...p} rows={6} value={values.message} onChange={set('message')} placeholder="How can we help?" />}
                </Field>
              </div>
              {formError && (
                <div className="mt-5">
                  <FormMessage tone="error">{formError}</FormMessage>
                </div>
              )}
              <div className="mt-7 flex flex-wrap items-center gap-4">
                <Button type="submit" size="lg" loading={busy}>
                  Send message
                </Button>
                <p className="text-[11px] text-muted">Or write to <a href={`mailto:${settings.email}`} className="text-ink underline underline-offset-4">{settings.email}</a></p>
              </div>
            </form>
          )}
        </div>

        <aside className="flex flex-col gap-8">
          <div className="border border-line bg-canvas-2/50 p-6 md:p-8">
            <p className="eyebrow mb-5 text-gold-ink">Customer support</p>
            <ul className="flex flex-col gap-5 text-[13px]">
              <li className="flex gap-3.5">
                <Mail className="mt-0.5 size-4 shrink-0 text-gold-ink" strokeWidth={1.3} />
                <div>
                  <p className="text-[10px] tracking-[0.14em] uppercase text-faint">Email</p>
                  <a href={`mailto:${settings.email}`} className="mt-1 block text-ink hover:text-gold-ink">
                    {settings.email}
                  </a>
                </div>
              </li>
              <li className="flex gap-3.5">
                <Phone className="mt-0.5 size-4 shrink-0 text-gold-ink" strokeWidth={1.3} />
                <div>
                  <p className="text-[10px] tracking-[0.14em] uppercase text-faint">Telephone</p>
                  <a href={`tel:${settings.phone.replace(/[^\d+]/g, '')}`} className="mt-1 block text-ink hover:text-gold-ink">
                    {settings.phone}
                  </a>
                </div>
              </li>
              <li className="flex gap-3.5">
                <MapPin className="mt-0.5 size-4 shrink-0 text-gold-ink" strokeWidth={1.3} />
                <div>
                  <p className="text-[10px] tracking-[0.14em] uppercase text-faint">Studio</p>
                  <p className="mt-1 text-ink">{settings.address}</p>
                </div>
              </li>
              <li className="flex gap-3.5">
                <Clock className="mt-0.5 size-4 shrink-0 text-gold-ink" strokeWidth={1.3} />
                <div>
                  <p className="text-[10px] tracking-[0.14em] uppercase text-faint">Hours</p>
                  <p className="mt-1 text-ink">{settings.hours}</p>
                  <p className="mt-1 text-[11px] text-muted">Visits by appointment.</p>
                </div>
              </li>
            </ul>
          </div>
          <div className="border border-line p-6 md:p-8">
            <p className="eyebrow mb-3 text-gold-ink">Art advisory</p>
            <p className="text-[13px] leading-relaxed text-muted">
              Unsure about scale or colour? Send a photograph of the wall and we will return a room preview with two or three works placed to scale — free of charge.
            </p>
            <a href={`mailto:${settings.email}?subject=Room%20preview`} className="mt-4 inline-flex border-b border-ink/30 pb-1 text-[11px] tracking-[0.16em] uppercase hover:border-gold-ink hover:text-gold-ink">
              Request a room preview
            </a>
          </div>
        </aside>
      </div>

      <section id="faq" className="scroll-mt-28 border-t border-line">
        <div className="container-page py-14 md:py-20">
          <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
            <div>
              <p className="eyebrow mb-3 text-gold-ink">Frequently asked</p>
              <h2 className="font-display text-[clamp(2rem,1.5rem+1.6vw,3rem)] leading-tight">Everything you might be wondering.</h2>
              <p className="mt-4 max-w-sm text-[14px] leading-relaxed text-muted">
                Still unsure? Write to us — no question is too small when it is going on your wall.
              </p>
            </div>
            <Accordion items={FAQS} />
          </div>
        </div>
      </section>
    </>
  )
}
