import type { Artwork, Availability, Collection, ColorFamily, Edition, Orientation, Size } from '../data'
import { supabase } from './supabase'

// Every database read and write the storefront needs. The browser only ever
// sends intent (slug, edition, frame, quantity); prices, totals and ownership
// are resolved by the database (see supabase/01_schema.sql).

export const PAINTINGS_BUCKET = 'paintings'

export type OrderStatus = 'Confirmed' | 'In studio' | 'Shipped' | 'Delivered' | 'Cancelled'

export type OrderLine = {
  slug: string
  title: string
  artist: string
  image: string
  edition: Edition
  frame: string
  qty: number
  unit: number
  total: number
}

export type Order = {
  id: string
  createdAt: string
  lines: OrderLine[]
  totals: { subtotal: number; shipping: number; tax: number; total: number }
  customer: { name: string; email: string; phone: string; address: string; city: string; state: string; postcode: string; country: string }
  shippingMethod: string
  payment: string
  status: OrderStatus
}

export type Review = {
  id: string
  productSlug: string
  author: string
  rating: number
  body: string
  createdAt: string
}

export type CartRow = { product_slug: string; edition: Edition; frame: string; quantity: number }

export type ProfileRow = { id: string; full_name: string; email: string; role: 'customer' | 'admin'; created_at: string }

type ProductRow = {
  id: string
  slug: string
  title: string
  artist_slug: string
  year: number
  price: number | string
  print_price: number | string
  collection_id: string
  style: string
  medium: string
  materials: string
  dimensions: string
  size: string
  orientation: string
  colors: string[]
  palette: string[]
  description: string
  story: string
  details: string[]
  image_url: string
  image_alt: string
  rating: number | string
  review_count: number
  availability: string
  print_stock: number
  edition_size: number
  bestseller: boolean
  new_arrival: boolean
  limited: boolean
  exclusive: boolean
  featured: boolean
  sort_order: number
}

type CategoryRow = { id: string; name: string; short: string; blurb: string; description: string; image: string; sort_order: number }

type OrderRow = {
  reference: string
  created_at: string
  status: string
  subtotal: number | string
  shipping: number | string
  tax: number | string
  total: number | string
  shipping_method: string
  payment_label: string | null
  payment_method: string
  customer_name: string
  customer_email: string
  customer_phone: string | null
  address: string
  city: string
  state: string
  postcode: string
  country: string
  order_items: {
    product_slug: string
    title: string
    artist_slug: string
    image_url: string
    edition: string
    frame: string
    quantity: number
    unit_price: number | string
    line_total: number | string
  }[]
}

const num = (value: number | string | null | undefined) => Number(value ?? 0)
const fail = (error: { message: string } | null) => {
  if (error) throw new Error(error.message)
}

function toArtwork(row: ProductRow, collections: string[]): Artwork {
  const primary = row.collection_id
  return {
    slug: row.slug,
    title: row.title,
    artist: row.artist_slug,
    year: row.year,
    price: num(row.price),
    printPrice: num(row.print_price),
    collection: primary,
    collections: collections.length ? collections : [primary],
    style: row.style,
    medium: row.medium,
    materials: row.materials,
    dimensions: row.dimensions,
    size: row.size as Size,
    orientation: row.orientation as Orientation,
    colors: (row.colors ?? []) as ColorFamily[],
    palette: row.palette ?? [],
    description: row.description,
    story: row.story,
    details: row.details ?? [],
    image: row.image_url,
    imageAlt: row.image_alt || row.title,
    rating: num(row.rating),
    reviewCount: row.review_count,
    availability: row.availability as Availability,
    printStock: row.print_stock,
    editionSize: row.edition_size,
    bestseller: row.bestseller,
    newArrival: row.new_arrival,
    limited: row.limited,
    exclusive: row.exclusive,
    featured: row.featured,
  }
}

function toCollection(row: CategoryRow): Collection {
  return { id: row.id, name: row.name, short: row.short, blurb: row.blurb, description: row.description, image: row.image }
}

function toOrder(row: OrderRow): Order {
  return {
    id: row.reference,
    createdAt: row.created_at,
    lines: (row.order_items ?? []).map((item) => ({
      slug: item.product_slug,
      title: item.title,
      artist: item.artist_slug,
      image: item.image_url,
      edition: item.edition as Edition,
      frame: item.frame,
      qty: item.quantity,
      unit: num(item.unit_price),
      total: num(item.line_total),
    })),
    totals: { subtotal: num(row.subtotal), shipping: num(row.shipping), tax: num(row.tax), total: num(row.total) },
    customer: {
      name: row.customer_name,
      email: row.customer_email,
      phone: row.customer_phone ?? '',
      address: row.address,
      city: row.city,
      state: row.state,
      postcode: row.postcode,
      country: row.country,
    },
    shippingMethod: row.shipping_method,
    payment: row.payment_label ?? row.payment_method,
    status: row.status as OrderStatus,
  }
}

// ---------------------------------------------------------------------------
// Catalogue

export async function loadCatalogue(): Promise<{ artworks: Artwork[]; collections: Collection[] }> {
  const [categories, products, links] = await Promise.all([
    supabase.from('categories').select('*').order('sort_order', { ascending: true }),
    supabase.from('products').select('*').order('sort_order', { ascending: true }).order('title', { ascending: true }),
    supabase.from('product_categories').select('product_slug, category_id'),
  ])
  fail(categories.error)
  fail(products.error)
  fail(links.error)

  const grouped = new Map<string, string[]>()
  for (const link of links.data ?? []) {
    const list = grouped.get(link.product_slug) ?? []
    list.push(link.category_id)
    grouped.set(link.product_slug, list)
  }

  return {
    collections: (categories.data ?? []).map((row) => toCollection(row as CategoryRow)),
    artworks: (products.data ?? []).map((row) => toArtwork(row as ProductRow, grouped.get((row as ProductRow).slug) ?? [])),
  }
}

export async function saveProduct(artwork: Artwork, sortOrder: number) {
  const { error } = await supabase.from('products').upsert(
    {
      slug: artwork.slug,
      title: artwork.title,
      artist_slug: artwork.artist,
      year: artwork.year,
      price: artwork.price,
      print_price: artwork.printPrice,
      collection_id: artwork.collection,
      style: artwork.style,
      medium: artwork.medium,
      materials: artwork.materials,
      dimensions: artwork.dimensions,
      size: artwork.size,
      orientation: artwork.orientation,
      colors: artwork.colors,
      palette: artwork.palette,
      description: artwork.description,
      story: artwork.story,
      details: artwork.details,
      image_url: artwork.image,
      image_alt: artwork.imageAlt,
      availability: artwork.availability,
      print_stock: artwork.printStock,
      edition_size: artwork.editionSize,
      bestseller: !!artwork.bestseller,
      new_arrival: !!artwork.newArrival,
      limited: !!artwork.limited,
      exclusive: !!artwork.exclusive,
      featured: !!artwork.featured,
      sort_order: sortOrder,
    },
    { onConflict: 'slug' },
  )
  fail(error)

  const cleared = await supabase.from('product_categories').delete().eq('product_slug', artwork.slug)
  fail(cleared.error)
  const rows = artwork.collections.map((id) => ({ product_slug: artwork.slug, category_id: id }))
  if (rows.length) {
    const linked = await supabase.from('product_categories').insert(rows)
    fail(linked.error)
  }
}

export async function deleteProduct(slug: string) {
  const { error } = await supabase.from('products').delete().eq('slug', slug)
  fail(error)
}

export async function reorderProduct(slug: string, direction: -1 | 1) {
  const { data, error } = await supabase.from('products').select('slug, sort_order').order('sort_order', { ascending: true })
  fail(error)
  const rows = data ?? []
  const from = rows.findIndex((row) => row.slug === slug)
  const to = from + direction
  if (from < 0 || to < 0 || to >= rows.length) return
  const first = rows[from]
  const second = rows[to]
  await supabase.from('products').update({ sort_order: second.sort_order }).eq('slug', first.slug)
  await supabase.from('products').update({ sort_order: first.sort_order }).eq('slug', second.slug)
}

export async function saveCategory(collection: Collection, sortOrder: number) {
  const { error } = await supabase.from('categories').upsert(
    {
      id: collection.id,
      name: collection.name,
      short: collection.short,
      blurb: collection.blurb,
      description: collection.description,
      image: collection.image,
      sort_order: sortOrder,
    },
    { onConflict: 'id' },
  )
  fail(error)
}

export async function deleteCategory(id: string, fallback: string) {
  const moved = await supabase.from('products').update({ collection_id: fallback }).eq('collection_id', id)
  fail(moved.error)
  const { data } = await supabase.from('product_categories').select('product_slug').eq('category_id', id)
  const affected = (data ?? []).map((row) => row.product_slug)
  const removed = await supabase.from('categories').delete().eq('id', id)
  fail(removed.error)
  if (affected.length) {
    await supabase.from('product_categories').insert(affected.map((product_slug) => ({ product_slug, category_id: fallback })))
  }
}

// ---------------------------------------------------------------------------
// Cart and favourites (signed-in collectors)

export async function loadCart(userId: string): Promise<CartRow[]> {
  const { data, error } = await supabase.from('cart').select('product_slug, edition, frame, quantity').eq('user_id', userId)
  fail(error)
  return (data ?? []).map((row) => ({
    product_slug: row.product_slug,
    edition: row.edition as Edition,
    frame: row.frame,
    quantity: row.quantity,
  }))
}

export async function saveCartLine(userId: string, line: { slug: string; edition: Edition; frame: string }, quantity: number) {
  const { error } = await supabase
    .from('cart')
    .upsert(
      { user_id: userId, product_slug: line.slug, edition: line.edition, frame: line.frame, quantity },
      { onConflict: 'user_id,product_slug,edition,frame' },
    )
  fail(error)
}

/** Write a whole guest cart in one request instead of one per line. */
export async function mergeCart(userId: string, lines: CartRow[]) {
  if (!lines.length) return
  const { error } = await supabase.from('cart').upsert(
    lines.map((line) => ({ user_id: userId, product_slug: line.product_slug, edition: line.edition, frame: line.frame, quantity: line.quantity })),
    { onConflict: 'user_id,product_slug,edition,frame' },
  )
  fail(error)
}

export async function deleteCartLine(userId: string, line: { slug: string; edition: Edition; frame: string }) {
  const { error } = await supabase
    .from('cart')
    .delete()
    .eq('user_id', userId)
    .eq('product_slug', line.slug)
    .eq('edition', line.edition)
    .eq('frame', line.frame)
  fail(error)
}

export async function clearCart(userId: string) {
  const { error } = await supabase.from('cart').delete().eq('user_id', userId)
  fail(error)
}

export async function loadFavorites(userId: string): Promise<string[]> {
  const { data, error } = await supabase.from('favorites').select('product_slug').eq('user_id', userId).order('created_at', { ascending: false })
  fail(error)
  return (data ?? []).map((row) => row.product_slug)
}

export async function addFavorite(userId: string, slug: string) {
  const { error } = await supabase.from('favorites').upsert({ user_id: userId, product_slug: slug }, { onConflict: 'user_id,product_slug' })
  fail(error)
}

/** Save several favourites at once (used when a guest signs in). */
export async function mergeFavorites(userId: string, slugs: string[]) {
  if (!slugs.length) return
  const { error } = await supabase
    .from('favorites')
    .upsert(
      slugs.map((product_slug) => ({ user_id: userId, product_slug })),
      { onConflict: 'user_id,product_slug' },
    )
  fail(error)
}

export async function removeFavorite(userId: string, slug: string) {
  const { error } = await supabase.from('favorites').delete().eq('user_id', userId).eq('product_slug', slug)
  fail(error)
}

// ---------------------------------------------------------------------------
// Orders

/** Newest orders first. Capped so an admin sign-in never downloads the whole
 *  order history with every line item attached. */
export async function loadOrders(limit = 200): Promise<Order[]> {
  const { data, error } = await supabase
    .from('orders')
    .select('*, order_items(*)')
    .order('created_at', { ascending: false })
    .limit(limit)
  fail(error)
  return (data ?? []).map((row) => toOrder(row as OrderRow))
}

export type CreateOrderInput = {
  items: { slug: string; edition: Edition; frame: string; quantity: number }[]
  customer: Record<string, string>
  paymentMethod: string
  paymentLabel: string
  shippingMethod: 'standard' | 'express'
  notes?: string
}

/** Prices, totals and payment status are decided by the database, never here. */
export async function createOrder(input: CreateOrderInput) {
  const { data, error } = await supabase.rpc('create_order', {
    p_items: input.items,
    p_customer: input.customer,
    p_payment_method: input.paymentMethod,
    p_payment_label: input.paymentLabel,
    p_shipping_method: input.shippingMethod,
    p_notes: input.notes ?? null,
  })
  if (error) return { ok: false as const, error: error.message }
  const payload = data as { id?: string; reference?: string; totals?: { subtotal: number; shipping: number; tax: number; total: number } } | null
  if (!payload?.reference || !payload.totals) return { ok: false as const, error: 'The order could not be confirmed.' }
  return { ok: true as const, data: { id: payload.reference, totals: payload.totals } }
}

export async function updateOrderStatus(reference: string, status: OrderStatus) {
  const { error } = await supabase.from('orders').update({ status }).eq('reference', reference)
  fail(error)
}

// ---------------------------------------------------------------------------
// Reviews

export async function loadReviews(): Promise<Review[]> {
  const { data, error } = await supabase.from('reviews').select('id, product_slug, author_name, rating, body, created_at').order('created_at', { ascending: false })
  fail(error)
  return (data ?? []).map((row) => ({
    id: row.id,
    productSlug: row.product_slug,
    author: row.author_name,
    rating: row.rating,
    body: row.body,
    createdAt: row.created_at,
  }))
}

export async function saveReview(input: { productSlug: string; userId: string; author: string; rating: number; body: string }) {
  const { error } = await supabase.from('reviews').upsert(
    {
      product_slug: input.productSlug,
      user_id: input.userId,
      author_name: input.author,
      rating: input.rating,
      body: input.body,
    },
    { onConflict: 'product_slug,user_id' },
  )
  fail(error)
}

// ---------------------------------------------------------------------------
// Profiles (admin)

type ProfileSource = { id: string; email?: string | null; user_metadata?: Record<string, unknown> }

/** Idempotently create the profile row for the signed-in user (if missing).
 *  Used because profiles are no longer auto-created by an auth.users trigger.
 *  Pass the session user where you already have it to skip a /auth/v1/user call. */
export async function ensureProfile(authUser?: ProfileSource): Promise<void> {
  const source = authUser ?? (await supabase.auth.getUser()).data.user
  if (!source) return
  const authUserResolved = source
  const fullName =
    (authUserResolved.user_metadata?.full_name as string | undefined) ||
    authUserResolved.email?.split('@')[0] ||
    'Collector'
  const { error } = await supabase
    .from('profiles')
    .upsert(
      {
        id: authUserResolved.id,
        full_name: fullName,
        email: authUserResolved.email ?? `${authUserResolved.id}@collector.local`,
        role: 'customer',
      },
      { onConflict: 'id', ignoreDuplicates: true },
    )
  if (error) throw new Error(error.message)
}

export async function loadProfile(id: string): Promise<ProfileRow | null> {
  const { data, error } = await supabase.from('profiles').select('id, full_name, email, role, created_at').eq('id', id).maybeSingle()
  if (error) return null
  return (data as ProfileRow | null) ?? null
}

export async function loadProfiles(): Promise<ProfileRow[]> {
  const { data, error } = await supabase.from('profiles').select('id, full_name, email, role, created_at').order('created_at', { ascending: false })
  fail(error)
  return (data ?? []) as ProfileRow[]
}

export async function updateProfile(id: string, patch: { full_name?: string; email?: string }) {
  const { error } = await supabase.from('profiles').update(patch).eq('id', id)
  fail(error)
}

export async function deleteProfile(email: string) {
  const { error } = await supabase.from('profiles').delete().eq('email', email.toLowerCase())
  fail(error)
}

// ---------------------------------------------------------------------------
// Storage

/** Downscale + re-encode, then store the painting in the public paintings bucket. */
export async function uploadPaintingImage(file: File): Promise<string> {
  const { fileToDataUrl } = await import('./image')
  const dataUrl = await fileToDataUrl(file)
  const blob = await (await fetch(dataUrl)).blob()
  const path = `${new Date().toISOString().slice(0, 10)}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.jpg`
  const { error } = await supabase.storage.from(PAINTINGS_BUCKET).upload(path, blob, { contentType: 'image/jpeg', upsert: false })
  if (error) throw new Error(error.message)
  return supabase.storage.from(PAINTINGS_BUCKET).getPublicUrl(path).data.publicUrl
}
