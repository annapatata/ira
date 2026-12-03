import { useId, useState, type InputHTMLAttributes, type Ref } from 'react'
import { el } from '../../i18n/el'

export const inputClass =
  'min-h-11 w-full rounded-lg border border-surface-2 bg-surface-2 px-3 text-base text-text placeholder:text-text-2/70 focus:border-mauve focus:outline-none aria-[invalid=true]:border-warning'

type Props = InputHTMLAttributes<HTMLInputElement> & {
  label: string
  error?: string
  hint?: string
  ref?: Ref<HTMLInputElement>
}

export function TextField({ label, error, hint, ref, ...props }: Props) {
  const id = useId()
  const descId = `${id}-desc`
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm text-text-2">
        {label}
      </label>
      <input
        id={id}
        ref={ref}
        aria-invalid={error ? true : undefined}
        aria-describedby={error || hint ? descId : undefined}
        className={inputClass}
        {...props}
      />
      <FieldMessage id={descId} error={error} hint={hint} />
    </div>
  )
}

export function PasswordField({ label, error, hint, ref, ...props }: Props) {
  const id = useId()
  const descId = `${id}-desc`
  const [visible, setVisible] = useState(false)
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm text-text-2">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          ref={ref}
          type={visible ? 'text' : 'password'}
          aria-invalid={error ? true : undefined}
          aria-describedby={error || hint ? descId : undefined}
          className={`${inputClass} pr-12`}
          {...props}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? el.login.hidePassword : el.login.showPassword}
          className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-text-2 hover:text-text"
        >
          <span aria-hidden>{visible ? '🙈' : '👁'}</span>
        </button>
      </div>
      <FieldMessage id={descId} error={error} hint={hint} />
    </div>
  )
}

function FieldMessage({ id, error, hint }: { id: string; error?: string; hint?: string }) {
  if (error)
    return (
      <p id={id} role="alert" className="text-sm text-warning">
        {error}
      </p>
    )
  if (hint)
    return (
      <p id={id} className="text-xs text-text-2">
        {hint}
      </p>
    )
  return null
}
