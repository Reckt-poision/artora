import { Heart, LogOut, Package, Settings } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router'

import { moneyExact, longDate } from '../lib/format'
import { useStore } from '../lib/store'
import { useDocumentTitle } from '../lib/useDocumentTitle'
import { ArtworkImage } from '../components/art/Media'
import { Button, ButtonLink } from '../components/Button'
import { Field, Input } from '../components/Field'
import { Badge, EmptyState, PageHeader } from '../components/Primitives'

export function Account() {
  useDocumentTitle('Your account — Artora')
  const { user, orders, wishlist, artworks, signOut, updateProfile } = useStore()
  const navigate = useNavigate()
  const [profileOpen, setProfileOpen] = useState(false)
  const [profileName, setProfileName] = useState(user?.name ?? '')
  const [profileError, setProfileError] = useState('')
  const [profileSaved, setProfileSaved] = useState(false)
  const [profileBusy, setProfileBusy] = useState(false)

  if (!user) {
    return (
      <div className="container-page py-12 md:py-16">
        <EmptyState
          title="Sign in to see your collection"
          body="Your order history and wishlist live with your account. Create an account in seconds — wishlist items on this device are kept."
          action={
            <div className="flex flex-wrap justify-center gap-3">
              <ButtonLink to="/login">Sign in</ButtonLink>
              <ButtonLink to="/login?mode=signup" variant="outline">
                Create an account
              </ButtonLink>
            </div>
          }
        />
      </div>
    )
  }

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault()
    setProfileError('')
    setProfileBusy(true)
    const result = await updateProfile(profileName)
    setProfileBusy(false)
    if (!result.ok) return setProfileError(result.error ?? 'Your details could not be saved.')
    setProfileSaved(true)
    setProfileOpen(false)
  }

  const myOrders = orders.filter((o) => o.customer.email.toLowerCase() === user.email.toLowerCase())
  const saved = wishlist.map((s) => artworks.find((a) => a.slug === s)).filter((a): a is NonNullable<typeof a> => !!a)

  return (
    <>
      <PageHeader eyebrow="Your account" title={`Welcome back, ${user.name.split(' ')[0]}.`} body="Your orders, saved works and account details in one quiet place.">
        <div className="flex flex-wrap gap-2">
          {user.admin && (
            <ButtonLink to="/admin" variant="outline" size="sm" icon={<Settings className="size-3.5" />}>
              Studio dashboard
            </ButtonLink>
          )}
          <Button
            variant="ghost"
            size="sm"
            icon={<LogOut className="size-3.5" />}
            onClick={() => {
              signOut()
              navigate('/')
            }}
          >
            Sign out
          </Button>
        </div>
      </PageHeader>

      <div className="container-page py-10 md:py-14">
        <div className="grid gap-6 sm:grid-cols-3">
          {[
            { label: 'Orders', value: myOrders.length },
            { label: 'Saved works', value: saved.length },
            { label: 'Account', value: 'Collector' },
          ].map((s) => (
            <div key={s.label} className="border border-line bg-surface p-6">
              <p className="text-[10px] tracking-[0.16em] uppercase text-muted">{s.label}</p>
              <p className="mt-2 font-display text-[30px] leading-none">{s.value}</p>
            </div>
          ))}
        </div>

        <div className="mt-10 grid gap-10 lg:grid-cols-[1.4fr_0.6fr] lg:gap-14">
          <section>
            <div className="mb-5 flex items-center justify-between border-b border-line pb-3">
              <h2 className="font-display text-[26px]">Order history</h2>
              <span className="text-[10px] tracking-[0.14em] uppercase text-muted">{myOrders.length} total</span>
            </div>
            {myOrders.length ? (
              <ul className="flex flex-col gap-3">
                {myOrders.map((o) => (
                  <li key={o.id} className="border border-line bg-surface">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-3.5">
                      <div>
                        <p className="text-[12px] tracking-[0.1em]">
                          Order <span className="text-gold-ink tabular">{o.id}</span>
                        </p>
                        <p className="mt-0.5 text-[11px] text-muted">{longDate(o.createdAt)}</p>
                      </div>
                      <div className="flex items-center gap-4">
                        <Badge tone={o.status === 'Delivered' ? 'success' : o.status === 'Cancelled' ? 'danger' : 'gold'}>{o.status}</Badge>
                        <p className="text-[13px] tabular">{moneyExact(o.totals.total)}</p>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
                      <div className="flex -space-x-3">
                        {o.lines.slice(0, 3).map((l) => (
                          <img key={l.slug + l.edition} src={l.image} alt={l.title} className="size-11 border border-surface object-cover" />
                        ))}
                      </div>
                      <Link to={`/orders/${o.id}`} className="text-[10px] tracking-[0.16em] uppercase text-muted underline-offset-4 hover:text-ink hover:underline">
                        View order →
                      </Link>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState
                icon={Package}
                title="No orders yet"
                body="When you acquire a work it will appear here with delivery updates and your certificate record."
                action={<ButtonLink to="/shop">Browse paintings</ButtonLink>}
              />
            )}
          </section>

          <aside className="flex flex-col gap-6">
            <div className="border border-line bg-canvas-2/50 p-6">
              <div className="mb-4 flex items-center justify-between gap-3">
                <p className="eyebrow text-gold-ink">Account details</p>
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen((open) => !open)
                    setProfileName(user.name)
                    setProfileError('')
                    setProfileSaved(false)
                  }}
                  className="text-[10px] tracking-[0.14em] uppercase text-muted underline-offset-4 hover:text-ink hover:underline"
                >
                  {profileOpen ? 'Close' : 'Edit details'}
                </button>
              </div>
              <dl className="flex flex-col gap-3 text-[13px]">
                <div>
                  <dt className="text-[10px] tracking-[0.14em] uppercase text-faint">Name</dt>
                  <dd className="mt-0.5">{user.name}</dd>
                </div>
                <div>
                  <dt className="text-[10px] tracking-[0.14em] uppercase text-faint">Email</dt>
                  <dd className="mt-0.5 break-all">{user.email}</dd>
                </div>
                <div>
                  <dt className="text-[10px] tracking-[0.14em] uppercase text-faint">Member since</dt>
                  <dd className="mt-0.5">{longDate(user.joinedAt)}</dd>
                </div>
              </dl>
              {profileOpen && (
                <form onSubmit={saveProfile} noValidate className="mt-5 flex flex-col gap-4 border-t border-line pt-4">
                  <Field label="Full name" error={profileError || undefined}>
                    {(p) => <Input {...p} autoComplete="name" value={profileName} onChange={(e) => setProfileName(e.target.value)} />}
                  </Field>
                  <div className="flex items-center gap-3">
                    <Button type="submit" size="sm" loading={profileBusy}>
                      Save details
                    </Button>
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false)
                        setProfileError('')
                      }}
                      className="text-[10px] tracking-[0.14em] uppercase text-muted hover:text-ink"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}
              {profileSaved && <p role="status" className="mt-3 text-[12px] text-success">Your details have been updated.</p>}
              <p className="mt-4 text-[11px] leading-relaxed text-faint">Collector account — sign-in and details are managed by Supabase Authentication.</p>
            </div>

            <div className="border border-line p-6">
              <div className="mb-4 flex items-center justify-between">
                <p className="eyebrow text-gold-ink">Wishlist</p>
                <Link to="/wishlist" className="text-[10px] tracking-[0.14em] uppercase text-muted hover:text-ink">
                  View all
                </Link>
              </div>
              {saved.length ? (
                <div className="grid grid-cols-2 gap-3">
                  {saved.slice(0, 4).map((a) => (
                    <Link key={a.slug} to={`/shop/${a.slug}`} className="group block">
                      <div className="overflow-hidden bg-canvas-2">
                        <ArtworkImage artwork={a} className="aspect-[4/5] transition-transform duration-700 group-hover:scale-105" />
                      </div>
                      <p className="mt-1.5 truncate font-display text-[14px]">{a.title}</p>
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="flex items-center gap-2 text-[13px] text-muted">
                  <Heart className="size-4 text-gold-ink" strokeWidth={1.3} /> Nothing saved yet.
                </p>
              )}
            </div>
          </aside>
        </div>
      </div>
    </>
  )
}
