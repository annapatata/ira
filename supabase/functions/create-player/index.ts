// Coach creates a player account: auth user (already confirmed) + profiles + empty player_details.
import { emailFor, fail, json, readJson, requireCoach, serve, temporaryPassword } from '../_shared/admin.ts'

const USERNAME_RE = /^[a-z0-9._-]{3,32}$/

serve(async (req) => {
  const auth = await requireCoach(req)
  if (auth instanceof Response) return auth
  const { admin } = auth

  const body = await readJson(req)
  const username = typeof body?.username === 'string' ? body.username.trim().toLowerCase() : ''
  const fullName = typeof body?.full_name === 'string' ? body.full_name.trim() : ''
  if (!USERNAME_RE.test(username) || fullName.length < 1 || fullName.length > 100) {
    return fail('invalid_input', 400)
  }

  const { data: existing } = await admin.from('profiles').select('id').eq('username', username).maybeSingle()
  if (existing) return fail('username_taken', 409)

  const password = temporaryPassword()
  const { data: created, error: createError } = await admin.auth.admin.createUser({
    email: emailFor(username),
    password,
    email_confirm: true,
  })
  if (createError || !created.user) {
    if (createError?.message?.toLowerCase().includes('already')) return fail('username_taken', 409)
    console.error('createUser failed', createError?.message)
    return fail('server_error', 500)
  }

  const userId = created.user.id
  const { error: profileError } = await admin.from('profiles').insert({
    id: userId,
    role: 'player',
    username,
    full_name: fullName,
    must_change_password: true,
    onboarding_completed: false,
  })
  const { error: detailsError } = profileError
    ? { error: profileError }
    : await admin.from('player_details').insert({ player_id: userId })

  if (profileError || detailsError) {
    // Roll back so we never leave a half-created account behind.
    await admin.auth.admin.deleteUser(userId)
    console.error('profile insert failed', (profileError ?? detailsError)?.message)
    return fail('server_error', 500)
  }

  // The temporary password is returned once and never stored in plain text.
  return json({ id: userId, username, temporary_password: password }, 201)
})
