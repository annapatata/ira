// Coach issues a new temporary password (there is no email, so no "forgot password").
import { fail, json, readJson, requireCoach, requirePlayer, serve, temporaryPassword } from '../_shared/admin.ts'

serve(async (req) => {
  const auth = await requireCoach(req)
  if (auth instanceof Response) return auth
  const { admin } = auth

  const body = await readJson(req)
  const target = await requirePlayer(admin, body?.player_id)
  if (target instanceof Response) return target

  const password = temporaryPassword()
  const { error } = await admin.auth.admin.updateUserById(target.id, { password })
  if (error) {
    console.error('updateUserById failed', error.message)
    return fail('server_error', 500)
  }

  const { error: flagError } = await admin.from('profiles').update({ must_change_password: true }).eq('id', target.id)
  if (flagError) return fail('server_error', 500)

  return json({ temporary_password: password })
})
