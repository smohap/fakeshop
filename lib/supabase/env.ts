/**
 * Supabase environment configuration.
 *
 * Both values are user-provided and public (the anon key is safe to expose to
 * the browser — row-level security is what protects the data). They are never
 * committed; see `.env.example`. When either is missing the app runs in a
 * clearly-labelled "auth disabled" fallback so local dev boots without keys.
 */
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? ''
export const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? ''

export const hasSupabaseEnv = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY)
