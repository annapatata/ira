import { createBrowserRouter, Navigate } from 'react-router'
import { el } from './i18n/el'
import { LoginPage } from './features/auth/LoginPage'
import { CoachLayout } from './routes/coach/CoachLayout'
import { PlayerLayout } from './routes/player/PlayerLayout'
import { PlaceholderPage } from './routes/PlaceholderPage'
import { NotFoundPage } from './routes/NotFoundPage'

// Role guards on /coach and /player are added in Phase 1 (RLS enforces access in the DB regardless).
export const router = createBrowserRouter([
  { path: '/', element: <Navigate to="/login" replace /> },
  { path: '/login', element: <LoginPage /> },
  {
    path: '/coach',
    element: <CoachLayout />,
    children: [
      { index: true, element: <PlaceholderPage title={el.nav.home} /> },
      { path: 'players', element: <PlaceholderPage title={el.nav.players} /> },
      { path: 'practices', element: <PlaceholderPage title={el.nav.practices} /> },
      { path: 'exercises', element: <PlaceholderPage title={el.nav.exercises} /> },
      { path: 'announcements', element: <PlaceholderPage title={el.nav.announcements} /> },
      { path: 'accounts', element: <PlaceholderPage title={el.nav.accounts} /> },
    ],
  },
  {
    path: '/player',
    element: <PlayerLayout />,
    children: [
      { index: true, element: <PlaceholderPage title={el.nav.home} /> },
      { path: 'gym', element: <PlaceholderPage title={el.nav.gym} /> },
      { path: 'announcements', element: <PlaceholderPage title={el.nav.announcements} /> },
      { path: 'profile', element: <PlaceholderPage title={el.nav.profile} /> },
    ],
  },
  { path: '*', element: <NotFoundPage /> },
])
