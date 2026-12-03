import { el } from '../../i18n/el'

// The crest is blue on white, so it sits inside a white disc on the dark theme.
export function Logo({ size = 40 }: { size?: number }) {
  return (
    <span
      className="inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-white ring-2 ring-mauve"
      style={{ width: size, height: size }}
    >
      <img src="/logo.png" alt={el.app.logoAlt} width={size} height={size} className="h-full w-full object-contain" />
    </span>
  )
}
