import { Navigate, Outlet, useLocation } from 'react-router'
import { el } from '../../i18n/el'
import { Button } from '../../components/ui/Button'
import { FullPageMessage } from '../../components/ui/FullPageMessage'
import { homeFor, useAuth, type Role } from './AuthProvider'

export const ONBOARDING_PATH = '/player/onboarding'
export const CHANGE_PASSWORD_PATH = '/change-password'

function Loading() {
  return (
    <FullPageMessage>
      <p role="status">{el.app.loading}</p>
    </FullPageMessage>
  )
}

function ProfileProblem() {
  const { signOut } = useAuth()
  return (
    <FullPageMessage>
      <p>{el.app.profileMissing}</p>
      <Button variant="secondary" onClick={() => void signOut()}>
        {el.app.signOut}
      </Button>
    </FullPageMessage>
  )
}

/** "/" → login, or the home of the signed-in role. */
export function RootRedirect() {
  const { session, profile, loading, profileError } = useAuth()
  if (loading) return <Loading />
  if (!session) return <Navigate to="/login" replace />
  if (profileError || !profile) return <ProfileProblem />
  return <Navigate to={homeFor(profile.role)} replace />
}

/** Signed-in users only; does not enforce the password/onboarding steps (used by those pages). */
export function RequireSession() {
  const { session, profile, loading, profileError } = useAuth()
  if (loading) return <Loading />
  if (!session) return <Navigate to="/login" replace />
  if (profileError || !profile) return <ProfileProblem />
  return <Outlet />
}

/**
 * Role gate for /coach/* and /player/*. A user of the other role is sent to their own home.
 * The database enforces the same rules with RLS; this only keeps the UI honest.
 */
export function RequireRole({ role }: { role: Role }) {
  const { session, profile, loading, profileError } = useAuth()
  const { pathname } = useLocation()

  if (loading) return <Loading />
  if (!session) return <Navigate to="/login" replace />
  if (profileError || !profile) return <ProfileProblem />
  if (profile.role !== role) return <Navigate to={homeFor(profile.role)} replace />
  if (profile.must_change_password) return <Navigate to={CHANGE_PASSWORD_PATH} replace />

  if (role === 'player') {
    const onOnboarding = pathname === ONBOARDING_PATH
    if (!profile.onboarding_completed && !onOnboarding) return <Navigate to={ONBOARDING_PATH} replace />
    if (profile.onboarding_completed && onOnboarding) return <Navigate to="/player" replace />
  }

  return <Outlet />
}
