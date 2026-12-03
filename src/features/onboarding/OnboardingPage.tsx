import { el } from '../../i18n/el'
import { Button } from '../../components/ui/Button'
import { Logo } from '../../components/ui/Logo'
import { useAuth } from '../auth/AuthProvider'

// Placeholder until the 7-step wizard is built in Phase 2.
export function OnboardingPage() {
  const { signOut } = useAuth()
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 p-4 text-center">
      <Logo size={72} />
      <h1 className="text-xl font-bold">{el.onboarding.title}</h1>
      <p className="max-w-sm text-text-2">{el.onboarding.comingSoon}</p>
      <Button variant="ghost" onClick={() => void signOut()}>
        {el.app.signOut}
      </Button>
    </main>
  )
}
