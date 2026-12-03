import { useState } from 'react'
import { el } from '../../i18n/el'
import { Button } from '../../components/ui/Button'
import { accountStatus, useAccounts, type AccountRow, type AccountStatus } from './api'
import { CreatePlayerModal } from './CreatePlayerModal'
import { AccountActionModal, type AccountAction } from './AccountActionModal'

const t = el.accounts

const statusStyle: Record<AccountStatus, string> = {
  active: 'bg-mauve-deep text-white',
  pending: 'bg-warning/15 text-warning',
  inactive: 'bg-surface-2 text-text-2',
}

export function AccountsPage() {
  const accounts = useAccounts()
  const [creating, setCreating] = useState(false)
  const [pending, setPending] = useState<{ account: AccountRow; action: AccountAction } | null>(null)

  return (
    <section className="mx-auto flex max-w-3xl flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-bold uppercase">{t.title}</h1>
        <Button onClick={() => setCreating(true)}>{t.newPlayer}</Button>
      </div>

      {accounts.isPending && <p role="status" className="text-text-2">{el.app.loading}</p>}
      {accounts.isError && <p role="alert" className="text-warning">{t.loadError}</p>}
      {accounts.data?.length === 0 && <p className="text-text-2">{t.empty}</p>}

      <ul className="flex flex-col gap-2">
        {accounts.data?.map((account) => {
          const status = accountStatus(account)
          return (
            <li key={account.id} className="flex flex-col gap-3 rounded-xl bg-surface p-4 sm:flex-row sm:items-center">
              <div className="min-w-0 flex-1">
                <p className={`truncate font-semibold ${status === 'inactive' ? 'text-text-2' : ''}`}>
                  {account.full_name}
                </p>
                <p className="flex flex-wrap items-center gap-2 text-sm text-text-2">
                  <span className="font-mono">{account.username}</span>
                  <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${statusStyle[status]}`}>
                    {t.status[status]}
                  </span>
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button variant="ghost" className="text-sm" onClick={() => setPending({ account, action: 'reset' })}>
                  {t.actions.resetPassword}
                </Button>
                <Button
                  variant="ghost"
                  className="text-sm"
                  onClick={() => setPending({ account, action: account.is_active ? 'deactivate' : 'activate' })}
                >
                  {account.is_active ? t.actions.deactivate : t.actions.activate}
                </Button>
                <Button
                  variant="ghost"
                  className="text-sm text-red-400"
                  onClick={() => setPending({ account, action: 'delete' })}
                >
                  {t.actions.delete}
                </Button>
              </div>
            </li>
          )
        })}
      </ul>

      {creating && <CreatePlayerModal onClose={() => setCreating(false)} />}
      {pending && (
        <AccountActionModal account={pending.account} action={pending.action} onClose={() => setPending(null)} />
      )}
    </section>
  )
}
