import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { FunctionsHttpError, type SupabaseClient } from '@supabase/supabase-js'
import { anonClient, ids, isConfigured, signedInClient } from '../rls/helpers'
import { config } from 'dotenv'

config({ path: '.env.local' })
const domain = process.env.VITE_USERNAME_EMAIL_DOMAIN ?? 'heraklis-volley.app'

async function errorCode(error: unknown): Promise<string | undefined> {
  if (error instanceof FunctionsHttpError) return ((await error.context.json()) as { error?: string }).error
  return undefined
}

async function signIn(username: string, password: string) {
  const client = anonClient()
  const result = await client.auth.signInWithPassword({ email: `${username}@${domain}`, password })
  return { client, ...result }
}

// End-to-end checks for the account Edge Functions (PLAN.md section 3, Phase 1 acceptance).
describe('account Edge Functions', { skip: !isConfigured }, () => {
  let coach: SupabaseClient
  let playerA: SupabaseClient
  const username = `test.${Date.now().toString(36)}`
  let newId: string | undefined
  let tempPassword = ''

  beforeAll(async () => {
    coach = await signedInClient('coach')
    playerA = await signedInClient('nikos.p')
  })

  afterAll(async () => {
    // Safety net if a test failed before the delete step.
    if (newId) await coach.functions.invoke('delete-player', { body: { player_id: newId } })
  })

  it('rejects calls without a session', async () => {
    const { error } = await anonClient().functions.invoke('create-player', {
      body: { username: 'x.y.z', full_name: 'X' },
    })
    expect(await errorCode(error)).toBe('unauthorized')
  })

  it('rejects a player calling coach-only functions', async () => {
    for (const [fn, body] of [
      ['create-player', { username: 'evil.one', full_name: 'Evil' }],
      ['reset-player-password', { player_id: ids.playerB }],
      ['set-player-active', { player_id: ids.playerB, is_active: false }],
      ['delete-player', { player_id: ids.playerB }],
    ] as const) {
      const { error } = await playerA.functions.invoke(fn, { body })
      expect(await errorCode(error), fn).toBe('forbidden')
    }
  })

  it('validates the username', async () => {
    const { error } = await coach.functions.invoke('create-player', {
      body: { username: 'Νίκος', full_name: 'Test' },
    })
    expect(await errorCode(error)).toBe('invalid_input')
  })

  it('refuses to manage a coach account', async () => {
    const { error } = await coach.functions.invoke('set-player-active', {
      body: { player_id: ids.coach, is_active: false },
    })
    expect(await errorCode(error)).toBe('not_a_player')
  })

  it('coach creates a player who must change the temporary password', async () => {
    const { data, error } = await coach.functions.invoke('create-player', {
      body: { username, full_name: 'Δοκιμαστικός Παίκτης' },
    })
    expect(error).toBeNull()
    newId = data.id
    tempPassword = data.temporary_password
    expect(tempPassword).toHaveLength(10)

    const { client, error: signInError } = await signIn(username, tempPassword)
    expect(signInError).toBeNull()
    const { data: profile } = await client.from('profiles').select('role, must_change_password, onboarding_completed').single()
    expect(profile).toEqual({ role: 'player', must_change_password: true, onboarding_completed: false })

    const { data: details } = await client.from('player_details').select('player_id').single()
    expect(details!.player_id).toBe(newId)
  })

  it('rejects a duplicate username', async () => {
    const { error } = await coach.functions.invoke('create-player', { body: { username, full_name: 'Copy' } })
    expect(await errorCode(error)).toBe('username_taken')
  })

  it('player changes the password and clears the flag', async () => {
    const { client } = await signIn(username, tempPassword)
    const { error } = await client.auth.updateUser({ password: 'Brand-new-123' })
    expect(error).toBeNull()
    const flag = await client.from('profiles').update({ must_change_password: false }).eq('id', newId!)
    expect(flag.error).toBeNull()

    expect((await signIn(username, tempPassword)).error).not.toBeNull()
    expect((await signIn(username, 'Brand-new-123')).error).toBeNull()
  })

  it('coach resets the password, which forces a change again', async () => {
    const { data, error } = await coach.functions.invoke('reset-player-password', { body: { player_id: newId } })
    expect(error).toBeNull()
    const { client, error: signInError } = await signIn(username, data.temporary_password)
    expect(signInError).toBeNull()
    const { data: profile } = await client.from('profiles').select('must_change_password').single()
    expect(profile!.must_change_password).toBe(true)
    tempPassword = data.temporary_password
  })

  it('a deactivated player cannot sign in; reactivation restores access', async () => {
    const off = await coach.functions.invoke('set-player-active', { body: { player_id: newId, is_active: false } })
    expect(off.error).toBeNull()
    const blocked = await signIn(username, tempPassword)
    expect(blocked.error?.code).toBe('user_banned')

    const on = await coach.functions.invoke('set-player-active', { body: { player_id: newId, is_active: true } })
    expect(on.error).toBeNull()
    expect((await signIn(username, tempPassword)).error).toBeNull()
  })

  it('delete removes the account, its data and its photo folder', async () => {
    const { client } = await signIn(username, tempPassword)
    const photo = new Blob([new Uint8Array([1, 2, 3])], { type: 'image/webp' })
    const upload = await client.storage.from('player-photos').upload(`${newId}/avatar.webp`, photo, { upsert: true })
    expect(upload.error).toBeNull()
    await client.from('injuries').insert({ player_id: newId, body_area: 'test' })

    const { error } = await coach.functions.invoke('delete-player', { body: { player_id: newId } })
    expect(error).toBeNull()

    expect((await signIn(username, tempPassword)).error).not.toBeNull()
    const { data: profile } = await coach.from('profiles').select('id').eq('id', newId!)
    expect(profile).toHaveLength(0)
    const { data: injuries } = await coach.from('injuries').select('id').eq('player_id', newId!)
    expect(injuries).toHaveLength(0)
    const { data: files } = await coach.storage.from('player-photos').list(newId!)
    expect(files ?? []).toHaveLength(0)
    newId = undefined
  })
})
