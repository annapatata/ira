import { Link } from 'react-router'
import { el } from '../i18n/el'

export function NotFoundPage() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 p-4 text-center">
      <h1 className="text-xl font-bold">{el.notFound.title}</h1>
      <Link to="/login" className="text-mauve-light underline">
        {el.notFound.back}
      </Link>
    </main>
  )
}
