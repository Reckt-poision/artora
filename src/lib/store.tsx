import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import type { Session } from '@supabase/supabase-js'

import {
  ARTISTS,
  ARTWORKS,
  COLLECTIONS,
  DEFAULT_SETTINGS,
  STORAGE_KEYS,
  type Artist,
  type Artwork,
  type Collection,
  type Edition,
  type Settings,
} from '../data'
import { lineKey, priceLine, totals, type CartLine, type LineInput, type Totals } from '../shared/pricing'
import type { ApiResult } from './api'
import * as db from './db'
import { supabase, supabaseConfigured } from './supabase'

export type { Order, OrderLine, OrderStatus, Review } from './db'

// The storefront state. Catalogue, cart, favourites, orders, reviews and
// accounts live in Supabase; the bundled catalogue is only used while the
// project credentials are missing. Artists and the editable storefront copy
// stay local because they are presentation content, not shop records.

export type User = { name: string; email: string; joinedAt: string; admin?: boolean }

const read = <T,>(key: string, fallback: T): T => {
  try {
    const raw = window.localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

const write = (key: string, value: unknown) => {
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* storage full or blocked: keep the in-memory state */
  }
}

const clearKey = (key: string) => {
  try {
    window.localStorage.removeItem(key)
  } catch {
    /* ignore */
  }
}

const warn = (error: unknown) => {
  console.warn('[artora]', error instanceof Error ? error.message : error)
}

const cartFromRows = (rows: db.CartRow[]): CartLine[] =>
  rows.map((row) => ({
    key: lineKey({ kind: 'artwork', slug: row.product_slug, edition: row.edition, frame: row.frame }),
    kind: 'artwork',
    slug: row.product_slug,
    qty: row.quantity,
    edition: row.edition,
    frame: row.frame,
  }))

async function userFromSession(session: Session): Promise<User> {
  const profile = await db.loadProfile(session.user.id).catch(() => null)
  return {
    name:
      profile?.full_name ||
      (session.user.user_metadata?.full_name as string | undefined) ||
      session.user.email?.split('@')[0] ||
      'Collector',
    email: profile?.email || session.user.email || '',
    joinedAt: profile?.created_at || session.user.created_at,
    admin: profile?.role === 'admin',
  }
}

type AuthResult = { ok: boolean; error?: string; notice?: string; admin?: boolean }

/** Turn Supabase's auth errors into copy a shopper can act on. */
function authErrorMessage(message: string): string {
  const text = message.toLowerCase()
  if (text.includes('invalid login') || text.includes('invalid credentials')) return 'That email and password do not match an account.'
  if (text.includes('email not confirmed')) return 'Confirm the link we emailed you before signing in. If it never arrived, the studio can confirm the account for you.'
  if (text.includes('already registered') || text.includes('already been registered')) return 'An account with this email already exists. Sign in instead.'
  // The built-in Supabase mailer allows only two Auth emails per hour for the
  // whole project, so this is a mail-quota problem, not a visitor typing too
  // much. Say so instead of blaming them.
  if (text.includes('email rate limit') || text.includes('over_email_send_rate_limit'))
    return 'We could not send the confirmation email: the mail service has hit its hourly limit. Please try again later, or contact the studio and we will confirm your account.'
  if (text.includes('rate limit') || text.includes('too many')) return 'Too many attempts. Wait a minute and try again.'
  if (text.includes('provider is not enabled')) return 'Email and password sign-in is switched off in Supabase. Enable it under Authentication → Providers → Email.'
  return message
}

type StoreValue = {
  cart: CartLine[]
  summary: Totals
  add: (line: LineInput, qty?: number) => void
  setQty: (key: string, qty: number) => void
  remove: (key: string) => void
  clear: () => void
  cartOpen: boolean
  setCartOpen: (open: boolean) => void
  wishlist: string[]
  toggleWishlist: (slug: string) => boolean
  inWishlist: (slug: string) => boolean
  moveToCart: (slug: string) => boolean
  orders: db.Order[]
  addOrder: (o: db.Order) => void
  updateOrderStatus: (id: string, status: db.OrderStatus) => void
  placeOrder: (input: db.CreateOrderInput) => Promise<ApiResult<{ id: string; totals: { subtotal: number; shipping: number; tax: number; total: number } }>>
  user: User | null
  signIn: (email: string, password: string) => Promise<AuthResult>
  signUp: (name: string, email: string, password: string) => Promise<AuthResult>
  signOut: () => void
  accounts: User[]
  deleteAccount: (email: string) => void
  settings: Settings
  saveSettings: (settings: Settings) => void
  isAdmin: boolean
  signInAdmin: (email: string, password: string, remember: boolean) => Promise<AuthResult>
  signOutAdmin: () => void
  resetAdminLogin: () => void
  updateAdminAccount: (currentPassword: string, email: string, password: string) => Promise<AuthResult>
  artworks: Artwork[]
  saveArtwork: (artwork: Artwork) => Promise<AuthResult>
  deleteArtwork: (slug: string) => void
  moveArtwork: (slug: string, direction: -1 | 1) => void
  resetCatalogue: () => void
  artists: Artist[]
  saveArtist: (artist: Artist) => void
  deleteArtist: (slug: string) => void
  collections: Collection[]
  saveCollection: (collection: Collection) => void
  deleteCollection: (id: string) => void
  reviewsFor: (slug: string) => db.Review[]
  addReview: (slug: string, rating: number, body: string) => Promise<AuthResult>
  updateProfile: (name: string) => Promise<AuthResult>
  catalogueLoading: boolean
  catalogueError: string | null
}

const StoreContext = createContext<StoreValue | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartLine[]>([])
  const [wishlist, setWishlist] = useState<string[]>([])
  const [orders, setOrders] = useState<db.Order[]>([])
  const [reviews, setReviews] = useState<db.Review[]>([])
  const [accounts, setAccounts] = useState<User[]>([])
  const [user, setUser] = useState<User | null>(null)
  const [userId, setUserId] = useState<string | null>(null)
  const [artworks, setArtworks] = useState<Artwork[]>(supabaseConfigured ? [] : ARTWORKS)
  const [artists, setArtists] = useState<Artist[]>(() => read(STORAGE_KEYS.artists, ARTISTS))
  const [collections, setCollections] = useState<Collection[]>(supabaseConfigured ? [] : COLLECTIONS)
  const [settings, setSettings] = useState<Settings>(() => read(STORAGE_KEYS.settings, DEFAULT_SETTINGS))
  const [cartOpen, setCartOpen] = useState(false)
  const [catalogueLoading, setCatalogueLoading] = useState(supabaseConfigured)
  const [catalogueError, setCatalogueError] = useState<string | null>(null)

  const summary = useMemo(() => totals(cart, artworks), [cart, artworks])
  const isAdmin = !!user?.admin

  useEffect(() => write(STORAGE_KEYS.artists, artists), [artists])
  useEffect(() => write(STORAGE_KEYS.settings, settings), [settings])
  // Guests get a device cart and wishlist; signed-in collectors use Supabase.
  useEffect(() => {
    if (!user) write(STORAGE_KEYS.cart, cart)
  }, [cart, user])
  useEffect(() => {
    if (!user) write(STORAGE_KEYS.wishlist, wishlist)
  }, [wishlist, user])

  const refreshCatalogue = useCallback(async () => {
    setCatalogueLoading(true)
    try {
      const next = await db.loadCatalogue()
      // Until the migration has run the tables are empty; keep the bundled
      // catalogue on screen so the gallery never renders blank.
      setArtworks(next.artworks.length ? next.artworks : ARTWORKS)
      setCollections(next.collections.length ? next.collections : COLLECTIONS)
      setCatalogueError(null)
    } catch (error) {
      setCatalogueError(error instanceof Error ? error.message : 'The gallery could not be loaded.')
      throw error
    } finally {
      setCatalogueLoading(false)
    }
  }, [])

  const refreshOrders = useCallback(async () => {
    try {
      setOrders(await db.loadOrders())
    } catch (error) {
      warn(error)
    }
  }, [])

  // Supabase reports a restored session twice on load (getSession plus the
  // INITIAL_SESSION auth event). Hydrating once per account keeps the cart,
  // favourites, orders and profiles from being fetched twice per page load.
  const hydratedFor = useRef<string | null | undefined>(undefined)

  const applySession = useCallback(async (session: Session | null) => {
    const sessionUserId = session?.user.id ?? null
    if (hydratedFor.current === sessionUserId) return
    hydratedFor.current = sessionUserId
    if (!session) {
      setUser(null)
      setUserId(null)
      setOrders([])
      setAccounts([])
      setCart(read<CartLine[]>(STORAGE_KEYS.cart, []))
      setWishlist(read<string[]>(STORAGE_KEYS.wishlist, []))
      return
    }
    try {
      await db.ensureProfile(session.user)
    } catch (error) {
      warn(error)
    }
    const nextUser = await userFromSession(session)
    setUser(nextUser)
    setUserId(session.user.id)

    try {
      const guestCart = read<CartLine[]>(STORAGE_KEYS.cart, [])
      const guestWishlist = read<string[]>(STORAGE_KEYS.wishlist, [])
      const [savedRows, savedFavorites] = await Promise.all([
        db.loadCart(session.user.id),
        db.loadFavorites(session.user.id),
      ])

      // Merge the device cart in memory, then write it in one request instead
      // of one upsert per line.
      let rows = savedRows
      if (guestCart.length) {
        const byKey = new Map(savedRows.map((row) => [`${row.product_slug}:${row.edition}:${row.frame}`, row]))
        for (const line of guestCart) {
          const key = `${line.slug}:${line.edition}:${line.frame}`
          const existing = byKey.get(key)
          byKey.set(key, {
            product_slug: line.slug,
            edition: line.edition,
            frame: line.frame,
            quantity: Math.min(9, (existing?.quantity ?? 0) + line.qty),
          })
        }
        rows = [...byKey.values()]
      }
      const favorites = guestWishlist.length ? [...new Set([...guestWishlist, ...savedFavorites])] : savedFavorites

      const merges: Promise<void>[] = []
      if (guestCart.length) merges.push(db.mergeCart(session.user.id, rows))
      if (guestWishlist.length) merges.push(db.mergeFavorites(session.user.id, guestWishlist))
      if (merges.length) await Promise.all(merges)

      clearKey(STORAGE_KEYS.cart)
      clearKey(STORAGE_KEYS.wishlist)
      setCart(cartFromRows(rows))
      setWishlist(favorites)
      await refreshOrders()
      if (nextUser.admin) {
        const profiles = await db.loadProfiles()
        setAccounts(
          profiles.map((profile) => ({
            name: profile.full_name,
            email: profile.email,
            joinedAt: profile.created_at,
            admin: profile.role === 'admin',
          })),
        )
      } else {
        setAccounts([])
      }
    } catch (error) {
      warn(error)
    }
  }, [refreshOrders])

  useEffect(() => {
    if (!supabaseConfigured) {
      setCart(read<CartLine[]>(STORAGE_KEYS.cart, []))
      setWishlist(read<string[]>(STORAGE_KEYS.wishlist, []))
      setCatalogueLoading(false)
      setCatalogueError('Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY to .env and restart the app.')
      return
    }
    let cancelled = false
    void (async () => {
      try {
        await refreshCatalogue()
        setReviews(await db.loadReviews())
      } catch (error) {
        warn(error)
        setArtworks(ARTWORKS)
        setCollections(COLLECTIONS)
        setCatalogueError(error instanceof Error ? error.message : 'The gallery could not be loaded.')
      }
      const { data } = await supabase.auth.getSession()
      if (!cancelled) await applySession(data.session)
    })()
    const { data: subscription } = supabase.auth.onAuthStateChange((_event, session) => {
      // Supabase asks that no further auth calls happen synchronously here.
      setTimeout(() => {
        void applySession(session)
      }, 0)
    })
    return () => {
      cancelled = true
      subscription.subscription.unsubscribe()
    }
  }, [applySession, refreshCatalogue])

  const add = useCallback(
    (input: LineInput, qty = 1) => {
      const key = lineKey(input)
      const max = priceLine({ ...input, key, qty: 1 }, artworks)?.maxQty ?? 1
      const existing = cart.find((line) => line.key === key)
      const nextQty = Math.min(max, (existing?.qty ?? 0) + qty)
      const next = existing ? cart.map((line) => (line.key === key ? { ...line, qty: nextQty } : line)) : [...cart, { ...input, key, qty: nextQty }]
      setCart(next)
      if (userId) void db.saveCartLine(userId, { slug: input.slug, edition: input.edition, frame: input.frame }, nextQty).catch(warn)
    },
    [artworks, cart, userId],
  )

  const setQuantity = useCallback(
    (key: string, qty: number) => {
      const line = cart.find((item) => item.key === key)
      if (!line) return
      const max = priceLine(line, artworks)?.maxQty ?? 1
      const nextQty = Math.min(max, Math.max(1, qty))
      setCart(cart.map((item) => (item.key === key ? { ...item, qty: nextQty } : item)))
      if (userId) void db.saveCartLine(userId, { slug: line.slug, edition: line.edition, frame: line.frame }, nextQty).catch(warn)
    },
    [artworks, cart, userId],
  )

  const remove = useCallback(
    (key: string) => {
      const line = cart.find((item) => item.key === key)
      if (!line) return
      setCart(cart.filter((item) => item.key !== key))
      if (userId) void db.deleteCartLine(userId, { slug: line.slug, edition: line.edition, frame: line.frame }).catch(warn)
    },
    [cart, userId],
  )

  const clear = useCallback(() => {
    setCart([])
    if (userId) void db.clearCart(userId).catch(warn)
  }, [userId])

  const toggleWishlist = useCallback(
    (slug: string) => {
      const has = wishlist.includes(slug)
      setWishlist(has ? wishlist.filter((item) => item !== slug) : [slug, ...wishlist])
      if (userId) {
        const request = has ? db.removeFavorite(userId, slug) : db.addFavorite(userId, slug)
        void request.catch(warn)
      }
      return !has
    },
    [userId, wishlist],
  )

  const moveToCart = useCallback(
    (slug: string) => {
      const artwork = artworks.find((item) => item.slug === slug)
      if (!artwork) return false
      const edition: Edition = artwork.availability !== 'Sold out' ? 'Original' : 'Print'
      if (edition === 'Print' && artwork.printStock <= 0) return false
      add({ kind: 'artwork', slug, edition, frame: 'none' })
      setWishlist((list) => list.filter((item) => item !== slug))
      if (userId) void db.removeFavorite(userId, slug).catch(warn)
      return true
    },
    [artworks, add, userId],
  )

  const signIn = useCallback(async (email: string, password: string): Promise<AuthResult> => {
    const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim().toLowerCase(), password })
    if (error) return { ok: false, error: authErrorMessage(error.message) }
    // The profiles row is created by the app (there is no auth.users trigger),
    // so make sure it exists before the role is read. Never overwrites a role.
    if (data.user) await db.ensureProfile(data.user).catch(warn)
    const profile = data.user ? await db.loadProfile(data.user.id).catch(() => null) : null
    return { ok: true, admin: profile?.role === 'admin' }
  }, [])

  const signUp = useCallback(async (name: string, email: string, password: string): Promise<AuthResult> => {
    const { data, error } = await supabase.auth.signUp({
      email: email.trim().toLowerCase(),
      password,
      options: { data: { full_name: name.trim() } },
    })
    if (error) return { ok: false, error: authErrorMessage(error.message) }
    // With email confirmation switched on Supabase returns a user but no
    // session: that is a successful sign-up waiting on the inbox, not a failure.
    if (!data.session) {
      return { ok: true, notice: 'Account created. Open the confirmation link we emailed you, then sign in.' }
    }
    if (data.user) await db.ensureProfile(data.user).catch(warn)
    return { ok: true }
  }, [])

  const signOut = useCallback(() => {
    setUser(null)
    setUserId(null)
    setOrders([])
    setAccounts([])
    void supabase.auth.signOut().catch(warn)
  }, [])

  const signInAdmin = useCallback(async (email: string, password: string, remember: boolean): Promise<AuthResult> => {
    void remember
    const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim().toLowerCase(), password })
    if (error || !data.session) {
      const msg = error?.message ?? 'Sign in failed.'
      if (msg.toLowerCase().includes('invalid')) return { ok: false, error: 'That studio email and password do not match.' }
      if (msg.toLowerCase().includes('confirm')) return { ok: false, error: 'Confirm the email sent to this address before signing in.' }
      return { ok: false, error: msg }
    }
    // Make sure the profile row exists (the auth.users trigger is gone, so
    // the app creates it on first sign-in). Never overwrites an existing role.
    try {
      await db.ensureProfile(data.session.user)
    } catch (ensureError) {
      warn(ensureError)
    }
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('id, full_name, email, role, created_at')
      .eq('id', data.session.user.id)
      .maybeSingle()
    if (profileError) {
      await supabase.auth.signOut()
      return {
        ok: false,
        error: `The database is not ready (${profileError.message}). Run supabase/01_schema.sql and supabase/02_seed.sql in the Supabase SQL Editor, then promote this account with: update public.profiles set role = 'admin' where email = '${email.trim().toLowerCase()}';`,
      }
    }
    if (!profile || profile.role !== 'admin') {
      await supabase.auth.signOut()
      if (!profile) {
        return {
          ok: false,
          error: "No profile row exists for this account. Run the schema migration (it backfills existing users) and promote the account with: update public.profiles set role = 'admin' where email = '" + email.trim().toLowerCase() + "';",
        }
      }
      return { ok: false, error: 'This account is not a studio account. An owner must set its role to admin in Supabase.' }
    }
    setUser(await userFromSession(data.session))
    setUserId(data.session.user.id)
    return { ok: true }
  }, [])

  const resetAdminLogin = useCallback(() => {
    setUser(null)
    setUserId(null)
    void supabase.auth.signOut().catch(warn)
  }, [])

  const updateAdminAccount = useCallback(
    async (currentPassword: string, email: string, password: string): Promise<AuthResult> => {
      if (!user?.admin || !userId) return { ok: false, error: 'Sign in to the studio first.' }
      const clean = email.trim().toLowerCase()
      const pass = password.trim()
      if (clean && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(clean)) return { ok: false, error: 'Enter a valid studio email address.' }
      if (pass && pass.length < 6) return { ok: false, error: 'The new password needs at least 6 characters.' }
      if (!clean && !pass) return { ok: false, error: 'Enter a new email or a new password.' }

      const verify = await supabase.auth.signInWithPassword({ email: user.email, password: currentPassword.trim() })
      if (verify.error) return { ok: false, error: 'The current studio password is not correct.' }

      const patch: { email?: string; password?: string } = {}
      if (clean && clean !== user.email) patch.email = clean
      if (pass) patch.password = pass
      const { error } = await supabase.auth.updateUser(patch)
      if (error) return { ok: false, error: error.message }
      if (patch.email) await db.updateProfile(userId, { email: patch.email }).catch(warn)
      setUser({ ...user, email: patch.email ?? user.email })
      return { ok: true }
    },
    [user, userId],
  )

  const saveArtwork = useCallback(
    async (artwork: Artwork): Promise<AuthResult> => {
      const index = artworks.findIndex((item) => item.slug === artwork.slug)
      const sortOrder = index >= 0 ? index * 10 : -10
      // Persist first: a painting that only exists in React state cannot be
      // checked out, so a failed write has to reach the studio instead of
      // leaving a phantom entry in the gallery.
      if (supabaseConfigured) {
        try {
          await db.saveProduct(artwork, sortOrder)
        } catch (error) {
          return { ok: false, error: error instanceof Error ? error.message : 'The painting could not be saved.' }
        }
      }
      setArtworks(index >= 0 ? artworks.map((item) => (item.slug === artwork.slug ? artwork : item)) : [artwork, ...artworks])
      return { ok: true }
    },
    [artworks],
  )

  const deleteArtwork = useCallback(
    (slug: string) => {
      setArtworks(artworks.filter((item) => item.slug !== slug))
      setCart((list) => list.filter((line) => line.slug !== slug))
      setWishlist((list) => list.filter((item) => item !== slug))
      if (supabaseConfigured) void db.deleteProduct(slug).catch(warn)
    },
    [artworks],
  )

  const moveArtwork = useCallback(
    (slug: string, direction: -1 | 1) => {
      const from = artworks.findIndex((item) => item.slug === slug)
      const to = from + direction
      if (from < 0 || to < 0 || to >= artworks.length) return
      const next = [...artworks]
      const [item] = next.splice(from, 1)
      next.splice(to, 0, item)
      setArtworks(next)
      if (supabaseConfigured) void db.reorderProduct(slug, direction).catch(warn)
    },
    [artworks],
  )

  const saveCollection = useCallback(
    (collection: Collection) => {
      const index = collections.findIndex((item) => item.id === collection.id)
      setCollections(index >= 0 ? collections.map((item) => (item.id === collection.id ? collection : item)) : [collection, ...collections])
      if (supabaseConfigured) void db.saveCategory(collection, index >= 0 ? index * 10 : -10).catch(warn)
    },
    [collections],
  )

  const deleteCollection = useCallback(
    (id: string) => {
      const next = collections.filter((item) => item.id !== id)
      if (next.length === collections.length || next.length === 0) return
      const fallback = next[0].id
      setCollections(next)
      setArtworks((list) =>
        list.map((work) => {
          const kept = work.collections.filter((item) => item !== id)
          return {
            ...work,
            collections: kept.length ? kept : [fallback],
            collection: work.collection === id ? fallback : work.collection,
          }
        }),
      )
      if (supabaseConfigured) void db.deleteCategory(id, fallback).catch(warn)
    },
    [collections],
  )

  const reviewsFor = useCallback((slug: string) => reviews.filter((review) => review.productSlug === slug), [reviews])

  const addReview = useCallback(
    async (slug: string, rating: number, body: string): Promise<AuthResult> => {
      if (!user || !userId) return { ok: false, error: 'Sign in to leave a review.' }
      if (rating < 1 || rating > 5) return { ok: false, error: 'Choose a rating from 1 to 5 stars.' }
      if (body.trim().length < 10) return { ok: false, error: 'Tell us a little more — at least 10 characters.' }
      try {
        await db.saveReview({ productSlug: slug, userId, author: user.name, rating, body: body.trim() })
        const [all, catalogue] = await Promise.all([db.loadReviews(), db.loadCatalogue()])
        setReviews(all)
        setArtworks(catalogue.artworks)
        setCollections(catalogue.collections)
        return { ok: true }
      } catch (error) {
        return { ok: false, error: error instanceof Error ? error.message : 'Your review could not be saved.' }
      }
    },
    [user, userId],
  )

  const updateProfile = useCallback(
    async (name: string): Promise<AuthResult> => {
      if (!user || !userId) return { ok: false, error: 'Sign in to update your profile.' }
      const clean = name.trim()
      if (clean.length < 2) return { ok: false, error: 'Enter your full name.' }
      try {
        if (supabaseConfigured) {
          const { error } = await supabase.auth.updateUser({ data: { full_name: clean } })
          if (error) return { ok: false, error: error.message }
          await db.updateProfile(userId, { full_name: clean })
        }
        setUser({ ...user, name: clean })
        return { ok: true }
      } catch (error) {
        return { ok: false, error: error instanceof Error ? error.message : 'Your details could not be saved.' }
      }
    },
    [user, userId],
  )

  // Checkout already holds the created order and prepends it (addOrder), so a
  // purchase does not need to refetch the whole order list.
  const placeOrder = useCallback((input: db.CreateOrderInput) => db.createOrder(input), [])

  const value: StoreValue = {
    cart,
    summary,
    add,
    setQty: setQuantity,
    remove,
    clear,
    cartOpen,
    setCartOpen,
    wishlist,
    toggleWishlist,
    inWishlist: (slug) => wishlist.includes(slug),
    moveToCart,
    orders,
    addOrder: (order) => setOrders((list) => [order, ...list.filter((item) => item.id !== order.id)]),
    updateOrderStatus: (id, status) => {
      setOrders((list) => list.map((order) => (order.id === id ? { ...order, status } : order)))
      if (supabaseConfigured) void db.updateOrderStatus(id, status).catch(warn)
    },
    placeOrder,
    user,
    signIn,
    signUp,
    signOut,
    accounts,
    deleteAccount: (email) => {
      setAccounts((list) => list.filter((account) => account.email.toLowerCase() !== email.trim().toLowerCase()))
      if (supabaseConfigured) void db.deleteProfile(email).catch(warn)
    },
    settings,
    saveSettings: (next) => setSettings(next),
    isAdmin,
    signInAdmin,
    signOutAdmin: signOut,
    resetAdminLogin,
    updateAdminAccount,
    artworks,
    saveArtwork,
    deleteArtwork,
    moveArtwork,
    resetCatalogue: () => {
      if (!supabaseConfigured) return
      void refreshCatalogue().catch(warn)
    },
    artists,
    saveArtist: (artist) =>
      setArtists((list) => (list.some((item) => item.slug === artist.slug) ? list.map((item) => (item.slug === artist.slug ? artist : item)) : [artist, ...list])),
    deleteArtist: (slug) => setArtists((list) => list.filter((item) => item.slug !== slug)),
    collections,
    saveCollection,
    deleteCollection,
    reviewsFor,
    addReview,
    updateProfile,
    catalogueLoading,
    catalogueError,
  }

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore must be used inside StoreProvider')
  return ctx
}
