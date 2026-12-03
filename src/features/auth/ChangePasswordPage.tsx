import { useState } from 'react'
import { useNavigate } from 'react-router'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { el } from '../../i18n/el'
import { supabase } from '../../lib/supabase'
import { Logo } from '../../components/ui/Logo'
import { Button } from '../../components/ui/Button'
import { PasswordField } from '../../components/ui/TextField'
import { homeFor, useAuth } from './AuthProvider'

export const MIN_PASSWORD_LENGTH = 8

const schema = z
  .object({
    password: z.string().min(MIN_PASSWORD_LENGTH, el.changePassword.errors.tooShort),
    confirm: z.string(),
  })
  .refine((v) => v.password === v.confirm, { path: ['confirm'], message: el.changePassword.errors.mismatch })
type FormValues = z.infer<typeof schema>

/** Forced on first sign-in (and after a coach reset) while must_change_password is true. */
export function ChangePasswordPage() {
  const { profile, refreshProfile, signOut } = useAuth()
  const navigate = useNavigate()
  const [formError, setFormError] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) })

  async function onSubmit(values: FormValues) {
    setFormError(null)
    const { error } = await supabase.auth.updateUser({ password: values.password })
    if (error) {
      if (error.code === 'same_password') setFormError(el.changePassword.errors.samePassword)
      else if (error.code === 'weak_password') setFormError(el.changePassword.errors.weakPassword)
      else setFormError(el.app.genericError)
      return
    }
    const { error: flagError } = await supabase
      .from('profiles')
      .update({ must_change_password: false })
      .eq('id', profile!.id)
    if (flagError) {
      setFormError(el.app.genericError)
      return
    }
    await refreshProfile()
    navigate(homeFor(profile!.role), { replace: true })
  }

  return (
    <main className="flex min-h-dvh items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex justify-center">
          <Logo size={72} />
        </div>
        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="flex flex-col gap-4 rounded-2xl bg-surface p-6 shadow-lg shadow-black/40"
        >
          <div>
            <h1 className="text-xl font-bold">{el.changePassword.title}</h1>
            <p className="mt-1 text-sm text-text-2">{el.changePassword.intro}</p>
          </div>

          <PasswordField
            label={el.changePassword.newPassword}
            autoComplete="new-password"
            hint={el.changePassword.hint}
            error={errors.password?.message}
            {...register('password')}
          />
          <PasswordField
            label={el.changePassword.confirmPassword}
            autoComplete="new-password"
            error={errors.confirm?.message}
            {...register('confirm')}
          />

          {formError && (
            <p role="alert" className="rounded-lg bg-warning/10 p-3 text-sm text-warning">
              {formError}
            </p>
          )}

          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? el.changePassword.submitting : el.changePassword.submit}
          </Button>
          <Button type="button" variant="ghost" onClick={() => void signOut()}>
            {el.app.signOut}
          </Button>
        </form>
      </div>
    </main>
  )
}
