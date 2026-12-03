import { Link, Outlet } from 'react-router'
import { el } from '../../i18n/el'
import { AppHeader } from '../../components/ui/AppHeader'
import { BottomNav, SideNav, type NavItem } from '../../components/ui/NavBar'

const mainItems: NavItem[] = [
  { to: '/coach', label: el.nav.home, icon: '🏐', end: true },
  { to: '/coach/players', label: el.nav.players, icon: '👥' },
  { to: '/coach/practices', label: el.nav.practices, icon: '📋' },
  { to: '/coach/exercises', label: el.nav.exercises, icon: '🏋️' },
  { to: '/coach/announcements', label: el.nav.announcements, icon: '📣' },
]

const sideItems: NavItem[] = [...mainItems, { to: '/coach/accounts', label: el.nav.accounts, icon: '🔑' }]

export function CoachLayout() {
  return (
    <div className="flex min-h-dvh flex-col">
      <AppHeader
        actions={
          // On mobile the bottom bar is full, so "Accounts" lives in the header.
          <Link
            to="/coach/accounts"
            aria-label={el.nav.accounts}
            title={el.nav.accounts}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-text-2 hover:bg-surface-2 hover:text-text md:hidden"
          >
            <span aria-hidden>🔑</span>
          </Link>
        }
      />
      <div className="flex flex-1">
        <SideNav items={sideItems} />
        <main className="min-w-0 flex-1 p-4 pb-24 md:pb-4">
          <Outlet />
        </main>
      </div>
      <BottomNav items={mainItems} />
    </div>
  )
}
