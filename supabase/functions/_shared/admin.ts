// Shared helpers for the account-management Edge Functions.
// The service-role/secret key exists only here (injected by Supabase), never in the browser or git.
import { createClient, type SupabaseClient } from 'npm:@supabase/supabase-js@2.120.0'

export const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

/** Error codes are mapped to Greek messages in the frontend (src/i18n/el.ts). */
export type ErrorCode =
  | 'unauthorized'
  | 'forbidden'
  | 'invalid_input'
  | 'username_taken'
  | 'not_found'
  | 'not_a_player'
  | 'server_error'

export function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })
}

export function fail(code: ErrorCode, status: number): Response {
  return json({ error: code }, status)
}

function serviceKey(): string {
  const legacy = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
  if (legacy) return legacy
  // Newer projects expose secret keys as a JSON map, e.g. {"default":"sb_secret_..."}.
  const keys = Deno.env.get('SUPABASE_SECRET_KEYS')
  if (keys) {
    const parsed = JSON.parse(keys) as Record<string, string>
    const first = parsed.default ?? Object.values(parsed)[0]
    if (first) return first
  }
  throw new Error('No service key available')
}

export function adminClient(): SupabaseClient {
  return createClient(Deno.env.get('SUPABASE_URL')!, serviceKey(), {
    auth: { persistSession: false, autoRefreshToken: false },
  })
}

/**
 * Verifies the caller's access token and that they are an active coach.
 * Returns the admin client on success, or an error Response.
 */
export async function requireCoach(req: Request): Promise<{ admin: SupabaseClient; callerId: string } | Response> {
  const token = req.headers.get('Authorization')?.replace(/^Bearer\s+/i, '')
  if (!token) return fail('unauthorized', 401)

  const admin = adminClient()
  const { data: userData, error: userError } = await admin.auth.getUser(token)
  if (userError || !userData.user) return fail('unauthorized', 401)

  const { data: profile } = await admin
    .from('profiles')
    .select('role, is_active')
    .eq('id', userData.user.id)
    .maybeSingle()
  if (!profile || profile.role !== 'coach' || !profile.is_active) return fail('forbidden', 403)

  return { admin, callerId: userData.user.id }
}

/** Loads a target profile and makes sure it is a player (coaches can't be managed from the app). */
export async function requirePlayer(admin: SupabaseClient, playerId: unknown): Promise<{ id: string } | Response> {
  if (typeof playerId !== 'string' || !/^[0-9a-f-]{36}$/i.test(playerId)) return fail('invalid_input', 400)
  const { data } = await admin.from('profiles').select('id, role').eq('id', playerId).maybeSingle()
  if (!data) return fail('not_found', 404)
  if (data.role !== 'player') return fail('not_a_player', 400)
  return { id: data.id }
}

/** Readable temporary password: no look-alike characters (0/O, 1/l/I). */
export function temporaryPassword(length = 10): string {
  const alphabet = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  const bytes = crypto.getRandomValues(new Uint8Array(length))
  return Array.from(bytes, (b) => alphabet[b % alphabet.length]).join('')
}

export function emailFor(username: string): string {
  const domain = Deno.env.get('USERNAME_EMAIL_DOMAIN') ?? 'heraklis-volley.app'
  return `${username}@${domain}`
}

export async function readJson(req: Request): Promise<Record<string, unknown> | null> {
  try {
    const body = await req.json()
    return body && typeof body === 'object' ? (body as Record<string, unknown>) : null
  } catch {
    return null
  }
}

/** Common wrapper: CORS preflight, POST only, never leak internals (no personal data in logs). */
export function serve(handler: (req: Request) => Promise<Response>) {
  Deno.serve(async (req) => {
    if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
    if (req.method !== 'POST') return fail('invalid_input', 405)
    try {
      return await handler(req)
    } catch (e) {
      console.error('unhandled error', e instanceof Error ? e.message : 'unknown')
      return fail('server_error', 500)
    }
  })
}
