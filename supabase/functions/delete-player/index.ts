// Permanently delete a player: photo files, then the auth user (profile and data cascade).
import { fail, json, readJson, requireCoach, requirePlayer, serve } from '../_shared/admin.ts'

const BUCKET = 'player-photos'

serve(async (req) => {
  const auth = await requireCoach(req)
  if (auth instanceof Response) return auth
  const { admin } = auth

  const body = await readJson(req)
  const target = await requirePlayer(admin, body?.player_id)
  if (target instanceof Response) return target

  // Remove everything in the player's photo folder.
  const { data: files, error: listError } = await admin.storage.from(BUCKET).list(target.id, { limit: 100 })
  if (listError) return fail('server_error', 500)
  if (files.length > 0) {
    const { error: removeError } = await admin.storage.from(BUCKET).remove(files.map((f) => `${target.id}/${f.name}`))
    if (removeError) return fail('server_error', 500)
  }

  // Cascades to profiles, player_details, injuries and gym_assignments.
  const { error } = await admin.auth.admin.deleteUser(target.id)
  if (error) {
    console.error('deleteUser failed', error.message)
    return fail('server_error', 500)
  }

  return json({ id: target.id, deleted: true })
})
