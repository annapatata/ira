import { NavLink } from 'react-router'
import { el } from '../../i18n/el'

export type NavItem = { to: string; label: string; icon: string; end?: boolean }

const linkBase =
  'flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors hover:bg-surface-2'

/** Bottom bar on mobile. */
export function BottomNav({ items, mobileOnly = true }: { items: NavItem[]; mobileOnly?: boolean }) {
  return (
    <nav
      aria-label={el.nav.mainMenu}
      className={`fixed inset-x-0 bottom-0 z-20 border-t border-surface-2 bg-surface ${mobileOnly ? 'md:hidden' : ''}`}
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      <ul className="flex">
        {items.map((item) => (
          <li key={item.to} className="flex-1">
            <NavLink
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex min-h-14 flex-col items-center justify-center gap-0.5 text-[11px] font-medium ${
                  isActive ? 'text-mauve' : 'text-text-2'
                }`
              }
            >
              <span aria-hidden className="text-lg leading-none">
                {item.icon}
              </span>
              {item.label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}

/** Side menu on desktop. */
export function SideNav({ items }: { items: NavItem[] }) {
  return (
    <nav aria-label={el.nav.mainMenu} className="hidden w-56 shrink-0 border-r border-surface-2 bg-surface p-3 md:block">
      <ul className="flex flex-col gap-1">
        {items.map((item) => (
          <li key={item.to}>
            <NavLink
              to={item.to}
              end={item.end}
              className={({ isActive }) => `${linkBase} ${isActive ? 'bg-surface-2 text-mauve' : 'text-text'}`}
            >
              <span aria-hidden>{item.icon}</span>
              {item.label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}
