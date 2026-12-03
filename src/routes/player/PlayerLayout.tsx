import { Outlet } from 'react-router'
import { el } from '../../i18n/el'
import { AppHeader } from '../../components/ui/AppHeader'
import { BottomNav, type NavItem } from '../../components/ui/NavBar'

const items: NavItem[] = [
  { to: '/player', label: el.nav.home, icon: '🏐', end: true },
  { to: '/player/gym', label: el.nav.gym, icon: '🏋️' },
  { to: '/player/announcements', label: el.nav.announcements, icon: '📣' },
  { to: '/player/profile', label: el.nav.profile, icon: '👤' },
]

export function PlayerLayout() {
  return (
    <div className="flex min-h-dvh flex-col">
      <AppHeader />
      <main className="mx-auto w-full max-w-3xl flex-1 p-4 pb-24">
        <Outlet />
      </main>
      {/* Players always use the bottom bar, also on desktop. */}
      <BottomNav items={items} mobileOnly={false} />
    </div>
  )
}
