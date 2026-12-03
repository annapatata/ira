import { el } from '../i18n/el'

/** Temporary page body until the real screen is built in a later phase. */
export function PlaceholderPage({ title }: { title: string }) {
  return (
    <section>
      <h1 className="mb-2 text-xl font-bold uppercase">{title}</h1>
      <p className="text-text-2">{el.placeholder.comingSoon}</p>
    </section>
  )
}
