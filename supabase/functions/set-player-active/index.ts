// Deactivate (or reactivate) a player who left. History is kept; sign-in is blocked with a ban.
import { fail, json, readJson, requireCoach, requirePlayer, serve } from '../_shared/admin.ts'

serve(async (req) => {
  const auth = await requireCoach(req)
  if (auth instanceof Response) return auth
  const { admin } = auth

  const body = await readJson(req)
  if (typeof body?.is_active !== 'boolean') return fail('invalid_input', 400)
  const isActive = body.is_active
  const target = await requirePlayer(admin, body.player_id)
  if (target instanceof Response) return target

  const { error } = await admin.auth.admin.updateUserById(target.id, {
    // ~100 years: effectively permanent until reactivated.
    ban_duration: isActive ? 'none' : '876000h',
  })
  if (error) {
    console.error('ban update failed', error.message)
    return fail('server_error', 500)
  }

  const { error: flagError } = await admin.from('profiles').update({ is_active: isActive }).eq('id', target.id)
  if (flagError) return fail('server_error', 500)

  return json({ id: target.id, is_active: isActive })
})
