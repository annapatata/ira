import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { el } from '../../i18n/el'
import { Modal } from '../../components/ui/Modal'
import { Button } from '../../components/ui/Button'
import { TextField } from '../../components/ui/TextField'
import { errorMessage, useCreatePlayer } from './api'
import { CredentialsCard } from './CredentialsCard'

const t = el.accounts

const schema = z.object({
  full_name: z.string().trim().min(1, t.validation.fullNameRequired).max(100, t.validation.fullNameTooLong),
  username: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9._-]{3,32}$/, t.validation.usernameFormat),
})
type FormValues = z.infer<typeof schema>

export function CreatePlayerModal({ onClose }: { onClose: () => void }) {
  const createPlayer = useCreatePlayer()
  const [created, setCreated] = useState<{ username: string; password: string } | null>(null)
  const [formError, setFormError] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) })

  async function onSubmit(values: FormValues) {
    setFormError(null)
    try {
      const result = await createPlayer.mutateAsync(values)
      setCreated({ username: result.username, password: result.temporary_password })
    } catch (e) {
      setFormError(errorMessage(e))
    }
  }

  if (created) {
    return (
      <Modal title={t.credentials.title} onClose={onClose}>
        <CredentialsCard username={created.username} password={created.password} onDone={onClose} />
      </Modal>
    )
  }

  return (
    <Modal title={t.create.title} onClose={onClose}>
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
        <TextField
          label={t.create.fullName}
          placeholder={t.create.fullNamePlaceholder}
          autoComplete="off"
          error={errors.full_name?.message}
          {...register('full_name')}
        />
        <TextField
          label={t.create.username}
          placeholder={t.create.usernamePlaceholder}
          hint={t.create.usernameHint}
          autoComplete="off"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          error={errors.username?.message}
          {...register('username')}
        />
        {formError && (
          <p role="alert" className="rounded-lg bg-warning/10 p-3 text-sm text-warning">
            {formError}
          </p>
        )}
        <div className="flex gap-2">
          <Button type="button" variant="ghost" className="flex-1" onClick={onClose}>
            {el.app.cancel}
          </Button>
          <Button type="submit" className="flex-1" disabled={isSubmitting}>
            {isSubmitting ? t.create.submitting : t.create.submit}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
