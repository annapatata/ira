import type { ReactNode } from 'react'
import { el } from '../../i18n/el'
import { useAuth } from '../../features/auth/AuthProvider'
import { Logo } from './Logo'

export function AppHeader({ actions }: { actions?: ReactNode }) {
  const { signOut } = useAuth()
  return (
    <header
      className="sticky top-0 z-20 flex items-center gap-3 border-b border-surface-2 bg-surface/95 px-4 py-2 backdrop-blur"
      style={{ paddingTop: 'max(0.5rem, env(safe-area-inset-top))' }}
    >
      <Logo size={36} />
      <span className="min-w-0 flex-1 truncate text-sm font-bold uppercase tracking-wide">{el.app.headerTitle}</span>
      {actions}
      <button
        type="button"
        onClick={() => void signOut()}
        aria-label={el.app.signOut}
        title={el.app.signOut}
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-text-2 hover:bg-surface-2 hover:text-text"
      >
        <span aria-hidden>⎋</span>
      </button>
    </header>
  )
}
