import { beforeAll, describe, expect, it } from 'vitest'
import type { SupabaseClient } from '@supabase/supabase-js'
import { anonClient, ids, isConfigured, signedInClient } from './helpers'

// Access rules from PLAN.md sections 4 and 9.
describe('RLS', { skip: !isConfigured }, () => {
  let anon: SupabaseClient
  let coach: SupabaseClient
  let playerA: SupabaseClient

  beforeAll(async () => {
    anon = anonClient()
    coach = await signedInClient('coach')
    playerA = await signedInClient('nikos.p')
  })

  describe('anonymous visitor', () => {
    const tables = [
      'profiles',
      'player_details',
      'injuries',
      'exercises',
      'practices',
      'practice_items',
      'gym_assignments',
      'announcements',
      'roster_public',
    ]
    it.each(tables)('cannot read %s', async (table) => {
      const { data, error } = await anon.from(table).select('*')
      // Either a permission error or zero rows is a denial.
      expect(error !== null || data?.length === 0).toBe(true)
    })
  })

  describe('player A', () => {
    it('reads only their own profile', async () => {
      const { data, error } = await playerA.from('profiles').select('id')
      expect(error).toBeNull()
      expect(data!.map((r) => r.id)).toEqual([ids.playerA])
    })

    it('cannot change own role, username or is_active', async () => {
      for (const patch of [{ role: 'coach' }, { username: 'hacker' }, { is_active: false }]) {
        const { error } = await playerA.from('profiles').update(patch).eq('id', ids.playerA)
        expect(error, JSON.stringify(patch)).not.toBeNull()
      }
    })

    it('can flip own onboarding flag', async () => {
      const { error } = await playerA.from('profiles').update({ onboarding_completed: true }).eq('id', ids.playerA)
      expect(error).toBeNull()
    })

    it('reads only their own player_details', async () => {
      const { data, error } = await playerA.from('player_details').select('player_id')
      expect(error).toBeNull()
      expect(data!.map((r) => r.player_id)).toEqual([ids.playerA])
    })

    it("cannot update player B's details", async () => {
      const { data } = await playerA
        .from('player_details')
        .update({ jersey_number: 99 })
        .eq('player_id', ids.playerB)
        .select()
      expect(data ?? []).toHaveLength(0)
      const { data: check } = await coach.from('player_details').select('jersey_number').eq('player_id', ids.playerB).single()
      expect(check!.jersey_number).not.toBe(99)
    })

    it("cannot read player B's injuries", async () => {
      const { data, error } = await playerA.from('injuries').select('*').eq('player_id', ids.playerB)
      expect(error).toBeNull()
      expect(data).toHaveLength(0)
      const { data: all } = await playerA.from('injuries').select('player_id')
      expect(all!.every((r) => r.player_id === ids.playerA)).toBe(true)
    })

    it('cannot create an injury for player B', async () => {
      const { error } = await playerA.from('injuries').insert({ player_id: ids.playerB, body_area: 'test' })
      expect(error).not.toBeNull()
    })

    it('can create and delete their own injury', async () => {
      const { data, error } = await playerA
        .from('injuries')
        .insert({ player_id: ids.playerA, body_area: 'rls-test' })
        .select('id')
        .single()
      expect(error).toBeNull()
      const del = await playerA.from('injuries').delete().eq('id', data!.id)
      expect(del.error).toBeNull()
    })

    it('reads only their own gym_assignments', async () => {
      const { data, error } = await playerA.from('gym_assignments').select('player_id')
      expect(error).toBeNull()
      expect(data!.length).toBeGreaterThan(0)
      expect(data!.every((r) => r.player_id === ids.playerA)).toBe(true)
    })

    it('cannot write gym_assignments', async () => {
      const ins = await playerA.from('gym_assignments').insert({ player_id: ids.playerA, name_snapshot: 'x' })
      expect(ins.error).not.toBeNull()
      const { data } = await playerA.from('gym_assignments').update({ reps: 99 }).eq('player_id', ids.playerA).select()
      expect(data ?? []).toHaveLength(0)
    })

    it('cannot read or write the exercise library', async () => {
      const { data } = await playerA.from('exercises').select('id')
      expect(data ?? []).toHaveLength(0)
      const ins = await playerA.from('exercises').insert({ name: 'x', category: 'gym' })
      expect(ins.error).not.toBeNull()
    })

    it('reads practices and practice_items but cannot write them', async () => {
      const p = await playerA.from('practices').select('id')
      expect(p.data!.length).toBeGreaterThan(0)
      const i = await playerA.from('practice_items').select('id')
      expect(i.data!.length).toBeGreaterThan(0)
      const ins = await playerA.from('practices').insert({ focus: 'x' })
      expect(ins.error).not.toBeNull()
    })

    it('reads announcements but cannot write them', async () => {
      const { data } = await playerA.from('announcements').select('id')
      expect(data!.length).toBeGreaterThan(0)
      const ins = await playerA.from('announcements').insert({ title: 'x' })
      expect(ins.error).not.toBeNull()
    })

    it('sees teammates only through roster_public, with the allowed columns only', async () => {
      const { data, error } = await playerA.from('roster_public').select('*')
      expect(error).toBeNull()
      expect(data!.length).toBe(15)
      const allowed = ['player_id', 'full_name', 'jersey_number', 'position', 'secondary_position', 'photo_path', 'is_active']
      expect(Object.keys(data![0]).sort()).toEqual([...allowed].sort())
      const dob = await playerA.from('roster_public').select('date_of_birth')
      expect(dob.error).not.toBeNull()
    })

    it("cannot upload a photo into player B's folder, but can into their own", async () => {
      const file = new Blob([new Uint8Array([1, 2, 3])], { type: 'image/webp' })
      const bad = await playerA.storage.from('player-photos').upload(`${ids.playerB}/avatar.webp`, file, { upsert: true })
      expect(bad.error).not.toBeNull()

      const path = `${ids.playerA}/rls-test.webp`
      const good = await playerA.storage.from('player-photos').upload(path, file, { upsert: true })
      expect(good.error).toBeNull()
      await playerA.storage.from('player-photos').remove([path])
    })
  })

  describe('coach', () => {
    it('reads all player_details and all injuries', async () => {
      const details = await coach.from('player_details').select('player_id')
      expect(details.data!.length).toBe(15)
      const inj = await coach.from('injuries').select('player_id')
      const owners = new Set(inj.data!.map((r) => r.player_id))
      expect(owners.size).toBeGreaterThan(1)
    })

    it('manages the exercise library', async () => {
      const { data, error } = await coach
        .from('exercises')
        .insert({ name: 'rls-test', category: 'gym' })
        .select('id')
        .single()
      expect(error).toBeNull()
      const del = await coach.from('exercises').delete().eq('id', data!.id)
      expect(del.error).toBeNull()
    })

    it('writes gym_assignments for a player', async () => {
      const { data, error } = await coach
        .from('gym_assignments')
        .insert({ player_id: ids.playerB, name_snapshot: 'rls-test' })
        .select('id')
        .single()
      expect(error).toBeNull()
      await coach.from('gym_assignments').delete().eq('id', data!.id)
    })

    it('cannot promote anyone to coach from the browser', async () => {
      const { error } = await coach.from('profiles').update({ role: 'coach' }).eq('id', ids.playerA)
      expect(error).not.toBeNull()
    })
  })
})
