import { useState, type FormEvent } from 'react'
import { el } from '../../i18n/el'
import { Logo } from '../../components/ui/Logo'

// Phase 0: layout only. Real sign-in is wired up in Phase 1.
export function LoginPage() {
  const [showPassword, setShowPassword] = useState(false)
  const [message, setMessage] = useState<string | null>(null)

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setMessage(el.login.notReady)
  }

  const inputClass =
    'min-h-11 w-full rounded-lg border border-surface-2 bg-surface-2 px-3 text-base text-text placeholder:text-text-2/70 focus:border-mauve focus:outline-none'

  return (
    <main
      className="flex min-h-dvh items-center justify-center p-4"
      style={{ paddingTop: 'max(1rem, env(safe-area-inset-top))' }}
    >
      <div className="w-full max-w-sm">
        <div className="mb-8 flex flex-col items-center gap-4 text-center">
          <Logo size={112} />
          <p className="text-lg font-bold uppercase tracking-wide">{el.app.headerTitle}</p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4 rounded-2xl bg-surface p-6 shadow-lg shadow-black/40">
          <div>
            <h1 className="text-xl font-bold">{el.login.title}</h1>
            <p className="mt-1 text-sm text-text-2">{el.login.subtitle}</p>
          </div>

          <label className="flex flex-col gap-1.5">
            <span className="text-sm text-text-2">{el.login.username}</span>
            <input
              name="username"
              autoComplete="username"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              placeholder={el.login.usernamePlaceholder}
              className={inputClass}
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-sm text-text-2">{el.login.password}</span>
            <div className="relative">
              <input
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                className={`${inputClass} pr-12`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? el.login.hidePassword : el.login.showPassword}
                className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-text-2 hover:text-text"
              >
                <span aria-hidden>{showPassword ? '🙈' : '👁'}</span>
              </button>
            </div>
          </label>

          <button
            type="submit"
            className="min-h-11 rounded-lg bg-mauve font-semibold text-black transition-colors hover:bg-mauve-light"
          >
            {el.login.submit}
          </button>

          {message && (
            <p role="status" className="text-center text-sm text-text-2">
              {message}
            </p>
          )}
        </form>

        <p className="mt-6 text-center text-sm text-text-2">{el.login.help}</p>
      </div>
    </main>
  )
}
