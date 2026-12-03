import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { el } from '../../i18n/el'
import { supabase, usernameToEmail } from '../../lib/supabase'
import { Logo } from '../../components/ui/Logo'
import { Button } from '../../components/ui/Button'
import { PasswordField, TextField } from '../../components/ui/TextField'
import { homeFor, useAuth } from './AuthProvider'

const schema = z.object({
  username: z.string().trim().min(1, el.login.errors.usernameRequired),
  password: z.string().min(1, el.login.errors.passwordRequired),
})
type FormValues = z.infer<typeof schema>

function signInErrorMessage(code: string | undefined, status: number | undefined): string {
  if (code === 'user_banned') return el.login.errors.inactive
  if (code === 'invalid_credentials' || status === 400) return el.login.errors.invalidCredentials
  if (code === 'over_request_rate_limit' || status === 429) return el.login.errors.tooManyAttempts
  return el.app.genericError
}

export function LoginPage() {
  const { session, profile } = useAuth()
  const navigate = useNavigate()
  const [formError, setFormError] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) })

  // Already signed in (session kept on the device) → straight to the right home.
  if (session && profile) return <Navigate to={homeFor(profile.role)} replace />

  async function onSubmit(values: FormValues) {
    setFormError(null)
    const { error } = await supabase.auth.signInWithPassword({
      email: usernameToEmail(values.username),
      password: values.password,
    })
    if (error) {
      setFormError(signInErrorMessage(error.code, error.status))
      return
    }
    navigate('/', { replace: true })
  }

  return (
    <main
      className="flex min-h-dvh items-center justify-center p-4"
      style={{ paddingTop: 'max(1rem, env(safe-area-inset-top))' }}
    >
      <div className="w-full max-w-sm">
        <div className="mb-8 flex flex-col items-center gap-4 text-center">
          <Logo size={112} />
          <p className="text-lg font-bold uppercase tracking-wide">{el.app.headerTitle}</p>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="flex flex-col gap-4 rounded-2xl bg-surface p-6 shadow-lg shadow-black/40"
        >
          <div>
            <h1 className="text-xl font-bold">{el.login.title}</h1>
            <p className="mt-1 text-sm text-text-2">{el.login.subtitle}</p>
          </div>

          <TextField
            label={el.login.username}
            placeholder={el.login.usernamePlaceholder}
            autoComplete="username"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            error={errors.username?.message}
            {...register('username')}
          />

          <PasswordField
            label={el.login.password}
            autoComplete="current-password"
            error={errors.password?.message}
            {...register('password')}
          />

          {formError && (
            <p role="alert" className="rounded-lg bg-warning/10 p-3 text-sm text-warning">
              {formError}
            </p>
          )}

          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? el.login.submitting : el.login.submit}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-text-2">{el.login.help}</p>
      </div>
    </main>
  )
}
