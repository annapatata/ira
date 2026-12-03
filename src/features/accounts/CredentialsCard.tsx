import { useState } from 'react'
import { el } from '../../i18n/el'
import { Button } from '../../components/ui/Button'

/** Shows a temporary password exactly once, with a copy button. */
export function CredentialsCard({
  username,
  password,
  onDone,
}: {
  username: string
  password: string
  onDone: () => void
}) {
  const [copied, setCopied] = useState(false)
  const t = el.accounts.credentials

  async function copy() {
    try {
      await navigator.clipboard.writeText(t.copyText(username, password))
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Clipboard can be blocked; the values stay visible and selectable.
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-text-2">{t.intro}</p>
      <dl className="grid grid-cols-[auto_1fr] items-center gap-x-4 gap-y-2 rounded-lg bg-surface-2 p-4">
        <dt className="text-sm text-text-2">{t.username}</dt>
        <dd className="select-all font-mono text-lg">{username}</dd>
        <dt className="text-sm text-text-2">{t.password}</dt>
        <dd className="select-all font-mono text-lg tracking-wider text-mauve-light">{password}</dd>
      </dl>
      <p className="text-sm font-semibold text-warning">{t.warning}</p>
      <div className="flex gap-2">
        <Button type="button" variant="secondary" className="flex-1" onClick={() => void copy()}>
          {copied ? t.copied : t.copy}
        </Button>
        <Button type="button" className="flex-1" onClick={onDone}>
          {t.done}
        </Button>
      </div>
    </div>
  )
}
