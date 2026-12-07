import {
  ArrowDown,
  ArrowUp,
  BarChart3,
  Check,
  ExternalLink,
  KeyRound,
  LayoutDashboard,
  LogOut,
  Pencil,
  Plus,
  Settings as SettingsIcon,
  Trash2,
  Upload,
  Users,
  X,
} from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router'

import {
  AVAILABILITIES,
  DEMO_ORDERS,
  ORIENTATIONS,
  SIZES,
  type Artist,
  type Artwork,
  type Availability,
  type Collection,
  type CollectionId,
  type Orientation,
  type Settings as SiteSettings,
  type Size,
} from '../data'
import { cx } from '../lib/cx'
import { moneyExact } from '../lib/format'
import { uploadPaintingImage } from '../lib/db'
import { useStore, type OrderStatus } from '../lib/store'
import { useDocumentTitle } from '../lib/useDocumentTitle'
import { ArtistPortrait } from '../components/art/Media'
import { Button, ButtonLink, IconButton } from '../components/Button'
import { Field, Input, Select, Textarea } from '../components/Field'
import { Modal } from '../components/Overlay'
import { Badge, PageHeader } from '../components/Primitives'
import { useToast } from '../components/Toast'

const STATUSES: OrderStatus[] = ['Confirmed', 'In studio', 'Shipped', 'Delivered', 'Cancelled']

const slugify = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60)

const imageLabel = (src: string) => (src.startsWith('data:') ? 'Uploaded image' : src.replace('/images/art/', ''))

function AdminGate() {
  const { signInAdmin, resetAdminLogin } = useStore()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [confirmReset, setConfirmReset] = useState(false)

  async function submit(e: FormEvent) {
    e.preventDefault()
    setNotice('')
    setError('')
    const res = await signInAdmin(email, password, remember)
    if (!res.ok) setError(res.error ?? 'Could not sign in.')
  }

  function resetLogin() {
    resetAdminLogin()
    setPassword('')
    setError('')
    setConfirmReset(false)
    setNotice('Studio session cleared. Sign in with an account whose profile role is admin.')
  }

  return (
    <div className="container-page py-16 md:py-24">
      <div className="mx-auto grid max-w-3xl overflow-hidden border border-line bg-surface md:grid-cols-[0.9fr_1.1fr]">
        <div className="bg-onyx p-8 text-white">
          <p className="eyebrow text-gold">Artora studio</p>
          <h1 className="mt-4 font-display text-[34px] leading-none">The control room.</h1>
          <p className="mt-4 text-[13px] leading-relaxed text-white/55">
            Manage paintings, artists, collections, orders and the storefront itself. Your session stays signed in on this device, and every change appears on the customer pages immediately.
          </p>
          <div className="mt-8 space-y-2 text-[11px] tracking-[0.08em] text-white/40">
            <p>Studio accounts are managed by Supabase Authentication.</p>
            <p>Sign in with an account whose profile role is admin.</p>
          </div>
          <p className="mt-6 text-[11px] leading-relaxed text-white/35">Change the email or password from Settings after you sign in.</p>
        </div>
        <form onSubmit={submit} className="flex flex-col gap-5 p-8">
          <div>
            <p className="eyebrow text-gold-ink">Studio access</p>
            <h2 className="mt-2 font-display text-[28px] leading-none">Sign in</h2>
          </div>
          <Field label="Studio email">
            {(p) => <Input {...p} type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" />}
          </Field>
          <Field label="Password">
            {(p) => <Input {...p} type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" placeholder="Studio password" />}
          </Field>
          <label className="flex items-center gap-2.5 text-[12px] text-muted">
            <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="size-4 accent-[var(--color-ink)]" />
            Keep this studio signed in for 30 days
          </label>
          {error && <p role="alert" className="text-[12px] text-danger">{error}</p>}
          {notice && <p role="status" className="text-[12px] text-success">{notice}</p>}
          <Button type="submit" size="lg" loading={false}>
            Enter the studio
          </Button>
          {confirmReset ? (
            <div className="flex flex-wrap items-center justify-between gap-2 border border-line bg-canvas-2/50 px-3 py-2 text-[11px] text-muted">
              <span>Sign out of the current studio session?</span>
              <span className="flex items-center gap-3">
                <button type="button" onClick={resetLogin} className="tracking-[0.1em] uppercase text-danger hover:underline">
                  Reset
                </button>
                <button type="button" onClick={() => setConfirmReset(false)} className="tracking-[0.1em] uppercase hover:text-ink">
                  Cancel
                </button>
              </span>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="text-center text-[10px] tracking-[0.12em] uppercase text-muted hover:text-ink"
            >
              Locked out? Reset the studio login
            </button>
          )}
          <Link to="/" className="mt-1 text-center text-[11px] tracking-[0.12em] uppercase text-muted hover:text-ink">
            Back to the gallery
          </Link>
        </form>
      </div>
    </div>
  )
}

/** Image field shared by the painting and collection forms. */
function ImagePicker({ value, onChange, images }: { value: string; onChange: (src: string) => void; images: string[] }) {
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')

  async function upload(file?: File | null) {
    if (!file) return
    setError('')
    setUploading(true)
    try {
      onChange(await uploadPaintingImage(file))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not use that image.')
    } finally {
      setUploading(false)
    }
  }

  const isUpload = value.startsWith('data:')
  const options = Array.from(new Set(images))

  return (
    <div className="flex flex-col gap-3 border border-line bg-canvas-2/40 p-3">
      <div className="flex gap-3">
        <div className="w-24 shrink-0 overflow-hidden bg-sand">
          {value ? (
            <img src={value} alt="Selected artwork" className="aspect-[4/5] w-full object-cover" />
          ) : (
            <div className="flex aspect-[4/5] items-center justify-center px-2 text-center text-[10px] text-muted">No image</div>
          )}
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <label className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 border border-line-strong bg-surface px-3 text-[10px] tracking-[0.12em] uppercase transition-colors hover:border-ink">
            <Upload className="size-3.5" strokeWidth={1.4} />
            {uploading ? 'Preparing…' : 'Upload from device'}
            <input
              type="file"
              accept="image/*"
              className="sr-only"
              disabled={uploading}
              onChange={(e) => {
                void upload(e.target.files?.[0])
                e.target.value = ''
              }}
            />
          </label>
          <Input
            value={isUpload ? '' : value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="Or paste an image URL"
            aria-label="Image URL"
            className="h-10 text-[12px]"
          />
        </div>
      </div>
      <Select
        value={isUpload ? '' : value}
        onChange={(e) => {
          if (e.target.value) onChange(e.target.value)
        }}
        aria-label="Reuse a gallery image"
        className="h-10 text-[12px]"
      >
        <option value="">Reuse a gallery image…</option>
        {options.map((src) => (
          <option key={src} value={src}>
            {imageLabel(src)}
          </option>
        ))}
      </Select>
      <p className="text-[10px] leading-relaxed text-faint">
        Uploads are resized to 1400px and stored in the Supabase paintings bucket. They show on the storefront right away.
      </p>
      {error && <p className="text-[11px] text-danger">{error}</p>}
    </div>
  )
}

function ArtworkForm({
  initial,
  onClose,
  existingSlugs,
  images,
}: {
  initial?: Artwork
  onClose: () => void
  existingSlugs: string[]
  images: string[]
}) {
  const { artists, collections, saveArtwork } = useStore()
  const toast = useToast()
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [f, setF] = useState({
    title: initial?.title ?? '',
    artist: initial?.artist ?? artists[0]?.slug ?? '',
    collection: (initial?.collection ?? collections[0]?.id ?? 'abstract') as CollectionId,
    price: initial ? String(initial.price) : '',
    printPrice: initial ? String(initial.printPrice) : '',
    printStock: initial ? String(initial.printStock) : '40',
    editionSize: initial ? String(initial.editionSize) : '50',
    style: initial?.style ?? '',
    medium: initial?.medium ?? '',
    dimensions: initial?.dimensions ?? '',
    size: (initial?.size ?? 'Medium') as Size,
    orientation: (initial?.orientation ?? 'Portrait') as Orientation,
    availability: (initial?.availability ?? 'In stock') as Availability,
    year: String(initial?.year ?? new Date().getFullYear()),
    description: initial?.description ?? '',
    image: initial?.image ?? images[0] ?? '/images/art/warm-silence.jpg',
    limited: initial?.limited ?? false,
    exclusive: initial?.exclusive ?? false,
    bestseller: initial?.bestseller ?? false,
    newArrival: initial?.newArrival ?? true,
  })

  async function save(e: FormEvent) {
    e.preventDefault()
    setError('')
    if (f.title.trim().length < 2) return setError('Add a painting title.')
    if (Number(f.price) <= 0) return setError('Add an original price greater than zero.')
    if (!f.dimensions.trim()) return setError('Add the dimensions.')
    if (!f.image.trim()) return setError('Choose or upload an artwork image.')
    let slug = initial?.slug ?? slugify(f.title)
    if (!initial) {
      let n = 2
      while (existingSlugs.includes(slug)) slug = `${slugify(f.title)}-${n++}`
    }
    const artwork: Artwork = {
      ...(initial ?? {
        colors: ['Neutral' as const],
        palette: ['#EFE6D5', '#D8C3A0', '#B08A4A', '#F7F3EA'],
        rating: 5,
        reviewCount: 0,
        details: ['One-of-one original', 'Signed by the artist', 'Certificate of authenticity included'],
        story: f.description,
      }),
      slug,
      title: f.title.trim(),
      artist: f.artist,
      collection: f.collection,
      collections: initial ? Array.from(new Set([...initial.collections, f.collection])) : [f.collection],
      price: Number(f.price),
      printPrice: Number(f.printPrice) || 0,
      printStock: Math.max(0, Number(f.printStock) || 0),
      editionSize: Math.max(1, Number(f.editionSize) || 1),
      style: f.style.trim() || 'Contemporary',
      medium: f.medium.trim() || 'Oil on canvas',
      materials: f.medium.trim() || 'Oil on stretched canvas',
      dimensions: f.dimensions.trim(),
      size: f.size,
      orientation: f.orientation,
      availability: f.availability,
      year: Number(f.year) || new Date().getFullYear(),
      description: f.description.trim(),
      image: f.image.trim(),
      imageAlt: f.title.trim(),
      limited: f.limited,
      exclusive: f.exclusive,
      bestseller: f.bestseller,
      newArrival: f.newArrival,
    }
    setSaving(true)
    const saved = await saveArtwork(artwork)
    setSaving(false)
    if (!saved.ok) return setError(saved.error ?? 'The painting could not be saved.')
    toast(initial ? 'Painting updated' : 'Painting added to the gallery')
    onClose()
  }

  return (
    <form onSubmit={save} className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Title">
          {(p) => <Input {...p} value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} placeholder="Warm Silence" />}
        </Field>
        <Field label="Artist">
          {(p) => (
            <Select {...p} value={f.artist} onChange={(e) => setF({ ...f, artist: e.target.value })}>
              {artists.map((a) => (
                <option key={a.slug} value={a.slug}>
                  {a.name}
                </option>
              ))}
            </Select>
          )}
        </Field>
        <Field label="Collection">
          {(p) => (
            <Select {...p} value={f.collection} onChange={(e) => setF({ ...f, collection: e.target.value as CollectionId })}>
              {collections.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Select>
          )}
        </Field>
        <Field label="Year">
          {(p) => <Input {...p} type="number" value={f.year} onChange={(e) => setF({ ...f, year: e.target.value })} />}
        </Field>
        <Field label="Original price (USD)">
          {(p) => <Input {...p} type="number" min={0} value={f.price} onChange={(e) => setF({ ...f, price: e.target.value })} placeholder="4800" />}
        </Field>
        <Field label="Print price (USD)">
          {(p) => <Input {...p} type="number" min={0} value={f.printPrice} onChange={(e) => setF({ ...f, printPrice: e.target.value })} placeholder="220" />}
        </Field>
        <Field label="Print stock">
          {(p) => <Input {...p} type="number" min={0} value={f.printStock} onChange={(e) => setF({ ...f, printStock: e.target.value })} />}
        </Field>
        <Field label="Edition size">
          {(p) => <Input {...p} type="number" min={1} value={f.editionSize} onChange={(e) => setF({ ...f, editionSize: e.target.value })} />}
        </Field>
        <Field label="Style">
          {(p) => <Input {...p} value={f.style} onChange={(e) => setF({ ...f, style: e.target.value })} placeholder="Abstract expressionism" />}
        </Field>
        <Field label="Medium">
          {(p) => <Input {...p} value={f.medium} onChange={(e) => setF({ ...f, medium: e.target.value })} placeholder="Oil on canvas" />}
        </Field>
        <Field label="Dimensions">
          {(p) => <Input {...p} value={f.dimensions} onChange={(e) => setF({ ...f, dimensions: e.target.value })} placeholder="36 × 48 in" />}
        </Field>
        <Field label="Availability">
          {(p) => (
            <Select {...p} value={f.availability} onChange={(e) => setF({ ...f, availability: e.target.value as Availability })}>
              {AVAILABILITIES.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </Select>
          )}
        </Field>
        <Field label="Size">
          {(p) => (
            <Select {...p} value={f.size} onChange={(e) => setF({ ...f, size: e.target.value as Size })}>
              {SIZES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </Select>
          )}
        </Field>
        <Field label="Orientation">
          {(p) => (
            <Select {...p} value={f.orientation} onChange={(e) => setF({ ...f, orientation: e.target.value as Orientation })}>
              {ORIENTATIONS.map((o) => (
                <option key={o} value={o}>
                  {o}
                </option>
              ))}
            </Select>
          )}
        </Field>
      </div>
      <Field label="Artwork image" hint="Upload a new file, paste a link, or reuse an image already in the gallery.">
        {() => <ImagePicker value={f.image} onChange={(src) => setF({ ...f, image: src })} images={images} />}
      </Field>
      <Field label="Description">
        {(p) => <Textarea {...p} rows={4} value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} placeholder="A luminous abstract in ivory, sand and soft gold…" />}
      </Field>
      <div className="flex flex-wrap gap-5 pt-1">
        {([
          ['limited', 'Limited edition'],
          ['exclusive', 'Exclusive to Artora'],
          ['bestseller', 'Best-selling'],
          ['newArrival', 'New arrival'],
        ] as const).map(([key, label]) => (
          <label key={key} className="flex items-center gap-2 text-[12px]">
            <input type="checkbox" checked={f[key]} onChange={(e) => setF({ ...f, [key]: e.target.checked })} className="size-4 accent-[var(--color-ink)]" />
            {label}
          </label>
        ))}
      </div>
      {error && <p role="alert" className="text-[12px] text-danger">{error}</p>}
      <div className="mt-2 flex justify-end gap-2 border-t border-line pt-4">
        <Button type="button" variant="ghost" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" disabled={saving}>
          {saving ? 'Saving…' : initial ? 'Save changes' : 'Add painting'}
        </Button>
      </div>
    </form>
  )
}

function ArtistForm({ initial, onClose }: { initial?: Artist; onClose: () => void }) {
  const { saveArtist, artists } = useStore()
  const toast = useToast()
  const [error, setError] = useState('')
  const [f, setF] = useState({
    name: initial?.name ?? '',
    style: initial?.style ?? '',
    based: initial?.based ?? '',
    born: String(initial?.born ?? 1985),
    bio: initial?.bio ?? '',
    statement: initial?.statement ?? '',
    disciplines: (initial?.disciplines ?? []).join(', '),
  })

  function save(e: FormEvent) {
    e.preventDefault()
    if (f.name.trim().length < 2) return setError('Add the artist’s name.')
    let slug = initial?.slug ?? slugify(f.name)
    if (!initial) {
      let n = 2
      while (artists.some((a) => a.slug === slug)) slug = `${slugify(f.name)}-${n++}`
    }
    saveArtist({
      slug,
      name: f.name.trim(),
      style: f.style.trim() || 'Contemporary',
      based: f.based.trim() || 'Studio artist',
      born: Number(f.born) || 1985,
      bio: f.bio.trim(),
      statement: f.statement.trim(),
      disciplines: f.disciplines.split(',').map((d) => d.trim()).filter(Boolean),
      portrait: initial?.portrait ?? ['#E9DCC6', '#B08A4A'],
    })
    toast(initial ? 'Artist updated' : 'Artist added')
    onClose()
  }

  return (
    <form onSubmit={save} className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Name">{(p) => <Input {...p} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />}</Field>
        <Field label="Art style">{(p) => <Input {...p} value={f.style} onChange={(e) => setF({ ...f, style: e.target.value })} placeholder="Abstract expressionism" />}</Field>
        <Field label="Based in">{(p) => <Input {...p} value={f.based} onChange={(e) => setF({ ...f, based: e.target.value })} placeholder="Lisbon, Portugal" />}</Field>
        <Field label="Year born">{(p) => <Input {...p} type="number" value={f.born} onChange={(e) => setF({ ...f, born: e.target.value })} />}</Field>
      </div>
      <Field label="Disciplines" hint="Comma separated.">{(p) => <Input {...p} value={f.disciplines} onChange={(e) => setF({ ...f, disciplines: e.target.value })} placeholder="Oil, Cold wax, Canvas" />}</Field>
      <Field label="Biography">{(p) => <Textarea {...p} rows={3} value={f.bio} onChange={(e) => setF({ ...f, bio: e.target.value })} />}</Field>
      <Field label="Artist statement">{(p) => <Textarea {...p} rows={3} value={f.statement} onChange={(e) => setF({ ...f, statement: e.target.value })} />}</Field>
      {error && <p role="alert" className="text-[12px] text-danger">{error}</p>}
      <div className="flex justify-end gap-2 border-t border-line pt-4">
        <Button type="button" variant="ghost" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit">{initial ? 'Save artist' : 'Add artist'}</Button>
      </div>
    </form>
  )
}

function CollectionForm({ initial, onClose, existingIds, images }: { initial?: Collection; onClose: () => void; existingIds: string[]; images: string[] }) {
  const { saveCollection } = useStore()
  const toast = useToast()
  const [error, setError] = useState('')
  const [f, setF] = useState({
    name: initial?.name ?? '',
    short: initial?.short ?? '',
    blurb: initial?.blurb ?? '',
    description: initial?.description ?? '',
    image: initial?.image ?? images[0] ?? '/images/art/warm-silence.jpg',
  })

  function save(e: FormEvent) {
    e.preventDefault()
    if (f.name.trim().length < 2) return setError('Add a collection name.')
    let id = initial?.id ?? slugify(f.name)
    if (!initial) {
      let n = 2
      while (existingIds.includes(id)) id = `${slugify(f.name)}-${n++}`
    }
    saveCollection({
      id,
      name: f.name.trim(),
      short: f.short.trim() || f.name.trim(),
      blurb: f.blurb.trim(),
      description: f.description.trim(),
      image: f.image.trim() || images[0],
    })
    toast(initial ? 'Collection updated' : 'Collection added')
    onClose()
  }

  return (
    <form onSubmit={save} className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Name">{(p) => <Input {...p} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} placeholder="Still Life" />}</Field>
        <Field label="Short label" hint="Used on cards and filters.">{(p) => <Input {...p} value={f.short} onChange={(e) => setF({ ...f, short: e.target.value })} placeholder="Still life" />}</Field>
      </div>
      <Field label="Short line">{(p) => <Input {...p} value={f.blurb} onChange={(e) => setF({ ...f, blurb: e.target.value })} placeholder="Objects, light and quiet attention." />}</Field>
      <Field label="Description">{(p) => <Textarea {...p} rows={4} value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} />}</Field>
      <Field label="Collection image">
        {() => <ImagePicker value={f.image} onChange={(src) => setF({ ...f, image: src })} images={images} />}
      </Field>
      {error && <p role="alert" className="text-[12px] text-danger">{error}</p>}
      <div className="flex justify-end gap-2 border-t border-line pt-4">
        <Button type="button" variant="ghost" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit">{initial ? 'Save collection' : 'Add collection'}</Button>
      </div>
    </form>
  )
}

function SettingsPanel({ images }: { images: string[] }) {
  const { settings, saveSettings, artworks, user, updateAdminAccount } = useStore()
  const toast = useToast()
  const [f, setF] = useState<SiteSettings>(settings)
  const [creds, setCreds] = useState({ current: '', email: user?.email ?? '', password: '', confirm: '' })
  const [credError, setCredError] = useState('')

  useEffect(() => setF(settings), [settings])

  function saveContent(e: FormEvent) {
    e.preventDefault()
    saveSettings({ ...f, heroBody: f.heroBody.trim(), tagline: f.tagline.trim() })
    toast('Storefront updated')
  }

  async function saveCredentials(e: FormEvent) {
    e.preventDefault()
    setCredError('')
    if (creds.password && creds.password !== creds.confirm) return setCredError('The new passwords do not match.')
    const res = await updateAdminAccount(creds.current, creds.email, creds.password)
    if (!res.ok) return setCredError(res.error ?? 'Could not update the studio login.')
    setCreds({ current: '', email: creds.email.trim().toLowerCase(), password: '', confirm: '' })
    toast('Studio login updated')
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1.35fr_0.65fr]">
      <form onSubmit={saveContent} className="border border-line bg-surface p-5 md:p-6">
        <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2 border-b border-line pb-3">
          <h2 className="font-display text-[24px]">Storefront content</h2>
          <p className="text-[10px] tracking-[0.14em] uppercase text-muted">Shown to every visitor</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Hero eyebrow">{(p) => <Input {...p} value={f.heroEyebrow} onChange={(e) => setF({ ...f, heroEyebrow: e.target.value })} />}</Field>
          <Field label="Hero image" hint="The large painting in the homepage hero.">
            {(p) => (
              <Select {...p} value={f.heroSlug} onChange={(e) => setF({ ...f, heroSlug: e.target.value })}>
                {artworks.map((a) => (
                  <option key={a.slug} value={a.slug}>
                    {a.title}
                  </option>
                ))}
              </Select>
            )}
          </Field>
          <Field label="Hero title">{(p) => <Input {...p} value={f.heroTitle} onChange={(e) => setF({ ...f, heroTitle: e.target.value })} />}</Field>
          <Field label="Hero title accent" hint="The italic gold line.">{(p) => <Input {...p} value={f.heroTitleAccent} onChange={(e) => setF({ ...f, heroTitleAccent: e.target.value })} />}</Field>
        </div>
        <div className="mt-4">
          <Field label="Hero paragraph">{(p) => <Textarea {...p} rows={3} value={f.heroBody} onChange={(e) => setF({ ...f, heroBody: e.target.value })} />}</Field>
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field label="Limited editions title">{(p) => <Input {...p} value={f.limitedTitle} onChange={(e) => setF({ ...f, limitedTitle: e.target.value })} />}</Field>
          <Field label="Newsletter title">{(p) => <Input {...p} value={f.newsletterTitle} onChange={(e) => setF({ ...f, newsletterTitle: e.target.value })} />}</Field>
        </div>
        <div className="mt-4 grid gap-4">
          <Field label="Limited editions paragraph">{(p) => <Textarea {...p} rows={2} value={f.limitedBody} onChange={(e) => setF({ ...f, limitedBody: e.target.value })} />}</Field>
          <Field label="Newsletter paragraph">{(p) => <Textarea {...p} rows={2} value={f.newsletterBody} onChange={(e) => setF({ ...f, newsletterBody: e.target.value })} />}</Field>
        </div>
        <div className="mt-5 border-t border-line pt-5">
          <p className="eyebrow mb-3 text-gold-ink">Studio details</p>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Tagline">{(p) => <Input {...p} value={f.tagline} onChange={(e) => setF({ ...f, tagline: e.target.value })} />}</Field>
            <Field label="Email">{(p) => <Input {...p} type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />}</Field>
            <Field label="Phone">{(p) => <Input {...p} value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} />}</Field>
            <Field label="Hours">{(p) => <Input {...p} value={f.hours} onChange={(e) => setF({ ...f, hours: e.target.value })} />}</Field>
          </div>
          <div className="mt-4">
            <Field label="Address">{(p) => <Input {...p} value={f.address} onChange={(e) => setF({ ...f, address: e.target.value })} />}</Field>
          </div>
        </div>
        <div className="mt-5 flex flex-wrap items-center justify-end gap-3 border-t border-line pt-4">
          <Button type="button" variant="ghost" onClick={() => setF(settings)}>
            Discard changes
          </Button>
          <Button type="submit">Save storefront</Button>
        </div>
      </form>

      <div className="flex flex-col gap-6">
        <form onSubmit={saveCredentials} className="border border-line bg-surface p-5 md:p-6">
          <div className="mb-4 flex items-center gap-2 border-b border-line pb-3">
            <KeyRound className="size-4 text-gold-ink" strokeWidth={1.4} />
            <h2 className="font-display text-[24px]">Studio login</h2>
          </div>
          <p className="text-[12px] leading-relaxed text-muted">Change the email and password used for this dashboard. You stay signed in after saving.</p>
          <div className="mt-4 flex flex-col gap-4">
            <Field label="Studio email">{(p) => <Input {...p} type="email" value={creds.email} onChange={(e) => setCreds({ ...creds, email: e.target.value })} autoComplete="username" />}</Field>
            <Field label="Current password">{(p) => <Input {...p} type="password" value={creds.current} onChange={(e) => setCreds({ ...creds, current: e.target.value })} autoComplete="current-password" />}</Field>
            <Field label="New password" hint="Leave blank to keep the current one.">
              {(p) => <Input {...p} type="password" value={creds.password} onChange={(e) => setCreds({ ...creds, password: e.target.value })} autoComplete="new-password" />}
            </Field>
            <Field label="Confirm new password">{(p) => <Input {...p} type="password" value={creds.confirm} onChange={(e) => setCreds({ ...creds, confirm: e.target.value })} autoComplete="new-password" />}</Field>
          </div>
          {credError && <p role="alert" className="mt-3 text-[12px] text-danger">{credError}</p>}
          <Button type="submit" className="mt-4 w-full">Update studio login</Button>
        </form>

        <div className="border border-line bg-canvas-2/50 p-5 md:p-6">
          <p className="eyebrow mb-3 text-gold-ink">Reference</p>
          <ul className="flex flex-col gap-2 text-[12px] leading-relaxed text-muted">
            <li>· Paintings, artists and collections save as you go.</li>
            <li>· Move paintings up or down to set their shop order.</li>
            <li>· Uploaded images are stored in Supabase Storage.</li>
            <li>· Use “View storefront” to check your changes live.</li>
          </ul>
          <p className="mt-4 text-[11px] leading-relaxed text-faint">
            Images used in galleries: {images.length}
          </p>
        </div>
      </div>
    </div>
  )
}

export function Admin() {
  useDocumentTitle('Studio dashboard — Artora')
  return <AdminBody />
}

function AdminBody() {
  const {
    isAdmin,
    user,
    catalogueError,
    signOutAdmin,
    artworks,
    artists,
    collections,
    orders,
    accounts,
    deleteAccount,
    deleteArtwork,
    deleteArtist,
    deleteCollection,
    moveArtwork,
    updateOrderStatus,
    resetCatalogue,
  } = useStore()
  const toast = useToast()
  const [tab, setTab] = useState<'overview' | 'paintings' | 'artists' | 'orders' | 'customers' | 'categories' | 'settings'>('overview')
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Artwork | undefined>()
  const [artistFormOpen, setArtistFormOpen] = useState(false)
  const [editingArtist, setEditingArtist] = useState<Artist | undefined>()
  const [collectionFormOpen, setCollectionFormOpen] = useState(false)
  const [editingCollection, setEditingCollection] = useState<Collection | undefined>()
  const [confirmSlug, setConfirmSlug] = useState<string>()
  const [confirmArtist, setConfirmArtist] = useState<string>()
  const [confirmCollection, setConfirmCollection] = useState<string>()
  const [confirmAccount, setConfirmAccount] = useState<string>()

  if (!isAdmin) return <AdminGate />

  const images = Array.from(new Set(artworks.map((a) => a.image)))
  const allOrders = [
    ...orders.map((o) => ({ id: o.id, date: o.createdAt.slice(0, 10), customer: o.customer.name, email: o.customer.email, city: `${o.customer.city}, ${o.customer.state}`, items: o.lines.reduce((s, l) => s + l.qty, 0), total: o.totals.total, status: o.status, real: true })),
    ...DEMO_ORDERS.map((o) => ({ id: o.id, date: o.date, customer: o.customer, email: o.email, city: o.city, items: o.items, total: o.total, status: o.status as OrderStatus, real: false })),
  ].sort((a, b) => b.date.localeCompare(a.date))

  const revenue = allOrders.filter((o) => o.status !== 'Cancelled').reduce((s, o) => s + o.total, 0)
  // The customers list is real data only: one row per account in public.profiles
  // and per buyer in public.orders, each with the paintings from order_items.
  // The demo orders stay in the overview/orders tabs where they are labelled.
  type Purchase = { title: string; edition: string; qty: number; date: string; orderId: string }
  type CustomerRow = { name: string; email: string; city: string; orders: number; spent: number; account: boolean; joinedAt?: string; purchases: Purchase[] }
  const customerMap = new Map<string, CustomerRow>()
  for (const a of accounts) {
    customerMap.set(a.email.toLowerCase(), { name: a.name, email: a.email, city: '—', orders: 0, spent: 0, account: true, joinedAt: a.joinedAt, purchases: [] })
  }
  for (const o of orders) {
    const key = o.customer.email.toLowerCase()
    const entry: CustomerRow =
      customerMap.get(key) ?? { name: o.customer.name, email: o.customer.email, city: '—', orders: 0, spent: 0, account: false, joinedAt: undefined, purchases: [] }
    entry.orders += 1
    entry.spent += o.totals.total
    if (entry.city === '—') entry.city = `${o.customer.city}, ${o.customer.state}`
    for (const line of o.lines) {
      entry.purchases.push({ title: line.title, edition: line.edition, qty: line.qty, date: o.createdAt.slice(0, 10), orderId: o.id })
    }
    customerMap.set(key, entry)
  }
  const customers = [...customerMap.values()].sort((a, b) => b.spent - a.spent)

  const tabs = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'paintings', label: 'Paintings', icon: BarChart3 },
    { id: 'artists', label: 'Artists', icon: Users },
    { id: 'orders', label: 'Orders', icon: Check },
    { id: 'customers', label: 'Customers', icon: Users },
    { id: 'categories', label: 'Collections', icon: BarChart3 },
    { id: 'settings', label: 'Settings', icon: SettingsIcon },
  ] as const

  return (
    <>
      <PageHeader eyebrow="Studio dashboard" title="Artora control room" body="Manage the gallery and the storefront from one place. Everything you change here appears on the customer pages immediately.">
        <div className="flex flex-wrap gap-2">
          <ButtonLink to="/" variant="outline" size="sm" icon={<ExternalLink className="size-3.5" />}>
            View storefront
          </ButtonLink>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              resetCatalogue()
              toast('Catalogue reloaded from Supabase')
            }}
          >
            Reload catalogue
          </Button>
          <Button variant="ghost" size="sm" icon={<LogOut className="size-3.5" />} onClick={signOutAdmin}>
            Sign out
          </Button>
        </div>
      </PageHeader>

      <div className="container-page py-8 md:py-10">
        <div className="mb-6 flex flex-wrap items-center gap-x-3 gap-y-2 border border-line bg-surface px-4 py-3 text-[11px] text-muted">
          <Badge tone="success">Session active</Badge>
          <span className="text-ink">{user?.email}</span>
          <span>· Supabase authenticated session</span>
          <span className="ml-auto flex items-center gap-1.5">
            <Check className="size-3.5 text-success" strokeWidth={1.6} /> Changes publish live
          </span>
        </div>

        {catalogueError && (
          <div role="alert" className="mb-6 border border-line bg-canvas-2/60 px-4 py-3 text-[12px] leading-relaxed text-danger">
            {catalogueError}
          </div>
        )}

        <div className="mb-8 flex gap-1 overflow-x-auto border-b border-line">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={cx(
                '-mb-px inline-flex shrink-0 items-center gap-2 border-b-2 px-4 py-3 text-[10px] font-medium tracking-[0.16em] uppercase transition-colors',
                tab === t.id ? 'border-gold text-ink' : 'border-transparent text-muted hover:text-ink',
              )}
            >
              <t.icon className="size-3.5" strokeWidth={1.4} />
              {t.label}
            </button>
          ))}
        </div>

        {tab === 'overview' && (
          <div className="flex flex-col gap-8">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { label: 'Paintings', value: String(artworks.length), note: `${artworks.filter((a) => a.availability !== 'Sold out').length} available` },
                { label: 'Orders', value: String(allOrders.length), note: `${orders.length} live in this browser` },
                { label: 'Revenue', value: moneyExact(revenue), note: 'Demo orders included' },
                { label: 'Customers', value: String(customers.length), note: `${accounts.length} signed-up accounts` },
              ].map((s) => (
                <div key={s.label} className="border border-line bg-surface p-5">
                  <p className="text-[10px] tracking-[0.16em] uppercase text-muted">{s.label}</p>
                  <p className="mt-2 font-display text-[32px] leading-none tabular">{s.value}</p>
                  <p className="mt-2 text-[11px] text-faint">{s.note}</p>
                </div>
              ))}
            </div>

            <div className="grid gap-6 lg:grid-cols-[1.4fr_0.6fr]">
              <div className="border border-line bg-surface">
                <div className="flex items-center justify-between border-b border-line px-5 py-4">
                  <h2 className="font-display text-[22px]">Recent orders</h2>
                  <button type="button" onClick={() => setTab('orders')} className="text-[10px] tracking-[0.14em] uppercase text-muted hover:text-ink">
                    View all
                  </button>
                </div>
                <ul className="divide-y divide-line">
                  {allOrders.slice(0, 6).map((o) => (
                    <li key={o.id} className="flex flex-wrap items-center justify-between gap-2 px-5 py-3.5">
                      <div className="min-w-0">
                        <p className="text-[12px] tracking-[0.06em]">
                          <span className="text-gold-ink tabular">{o.id}</span> · {o.customer}
                        </p>
                        <p className="text-[11px] text-muted">{o.date} · {o.items} {o.items === 1 ? 'work' : 'works'}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <Badge tone={o.status === 'Delivered' ? 'success' : o.status === 'Cancelled' ? 'danger' : 'gold'}>{o.status}</Badge>
                        <span className="text-[12px] tabular">{moneyExact(o.total)}</span>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="border border-line bg-canvas-2/50 p-5">
                <h2 className="font-display text-[22px]">Most collected</h2>
                <ul className="mt-4 flex flex-col gap-3">
                  {[...artworks].sort((a, b) => b.reviewCount - a.reviewCount).slice(0, 5).map((a) => (
                    <li key={a.slug} className="flex items-center gap-3">
                      <img src={a.image} alt={a.title} className="size-11 object-cover" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-display text-[16px] leading-tight">{a.title}</p>
                        <p className="text-[10px] text-muted">{a.reviewCount} collector notes</p>
                      </div>
                      <span className="text-[11px] text-muted tabular">{a.rating.toFixed(1)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}

        {tab === 'paintings' && (
          <div>
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-[26px]">{artworks.length} paintings</h2>
                <p className="mt-1 text-[11px] text-muted">Use the arrows to move a work up or down in the shop, home page sections and gallery order.</p>
              </div>
              <Button
                size="sm"
                icon={<Plus className="size-3.5" />}
                onClick={() => {
                  setEditing(undefined)
                  setFormOpen(true)
                }}
              >
                Add painting
              </Button>
            </div>
            <div className="overflow-x-auto border border-line bg-surface">
              <table className="w-full min-w-[820px] text-left text-[12px]">
                <thead className="border-b border-line text-[9px] tracking-[0.16em] uppercase text-muted">
                  <tr>
                    <th className="px-4 py-3 font-medium">Work</th>
                    <th className="px-4 py-3 font-medium">Collection</th>
                    <th className="px-4 py-3 font-medium">Price</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 text-right font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {artworks.map((a, i) => (
                    <tr key={a.slug} className="hover:bg-canvas-2/40">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <img src={a.image} alt={a.title} className="size-12 shrink-0 object-cover" />
                          <div>
                            <Link to={`/shop/${a.slug}`} className="font-display text-[16px] leading-tight hover:text-gold-ink">
                              {a.title}
                            </Link>
                            <p className="text-[10px] text-muted">{artists.find((x) => x.slug === a.artist)?.name ?? a.artist}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-muted">{collections.find((c) => c.id === a.collection)?.name ?? a.collection}</td>
                      <td className="px-4 py-3 tabular">{moneyExact(a.price)}</td>
                      <td className="px-4 py-3">
                        <Badge tone={a.availability === 'Sold out' ? 'danger' : a.availability === 'Made to order' ? 'gold' : 'success'}>{a.availability}</Badge>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1">
                          {i > 0 && (
                            <IconButton aria-label={`Move ${a.title} up`} size="sm" tone="bare" onClick={() => moveArtwork(a.slug, -1)}>
                              <ArrowUp className="size-3.5" strokeWidth={1.5} />
                            </IconButton>
                          )}
                          {i < artworks.length - 1 && (
                            <IconButton aria-label={`Move ${a.title} down`} size="sm" tone="bare" onClick={() => moveArtwork(a.slug, 1)}>
                              <ArrowDown className="size-3.5" strokeWidth={1.5} />
                            </IconButton>
                          )}
                          {confirmSlug === a.slug ? (
                            <>
                              <button type="button" onClick={() => { deleteArtwork(a.slug); setConfirmSlug(undefined); toast('Painting deleted') }} className="px-2 text-[10px] tracking-[0.1em] uppercase text-danger hover:underline">
                                Confirm
                              </button>
                              <button type="button" onClick={() => setConfirmSlug(undefined)} className="px-2" aria-label="Cancel delete">
                                <X className="size-3.5" />
                              </button>
                            </>
                          ) : (
                            <>
                              <IconButton aria-label={`Edit ${a.title}`} size="sm" tone="bare" onClick={() => { setEditing(a); setFormOpen(true) }}>
                                <Pencil className="size-3.5" strokeWidth={1.4} />
                              </IconButton>
                              <IconButton aria-label={`Delete ${a.title}`} size="sm" tone="bare" onClick={() => setConfirmSlug(a.slug)}>
                                <Trash2 className="size-3.5" strokeWidth={1.4} />
                              </IconButton>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'artists' && (
          <div>
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-[26px]">{artists.length} artists</h2>
              <Button size="sm" icon={<Plus className="size-3.5" />} onClick={() => { setEditingArtist(undefined); setArtistFormOpen(true) }}>
                Add artist
              </Button>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {artists.map((a) => {
                const works = artworks.filter((w) => w.artist === a.slug).length
                return (
                  <article key={a.slug} className="flex gap-4 border border-line bg-surface p-4">
                    <div className="w-20 shrink-0 overflow-hidden bg-sand">
                      <ArtistPortrait artist={a} className="aspect-[4/5]" />
                    </div>
                    <div className="flex min-w-0 flex-1 flex-col">
                      <p className="font-display text-[20px] leading-none">{a.name}</p>
                      <p className="mt-1 text-[10px] tracking-[0.1em] uppercase text-muted">{a.style}</p>
                      <p className="mt-1 text-[11px] text-muted">{works} works · b. {a.born}</p>
                      <div className="mt-auto flex items-center gap-1 pt-3">
                        <button type="button" onClick={() => { setEditingArtist(a); setArtistFormOpen(true) }} className="inline-flex items-center gap-1 text-[10px] tracking-[0.12em] uppercase text-muted hover:text-ink">
                          <Pencil className="size-3" /> Edit
                        </button>
                        <span className="text-line-strong">|</span>
                        {confirmArtist === a.slug ? (
                          <button type="button" onClick={() => { deleteArtist(a.slug); setConfirmArtist(undefined); toast('Artist removed') }} className="text-[10px] tracking-[0.12em] uppercase text-danger hover:underline">
                            Confirm
                          </button>
                        ) : (
                          <button type="button" onClick={() => setConfirmArtist(a.slug)} className="inline-flex items-center gap-1 text-[10px] tracking-[0.12em] uppercase text-muted hover:text-danger">
                            <Trash2 className="size-3" /> Delete
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                )
              })}
            </div>
          </div>
        )}

        {tab === 'orders' && (
          <div>
            <div className="mb-5 flex flex-wrap items-baseline justify-between gap-3">
              <h2 className="font-display text-[26px]">{allOrders.length} orders</h2>
              <p className="text-[10px] tracking-[0.14em] uppercase text-muted">Demo orders are read-only · client orders are saved in this browser</p>
            </div>
            <div className="overflow-x-auto border border-line bg-surface">
              <table className="w-full min-w-[760px] text-left text-[12px]">
                <thead className="border-b border-line text-[9px] tracking-[0.16em] uppercase text-muted">
                  <tr>
                    <th className="px-4 py-3 font-medium">Order</th>
                    <th className="px-4 py-3 font-medium">Date</th>
                    <th className="px-4 py-3 font-medium">Customer</th>
                    <th className="px-4 py-3 font-medium">Items</th>
                    <th className="px-4 py-3 font-medium">Total</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {allOrders.map((o) => (
                    <tr key={o.id + o.email} className="hover:bg-canvas-2/40">
                      <td className="px-4 py-3">
                        {o.real ? (
                          <Link to={`/orders/${o.id}`} className="text-gold-ink tabular hover:underline">
                            {o.id}
                          </Link>
                        ) : (
                          <span className="text-muted tabular">{o.id}</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-muted">{o.date}</td>
                      <td className="px-4 py-3">
                        <p>{o.customer}</p>
                        <p className="text-[10px] text-muted">{o.email}</p>
                      </td>
                      <td className="px-4 py-3 tabular">{o.items}</td>
                      <td className="px-4 py-3 tabular">{moneyExact(o.total)}</td>
                      <td className="px-4 py-3">
                        {o.real ? (
                          <select
                            value={o.status}
                            onChange={(e) => {
                              updateOrderStatus(o.id, e.target.value as OrderStatus)
                              toast('Order status updated')
                            }}
                            className="h-8 border border-line-strong bg-surface px-2 text-[11px]"
                            aria-label={`Status for order ${o.id}`}
                          >
                            {STATUSES.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <Badge tone={o.status === 'Delivered' ? 'success' : 'neutral'}>{o.status}</Badge>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'customers' && (
          <div>
            <div className="mb-5 flex flex-wrap items-baseline justify-between gap-3">
              <h2 className="font-display text-[26px]">{customers.length} customers</h2>
              <p className="text-[10px] tracking-[0.14em] uppercase text-muted">Accounts and orders saved in Supabase, with the paintings each one bought</p>
            </div>
            <div className="overflow-x-auto border border-line bg-surface">
              <table className="w-full min-w-[980px] text-left text-[12px]">
                <thead className="border-b border-line text-[9px] tracking-[0.16em] uppercase text-muted">
                  <tr>
                    <th className="px-4 py-3 font-medium">Customer</th>
                    <th className="px-4 py-3 font-medium">Location</th>
                    <th className="px-4 py-3 font-medium">Paintings bought</th>
                    <th className="px-4 py-3 font-medium">Orders</th>
                    <th className="px-4 py-3 font-medium">Total spent</th>
                    <th className="px-4 py-3 text-right font-medium">Account</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {customers.map((c) => (
                    <tr key={c.email} className="align-top hover:bg-canvas-2/40">
                      <td className="px-4 py-3">
                        <p>{c.name}</p>
                        <p className="text-[10px] text-muted">{c.email}</p>
                        {c.joinedAt && <p className="mt-1 text-[10px] text-faint">Joined {c.joinedAt.slice(0, 10)}</p>}
                      </td>
                      <td className="px-4 py-3 text-muted">{c.city}</td>
                      <td className="px-4 py-3">
                        {c.purchases.length ? (
                          <ul className="space-y-1">
                            {c.purchases.map((p, i) => (
                              <li key={`${p.orderId}-${i}`} className="text-[11px] leading-snug">
                                <Link to={`/orders/${p.orderId}`} className="text-gold-ink hover:underline">
                                  {p.title}
                                </Link>
                                <span className="text-muted">
                                  {' · '}
                                  {p.edition}
                                  {p.qty > 1 ? ` × ${p.qty}` : ''}
                                  {' · '}
                                  {p.date}
                                </span>
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <p className="text-[11px] text-faint">No purchases yet</p>
                        )}
                      </td>
                      <td className="px-4 py-3 tabular">{c.orders}</td>
                      <td className="px-4 py-3 tabular">{moneyExact(c.spent)}</td>
                      <td className="px-4 py-3">
                        {c.account ? (
                          <div className="flex items-center justify-end gap-2">
                            <Badge tone="gold">Registered</Badge>
                            {confirmAccount === c.email ? (
                              <button
                                type="button"
                                onClick={() => {
                                  deleteAccount(c.email)
                                  setConfirmAccount(undefined)
                                  toast('Customer account removed')
                                }}
                                className="text-[10px] tracking-[0.1em] uppercase text-danger hover:underline"
                              >
                                Confirm
                              </button>
                            ) : (
                              <IconButton aria-label={`Remove ${c.email}`} size="sm" tone="bare" onClick={() => setConfirmAccount(c.email)}>
                                <Trash2 className="size-3.5" strokeWidth={1.4} />
                              </IconButton>
                            )}
                          </div>
                        ) : (
                          <p className="text-right text-[10px] tracking-[0.1em] uppercase text-faint">Order only</p>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-3 text-[11px] leading-relaxed text-muted">
              Emails and names come from the profiles table; each painting is a row in order_items. Passwords are stored hashed by Supabase Authentication and cannot be read by the app — see, confirm or reset a client&rsquo;s sign-in under Authentication → Users.
            </p>
          </div>
        )}

        {tab === 'categories' && (
          <div>
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-[26px]">{collections.length} collections</h2>
                <p className="mt-1 text-[11px] text-muted">Collections group paintings across the shop, homepage and navigation.</p>
              </div>
              <Button size="sm" icon={<Plus className="size-3.5" />} onClick={() => { setEditingCollection(undefined); setCollectionFormOpen(true) }}>
                Add collection
              </Button>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {collections.map((c) => {
                const count = artworks.filter((a) => a.collections.includes(c.id)).length
                return (
                  <div key={c.id} className="flex flex-col border border-line bg-surface">
                    <div className="flex gap-4 p-4">
                      <img src={c.image} alt={c.name} className="size-20 shrink-0 object-cover" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="font-display text-[23px] leading-none">{c.name}</p>
                            <p className="mt-1 text-[11px] text-muted">{count} works</p>
                          </div>
                          <IconButton aria-label={`Edit ${c.name}`} size="sm" tone="bare" onClick={() => { setEditingCollection(c); setCollectionFormOpen(true) }}>
                            <Pencil className="size-3.5" strokeWidth={1.4} />
                          </IconButton>
                        </div>
                        <p className="mt-2 line-clamp-2 text-[12px] leading-relaxed text-muted">{c.description}</p>
                      </div>
                    </div>
                    <div className="mt-auto flex items-center justify-between border-t border-line px-4 py-2.5">
                      <p className="text-[10px] tracking-[0.12em] uppercase text-faint">{c.short}</p>
                      {confirmCollection === c.id ? (
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] tracking-[0.1em] uppercase text-muted">Remove?</span>
                          <button
                            type="button"
                            onClick={() => {
                              deleteCollection(c.id)
                              setConfirmCollection(undefined)
                              toast('Collection deleted')
                            }}
                            className="text-[10px] tracking-[0.1em] uppercase text-danger hover:underline"
                          >
                            Confirm
                          </button>
                          <button type="button" onClick={() => setConfirmCollection(undefined)} aria-label="Cancel delete">
                            <X className="size-3.5" />
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmCollection(c.id)}
                          className="inline-flex items-center gap-1 text-[10px] tracking-[0.12em] uppercase text-muted hover:text-danger"
                        >
                          <Trash2 className="size-3" /> Delete
                        </button>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
            <p className="mt-3 text-[11px] text-muted">Deleting a collection moves its paintings into the first remaining collection.</p>
          </div>
        )}

        {tab === 'settings' && <SettingsPanel images={images} />}
      </div>

      {/* Painting modal */}
      <ModalShell open={formOpen} title={editing ? `Edit ${editing.title}` : 'Add a painting'} onClose={() => setFormOpen(false)}>
        {formOpen && (
          <ArtworkForm
            initial={editing}
            images={images}
            existingSlugs={artworks.map((a) => a.slug)}
            onClose={() => {
              setFormOpen(false)
              setEditing(undefined)
            }}
          />
        )}
      </ModalShell>

      {/* Artist modal */}
      <ModalShell open={artistFormOpen} title={editingArtist ? `Edit ${editingArtist.name}` : 'Add an artist'} onClose={() => setArtistFormOpen(false)}>
        {artistFormOpen && (
          <ArtistForm
            initial={editingArtist}
            onClose={() => {
              setArtistFormOpen(false)
              setEditingArtist(undefined)
            }}
          />
        )}
      </ModalShell>

      {/* Collection modal */}
      <ModalShell open={collectionFormOpen} title={editingCollection ? `Edit ${editingCollection.name}` : 'Add a collection'} onClose={() => setCollectionFormOpen(false)}>
        {collectionFormOpen && (
          <CollectionForm
            initial={editingCollection}
            images={images}
            existingIds={collections.map((c) => c.id)}
            onClose={() => {
              setCollectionFormOpen(false)
              setEditingCollection(undefined)
            }}
          />
        )}
      </ModalShell>
    </>
  )
}

/** Admin modals are wide, scrollable and independent of the storefront drawer. */
function ModalShell({ open, title, onClose, children }: { open: boolean; title: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <Modal open={open} onClose={onClose} title={title}>
      {children}
    </Modal>
  )
}
