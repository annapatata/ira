import { createBrowserRouter } from 'react-router'
import { el } from './i18n/el'
import { LoginPage } from './features/auth/LoginPage'
import { ChangePasswordPage } from './features/auth/ChangePasswordPage'
import { RequireRole, RequireSession, RootRedirect } from './features/auth/guards'
import { OnboardingPage } from './features/onboarding/OnboardingPage'
import { AccountsPage } from './features/accounts/AccountsPage'
import { CoachLayout } from './routes/coach/CoachLayout'
import { PlayerLayout } from './routes/player/PlayerLayout'
import { PlaceholderPage } from './routes/PlaceholderPage'
import { NotFoundPage } from './routes/NotFoundPage'

export const router = createBrowserRouter([
  { path: '/', element: <RootRedirect /> },
  { path: '/login', element: <LoginPage /> },
  {
    element: <RequireSession />,
    children: [{ path: '/change-password', element: <ChangePasswordPage /> }],
  },
  {
    path: '/coach',
    element: <RequireRole role="coach" />,
    children: [
      {
        element: <CoachLayout />,
        children: [
          { index: true, element: <PlaceholderPage title={el.nav.home} /> },
          { path: 'players', element: <PlaceholderPage title={el.nav.players} /> },
          { path: 'practices', element: <PlaceholderPage title={el.nav.practices} /> },
          { path: 'exercises', element: <PlaceholderPage title={el.nav.exercises} /> },
          { path: 'announcements', element: <PlaceholderPage title={el.nav.announcements} /> },
          { path: 'accounts', element: <AccountsPage /> },
        ],
      },
    ],
  },
  {
    path: '/player',
    element: <RequireRole role="player" />,
    children: [
      { path: 'onboarding', element: <OnboardingPage /> },
      {
        element: <PlayerLayout />,
        children: [
          { index: true, element: <PlaceholderPage title={el.nav.home} /> },
          { path: 'gym', element: <PlaceholderPage title={el.nav.gym} /> },
          { path: 'announcements', element: <PlaceholderPage title={el.nav.announcements} /> },
          { path: 'profile', element: <PlaceholderPage title={el.nav.profile} /> },
        ],
      },
    ],
  },
  { path: '*', element: <NotFoundPage /> },
])
