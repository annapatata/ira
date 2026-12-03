import type { ButtonHTMLAttributes } from 'react'

type Variant = 'primary' | 'secondary' | 'danger' | 'ghost'

const variants: Record<Variant, string> = {
  // Black text on mauve for contrast (PLAN.md section 8).
  primary: 'bg-mauve text-black hover:bg-mauve-light',
  secondary: 'bg-mauve-deep text-white hover:bg-mauve-deep/80',
  danger: 'bg-red-700 text-white hover:bg-red-600',
  ghost: 'bg-transparent text-text hover:bg-surface-2',
}

export function Button({
  variant = 'primary',
  className = '',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return (
    <button
      {...props}
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]} ${className}`}
    />
  )
}
