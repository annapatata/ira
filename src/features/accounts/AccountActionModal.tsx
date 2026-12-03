import { useState } from 'react'
import { el } from '../../i18n/el'
import { Modal } from '../../components/ui/Modal'
import { Button } from '../../components/ui/Button'
import { inputClass } from '../../components/ui/TextField'
import { errorMessage, useDeletePlayer, useResetPassword, useSetActive, type AccountRow } from './api'
import { CredentialsCard } from './CredentialsCard'

export type AccountAction = 'reset' | 'deactivate' | 'activate' | 'delete'

const c = el.accounts.confirm

/** Confirmation dialog for one account action; reset shows the new password afterwards. */
export function AccountActionModal({
  account,
  action,
  onClose,
}: {
  account: AccountRow
  action: AccountAction
  onClose: () => void
}) {
  const reset = useResetPassword()
  const setActive = useSetActive()
  const remove = useDeletePlayer()
  const [newPassword, setNewPassword] = useState<string | null>(null)
  const [typed, setTyped] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const name = account.full_name
  const copy = {
    reset: { title: c.resetTitle, body: c.resetBody(name), confirm: c.resetConfirm, variant: 'primary' as const },
    deactivate: {
      title: c.deactivateTitle,
      body: c.deactivateBody(name),
      confirm: c.deactivateConfirm,
      variant: 'danger' as const,
    },
    activate: { title: c.activateTitle, body: c.activateBody(name), confirm: c.activateConfirm, variant: 'primary' as const },
    delete: { title: c.deleteTitle, body: c.deleteBody(name), confirm: c.deleteConfirm, variant: 'danger' as const },
  }[action]

  async function run() {
    setError(null)
    setBusy(true)
    try {
      if (action === 'reset') {
        const result = await reset.mutateAsync(account.id)
        setNewPassword(result.temporary_password)
        return
      }
      if (action === 'delete') await remove.mutateAsync(account.id)
      else await setActive.mutateAsync({ playerId: account.id, isActive: action === 'activate' })
      onClose()
    } catch (e) {
      setError(errorMessage(e))
    } finally {
      setBusy(false)
    }
  }

  if (newPassword) {
    return (
      <Modal title={el.accounts.credentials.resetTitle} onClose={onClose}>
        <CredentialsCard username={account.username} password={newPassword} onDone={onClose} />
      </Modal>
    )
  }

  const deleteLocked = action === 'delete' && typed.trim().toLowerCase() !== account.username

  return (
    <Modal title={copy.title} onClose={onClose}>
      <div className="flex flex-col gap-4">
        <p className="text-sm text-text-2">{copy.body}</p>
        {action === 'delete' && (
          <label className="flex flex-col gap-1.5">
            <span className="text-sm">{c.deleteTypeToConfirm(account.username)}</span>
            <input
              value={typed}
              onChange={(e) => setTyped(e.target.value)}
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              className={inputClass}
            />
          </label>
        )}
        {error && (
          <p role="alert" className="rounded-lg bg-warning/10 p-3 text-sm text-warning">
            {error}
          </p>
        )}
        <div className="flex gap-2">
          <Button type="button" variant="ghost" className="flex-1" onClick={onClose}>
            {el.app.cancel}
          </Button>
          <Button
            type="button"
            variant={copy.variant}
            className="flex-1"
            disabled={busy || deleteLocked}
            onClick={() => void run()}
          >
            {copy.confirm}
          </Button>
        </div>
      </div>
    </Modal>
  )
}
