import { el } from '../../i18n/el'
import { Logo } from './Logo'

export function AppHeader() {
  return (
    <header
      className="sticky top-0 z-20 flex items-center gap-3 border-b border-surface-2 bg-surface/95 px-4 py-2 backdrop-blur"
      style={{ paddingTop: 'max(0.5rem, env(safe-area-inset-top))' }}
    >
      <Logo size={36} />
      <span className="text-sm font-bold uppercase tracking-wide">{el.app.headerTitle}</span>
    </header>
  )
}
