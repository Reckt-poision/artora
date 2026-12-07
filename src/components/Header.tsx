import { Heart, Menu, Search, ShoppingBag, UserRound } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { NavLink, useLocation, useNavigate } from 'react-router'

import { cx } from '../lib/cx'
import { useStore } from '../lib/store'
import { Logo } from './art/Logo'
import { ButtonLink, IconButton, IconLink } from './Button'
import { Drawer, Modal } from './Overlay'

export const NAV = [
  { to: '/', label: 'Home' },
  { to: '/shop', label: 'Shop' },
  { to: '/categories', label: 'Categories' },
  { to: '/artists', label: 'Artists' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
]

const SUGGESTIONS = [
  { label: 'Abstract', to: '/shop?collection=abstract' },
  { label: 'Landscape', to: '/shop?collection=landscape' },
  { label: 'Portrait', to: '/shop?collection=portrait' },
  { label: 'Minimalist', to: '/shop?collection=minimalist' },
  { label: 'Under $2,000', to: '/shop?max=2000' },
]

function navClass({ isActive }: { isActive: boolean }) {
  return cx(
    'group relative inline-flex h-9 items-center text-[11px] font-medium tracking-[0.2em] uppercase transition-colors',
    isActive ? 'text-ink' : 'text-muted hover:text-ink',
  )
}

export function Header() {
  const { summary, wishlist, setCartOpen, user } = useStore()
  const [menu, setMenu] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [query, setQuery] = useState('')
  const { pathname } = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    setMenu(false)
    setSearchOpen(false)
  }, [pathname])

  function submitSearch(e: FormEvent) {
    e.preventDefault()
    const q = query.trim()
    setSearchOpen(false)
    navigate(q ? `/shop?q=${encodeURIComponent(q)}` : '/shop')
  }

  return (
    <>
      <div className="bg-ink text-white/70">
        <div className="container-page flex h-9 items-center justify-between gap-4 text-[9px] tracking-[0.22em] uppercase">
          <p className="hidden sm:block">Complimentary insured delivery over $500</p>
          <p className="mx-auto sm:mx-0">Certificate of authenticity with every work</p>
          <p className="hidden md:block">Studio: New York · Ships worldwide</p>
        </div>
      </div>

      <header className="sticky top-0 z-40 border-b border-line bg-canvas/95 backdrop-blur-md">
        <div className="container-page flex h-[78px] items-center justify-between gap-4 md:h-[88px]">
          <Logo />

          <nav aria-label="Main" className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-7 lg:flex">
            {NAV.map((n) => (
              <NavLink key={n.to} to={n.to} end={n.to === '/'} className={navClass}>
                {({ isActive }) => (
                  <>
                    {n.label}
                    <span
                      className={cx(
                        'absolute -bottom-0.5 left-0 h-px w-full origin-left bg-gold transition-transform duration-[var(--duration-base)]',
                        isActive ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100',
                      )}
                    />
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <IconButton aria-label="Search the gallery" tone="bare" onClick={() => setSearchOpen(true)}>
              <Search className="size-[19px]" strokeWidth={1.3} />
            </IconButton>
            <IconLink
              to="/wishlist"
              aria-label={`Wishlist, ${wishlist.length} ${wishlist.length === 1 ? 'work' : 'works'}`}
              badge={wishlist.length}
              tone="bare"
              className="hidden sm:inline-flex"
            >
              <Heart className="size-[19px]" strokeWidth={1.3} />
            </IconLink>
            <IconButton
              aria-label={`Cart, ${summary.itemCount} ${summary.itemCount === 1 ? 'work' : 'works'}`}
              badge={summary.itemCount}
              tone="bare"
              onClick={() => setCartOpen(true)}
            >
              <ShoppingBag className="size-[19px]" strokeWidth={1.3} />
            </IconButton>
            <IconLink
              to={user ? '/account' : '/login'}
              aria-label={user ? `Account for ${user.name}` : 'Sign in to your account'}
              tone="bare"
              className="hidden sm:inline-flex"
            >
              {user ? (
                <span className="flex size-[19px] items-center justify-center rounded-full bg-ink text-[9px] font-medium tracking-normal text-white">
                  {user.name.slice(0, 1).toUpperCase()}
                </span>
              ) : (
                <UserRound className="size-[19px]" strokeWidth={1.3} />
              )}
            </IconLink>
            <IconButton aria-label="Open menu" tone="bare" className="lg:hidden" onClick={() => setMenu(true)} aria-expanded={menu}>
              <Menu className="size-[21px]" strokeWidth={1.3} />
            </IconButton>
          </div>
        </div>
      </header>

      <Modal open={searchOpen} onClose={() => setSearchOpen(false)} title="Search the gallery" description="Paintings, artists, collections.">
        <form onSubmit={submitSearch} className="flex items-center gap-3 border-b border-line-strong pb-2">
          <Search className="size-5 shrink-0 text-gold-ink" strokeWidth={1.3} aria-hidden />
          <input
            data-autofocus
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Try “abstract”, “Valley”, or an artist"
            aria-label="Search paintings"
            className="h-12 min-w-0 flex-1 bg-transparent text-[17px] outline-none placeholder:text-faint focus-visible:outline-none"
          />
          <button type="submit" className="text-[11px] font-medium tracking-[0.18em] uppercase text-muted transition-colors hover:text-ink">
            Search
          </button>
        </form>
        <div className="mt-6">
          <p className="eyebrow mb-3 text-muted">Popular</p>
          <div className="flex flex-wrap gap-2">
            {SUGGESTIONS.map((s) => (
              <button
                key={s.label}
                type="button"
                onClick={() => {
                  setSearchOpen(false)
                  navigate(s.to)
                }}
                className="border border-line-strong px-3.5 py-2 text-[12px] tracking-wide transition-colors hover:border-ink hover:bg-ink hover:text-white"
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
      </Modal>

      <Drawer open={menu} onClose={() => setMenu(false)} title="Menu">
        <nav aria-label="Mobile" className="flex flex-col">
          {NAV.map((n, i) => (
            <NavLink
              key={n.to}
              to={n.to}
              end={n.to === '/'}
              className={({ isActive }) =>
                cx(
                  'flex items-baseline justify-between border-b border-line py-4 font-display text-[30px] leading-none transition-colors',
                  isActive ? 'text-ink' : 'text-ink/70 hover:text-gold-ink',
                )
              }
            >
              {n.label}
              <span className="text-[10px] tracking-[0.2em] text-faint">0{i + 1}</span>
            </NavLink>
          ))}
        </nav>
        <div className="mt-8 flex flex-col gap-1">
          <NavLink to="/wishlist" className="flex items-center justify-between border-b border-line py-3 text-[13px] tracking-[0.08em]">
            Wishlist <span className="text-muted tabular">{wishlist.length}</span>
          </NavLink>
          <NavLink to={user ? '/account' : '/login'} className="flex items-center justify-between border-b border-line py-3 text-[13px] tracking-[0.08em]">
            {user ? 'Your account' : 'Sign in / Create account'}
          </NavLink>
          <NavLink to="/cart" className="flex items-center justify-between border-b border-line py-3 text-[13px] tracking-[0.08em]">
            Shopping cart <span className="text-muted tabular">{summary.itemCount}</span>
          </NavLink>
        </div>
        <ButtonLink to="/shop" size="md" className="mt-8 w-full">
          Shop all paintings
        </ButtonLink>
      </Drawer>
    </>
  )
}
