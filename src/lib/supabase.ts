import { createClient } from '@supabase/supabase-js'

// Public browser configuration only. The publishable/anon key is safe to ship;
// the service_role key must never appear in this project.
const url = (import.meta.env.VITE_SUPABASE_URL ?? '').trim()
// Accept the newer publishable-key name and the legacy anon-key name so either
// .env layout works. Both are public browser keys; the secret key is never used here.
const anonKey = ((import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ?? import.meta.env.VITE_SUPABASE_ANON_KEY) ?? '').trim()

export const supabaseConfigured = Boolean(url && anonKey)

// A placeholder keeps the client constructible (and the storefront renderable)
// before the project URL is set. Every query is skipped while supabaseConfigured
// is false, so the catalogue falls back to the bundled paintings.
export const supabase = createClient(url || 'https://placeholder.supabase.co', anonKey || 'public-anon-key', {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
})
