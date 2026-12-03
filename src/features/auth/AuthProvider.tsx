import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import type { Session } from '@supabase/supabase-js'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../../lib/supabase'

export type Role = 'coach' | 'player'

export type Profile = {
  id: string
  role: Role
  username: string
  full_name: string
  is_active: boolean
  must_change_password: boolean
  onboarding_completed: boolean
}

type AuthState = {
  session: Session | null
  profile: Profile | null
  /** True until we know whether there is a session and (if so) its profile. */
  loading: boolean
  profileError: boolean
  refreshProfile: () => Promise<void>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthState | null>(null)

export const profileQueryKey = (userId: string | undefined) => ['profile', userId] as const

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const [session, setSession] = useState<Session | null>(null)
  const [sessionReady, setSessionReady] = useState(false)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setSessionReady(true)
    })
    // Only set state here: calling other supabase methods inside this callback can deadlock.
    const { data } = supabase.auth.onAuthStateChange((_event, next) => setSession(next))
    return () => data.subscription.unsubscribe()
  }, [])

  const userId = session?.user.id
  const profileQuery = useQuery({
    queryKey: profileQueryKey(userId),
    enabled: Boolean(userId),
    queryFn: async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select('id, role, username, full_name, is_active, must_change_password, onboarding_completed')
        .eq('id', userId!)
        .maybeSingle()
      if (error) throw error
      return data as Profile | null
    },
  })

  const value: AuthState = {
    session,
    profile: profileQuery.data ?? null,
    loading: !sessionReady || (Boolean(userId) && profileQuery.isPending),
    profileError: profileQuery.isError || (profileQuery.isSuccess && profileQuery.data === null),
    refreshProfile: async () => {
      await queryClient.invalidateQueries({ queryKey: profileQueryKey(userId) })
    },
    signOut: async () => {
      await supabase.auth.signOut()
      queryClient.clear()
    },
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}

export function homeFor(role: Role): string {
  return role === 'coach' ? '/coach' : '/player'
}
