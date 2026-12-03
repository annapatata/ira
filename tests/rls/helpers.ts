import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { config } from 'dotenv'

// Tests run against the real (dev) Supabase project using only the public anon key.
config({ path: '.env.local' })

export const url = process.env.VITE_SUPABASE_URL ?? ''
export const anonKey = process.env.VITE_SUPABASE_ANON_KEY ?? ''
const domain = process.env.VITE_USERNAME_EMAIL_DOMAIN ?? 'heraklis-volley.app'
const password = process.env.TEST_USER_PASSWORD ?? 'Test-1234'

export const isConfigured = Boolean(url && anonKey)

// Fixed ids from supabase/seed.sql
export const ids = {
  coach: 'c0000000-0000-4000-8000-000000000001',
  playerA: 'a0000000-0000-4000-8000-000000000001', // nikos.p
  playerB: 'a0000000-0000-4000-8000-000000000003', // dimitris.a, has an active injury + gym programme
}

export function anonClient(): SupabaseClient {
  return createClient(url, anonKey, { auth: { persistSession: false, autoRefreshToken: false } })
}

export async function signedInClient(username: string): Promise<SupabaseClient> {
  const client = anonClient()
  const { error } = await client.auth.signInWithPassword({ email: `${username}@${domain}`, password })
  if (error) throw new Error(`Sign-in failed for ${username}: ${error.message}`)
  return client
}
