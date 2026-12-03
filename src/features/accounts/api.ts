import { FunctionsHttpError } from '@supabase/supabase-js'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../../lib/supabase'
import { el } from '../../i18n/el'

export type AccountRow = {
  id: string
  username: string
  full_name: string
  is_active: boolean
  must_change_password: boolean
  onboarding_completed: boolean
  created_at: string
}

export type AccountStatus = 'active' | 'pending' | 'inactive'

export function accountStatus(a: AccountRow): AccountStatus {
  if (!a.is_active) return 'inactive'
  if (a.must_change_password) return 'pending'
  return 'active'
}

type ErrorCode = keyof typeof el.accounts.errors

/** Error thrown by the account Edge Functions, carrying a Greek message. */
export class AccountsError extends Error {
  constructor(public code: ErrorCode) {
    super(el.accounts.errors[code])
  }
}

async function callFunction<T>(name: string, body: Record<string, unknown>): Promise<T> {
  const { data, error } = await supabase.functions.invoke<T>(name, { body })
  if (error) {
    let code: ErrorCode = 'server_error'
    if (error instanceof FunctionsHttpError) {
      try {
        const payload = (await error.context.json()) as { error?: string }
        if (payload.error && payload.error in el.accounts.errors) code = payload.error as ErrorCode
      } catch {
        // keep server_error
      }
    }
    throw new AccountsError(code)
  }
  return data as T
}

const accountsKey = ['accounts'] as const

export function useAccounts() {
  return useQuery({
    queryKey: accountsKey,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select('id, username, full_name, is_active, must_change_password, onboarding_completed, created_at')
        .eq('role', 'player')
        .order('full_name')
      if (error) throw error
      return data as AccountRow[]
    },
  })
}

function useAccountsMutation<TInput, TResult>(fn: (input: TInput) => Promise<TResult>) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: fn,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: accountsKey }),
  })
}

export const useCreatePlayer = () =>
  useAccountsMutation((input: { full_name: string; username: string }) =>
    callFunction<{ id: string; username: string; temporary_password: string }>('create-player', input),
  )

export const useResetPassword = () =>
  useAccountsMutation((playerId: string) =>
    callFunction<{ temporary_password: string }>('reset-player-password', { player_id: playerId }),
  )

export const useSetActive = () =>
  useAccountsMutation((input: { playerId: string; isActive: boolean }) =>
    callFunction('set-player-active', { player_id: input.playerId, is_active: input.isActive }),
  )

export const useDeletePlayer = () =>
  useAccountsMutation((playerId: string) => callFunction('delete-player', { player_id: playerId }))

export function errorMessage(e: unknown): string {
  return e instanceof AccountsError ? e.message : el.app.genericError
}
