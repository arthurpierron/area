import {
  useEffect,
  useId,
  useRef,
  type InputHTMLAttributes,
  type MouseEvent,
  type ReactNode,
} from 'react'
import { useTranslation } from 'react-i18next'

export interface SummaryItem {
  text: string
  // Id of the field the error belongs to; the item then links to it.
  fieldId?: string
}

// Error summary shown above a form after a refused submit. It takes focus each time
// `attempt` changes, so keyboard and screen reader users hear what went wrong.
export function ErrorSummary({ items, attempt }: { items: SummaryItem[]; attempt: number }) {
  const { t } = useTranslation()
  const ref = useRef<HTMLElement>(null)
  const titleId = useId()

  useEffect(() => {
    if (attempt > 0) ref.current?.focus()
  }, [attempt])

  if (items.length === 0) return null

  const focusField = (fieldId: string) => (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault()
    document.getElementById(fieldId)?.focus()
  }

  return (
    // A named section is a region: aria-labelledby is supported there, and screen readers list it.
    <section ref={ref} className="error-summary" tabIndex={-1} aria-labelledby={titleId}>
      <h2 id={titleId}>{t('form.summaryTitle')}</h2>
      <ul>
        {items.map((item) => (
          <li key={`${item.fieldId ?? ''}${item.text}`}>
            {item.fieldId ? (
              <a href={`#${item.fieldId}`} onClick={focusField(item.fieldId)}>
                {item.text}
              </a>
            ) : (
              item.text
            )}
          </li>
        ))}
      </ul>
    </section>
  )
}

interface TextFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'id'> {
  id: string
  label: ReactNode
  hint?: ReactNode
  error?: string
  after?: ReactNode
}

// Labelled input whose hint and error are read with it (aria-describedby).
export function TextField({ id, label, hint, error, after, ...input }: TextFieldProps) {
  const hintId = `${id}-hint`
  const errorId = `${id}-error`
  const describedBy = [hint ? hintId : null, error ? errorId : null].filter(Boolean).join(' ')
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {hint && (
        <p id={hintId} className="hint">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className="field-error">
          {error}
        </p>
      )}
      <input
        id={id}
        {...input}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy || undefined}
      />
      {after}
    </div>
  )
}

// Polite live region for results that should be announced without moving focus.
// role="status" is kept over <output>, whose live-region support varies between screen readers.
export function StatusMessage({ children }: { children: ReactNode }) {
  return (
    // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role
    <p role="status" className="status">
      {children}
    </p>
  )
}
