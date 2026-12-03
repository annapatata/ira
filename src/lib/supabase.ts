import { createClient } from '@supabase/supabase-js'

// Only the public anon key is used in the browser. The service_role key lives
// exclusively in Edge Function secrets.
const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

export const isSupabaseConfigured = Boolean(url && anonKey)

export const supabase = createClient(
  url ?? 'http://localhost:54321',
  anonKey ?? 'missing-anon-key',
  {
    auth: {
      // Keep the session on the device so players don't log in every time.
      persistSession: true,
      autoRefreshToken: true,
    },
  },
)

const emailDomain = (import.meta.env.VITE_USERNAME_EMAIL_DOMAIN as string | undefined) ?? 'heraklis-volley.app'

/** Supabase Auth needs an email; internally a username becomes username@domain. */
export function usernameToEmail(username: string): string {
  return `${username.trim().toLowerCase()}@${emailDomain}`
}
