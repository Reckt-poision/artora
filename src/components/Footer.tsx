import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router'

import { SITE } from '../data'
import { useStore } from '../lib/store'
import { Logo } from './art/Logo'

export function Footer() {
  const { collections, settings } = useStore()
  const columns = [
    {
      title: 'Explore',
      links: [
        { to: '/shop', label: 'All paintings' },
        { to: '/categories', label: 'Collections' },
        { to: '/artists', label: 'Artists' },
        { to: '/shop?sort=newest', label: 'New arrivals' },
        { to: '/wishlist', label: 'Wishlist' },
      ],
    },
    {
      title: 'Collections',
      links: collections.slice(0, 5).map((c) => ({ to: `/shop?collection=${c.id}`, label: c.name })),
    },
    {
      title: 'Studio',
      links: [
        { to: '/about', label: 'Our mission' },
        { to: '/contact', label: 'Contact us' },
        { to: '/contact#faq', label: 'Shipping & returns' },
        { to: '/account', label: 'Order history' },
        { to: '/admin', label: 'Studio dashboard' },
      ],
    },
  ]
  return (
    <footer className="on-dark mt-24 bg-onyx text-white">
      <div className="container-page grid gap-12 border-b border-white/10 py-16 lg:grid-cols-[1.4fr_2fr] lg:gap-20">
        <div>
          <Logo dark />
          <p className="mt-7 max-w-sm text-[14px] leading-relaxed text-white/60">{settings.tagline}</p>
          <div className="mt-8 space-y-1.5 text-[13px] text-white/70">
            <p className="text-white/40">{settings.address}</p>
            <p>{settings.hours}</p>
            <a href={`mailto:${settings.email}`} className="block underline-offset-4 hover:text-gold hover:underline">
              {settings.email}
            </a>
            <a href={`tel:${settings.phone.replace(/[^\d+]/g, '')}`} className="block hover:text-gold">
              {settings.phone}
            </a>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
          {columns.map((c) => (
            <div key={c.title}>
              <h2 className="mb-4 text-[10px] font-medium tracking-[0.22em] uppercase text-white/40">{c.title}</h2>
              <ul className="flex flex-col gap-1">
                {c.links.map((l) => (
                  <li key={l.to + l.label}>
                    <Link to={l.to} className="inline-flex min-h-8 items-center text-[13px] text-white/75 transition-colors hover:text-gold">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      <div className="container-page flex flex-col gap-4 py-7 text-[11px] tracking-[0.08em] text-white/40 sm:flex-row sm:items-center sm:justify-between">
        <p>© {new Date().getFullYear()} {SITE.name} Gallery. Original art, thoughtfully sent.</p>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <span>A demo store — no payment is taken.</span>
          <Link to="/contact" className="inline-flex items-center gap-1 hover:text-gold">
            Art advisory <ArrowUpRight className="size-3" strokeWidth={1.5} />
          </Link>
        </div>
      </div>
    </footer>
  )
}
