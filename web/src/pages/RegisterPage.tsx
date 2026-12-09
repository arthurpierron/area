import { useEffect, useId, useRef, useState, type FormEvent, type MouseEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { api, fieldOf, toApiError } from '../api/client'
import {
  EMAIL_MAX_LENGTH,
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
  looksLikeEmail,
} from '../api/limits'
import { PageHeading } from '../components/PageHeading'

type Field = 'email' | 'password'
type FieldErrors = Partial<Record<Field, string>>

// Each message is a translation key plus its values, so it follows a language switch.
interface Message {
  key: string
  values?: Record<string, number | string>
}

function validate(email: string, password: string): Partial<Record<Field, Message>> {
  const errors: Partial<Record<Field, Message>> = {}
  if (email.trim() === '') errors.email = { key: 'register.errors.emailRequired' }
  else if (email.length > EMAIL_MAX_LENGTH)
    errors.email = { key: 'register.errors.emailTooLong', values: { max: EMAIL_MAX_LENGTH } }
  else if (!looksLikeEmail(email)) errors.email = { key: 'register.errors.emailInvalid' }

  if (password === '') errors.password = { key: 'register.errors.passwordRequired' }
  else if (password.length < PASSWORD_MIN_LENGTH)
    errors.password = {
      key: 'register.errors.passwordTooShort',
      values: { min: PASSWORD_MIN_LENGTH },
    }
  else if (password.length > PASSWORD_MAX_LENGTH)
    errors.password = {
      key: 'register.errors.passwordTooLong',
      values: { max: PASSWORD_MAX_LENGTH },
    }
  return errors
}

export function RegisterPage() {
  const { t } = useTranslation()
  const id = useId()
  const ids = {
    email: `${id}-email`,
    password: `${id}-password`,
    passwordHint: `${id}-password-hint`,
    summaryTitle: `${id}-summary-title`,
  }

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<Field, Message>>>({})
  const [formError, setFormError] = useState<Message | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [createdEmail, setCreatedEmail] = useState<string | null>(null)
  // Bumped on every failed submit, so the summary takes focus again even if it was already shown.
  const [attempt, setAttempt] = useState(0)

  const summaryRef = useRef<HTMLElement>(null)
  const successRef = useRef<HTMLHeadingElement>(null)
  const inputRefs = {
    email: useRef<HTMLInputElement>(null),
    password: useRef<HTMLInputElement>(null),
  }

  useEffect(() => {
    if (attempt > 0) summaryRef.current?.focus()
  }, [attempt])

  useEffect(() => {
    if (createdEmail) successRef.current?.focus()
  }, [createdEmail])

  const messages: FieldErrors = Object.fromEntries(
    Object.entries(fieldErrors).map(([field, m]) => [field, t(m.key, m.values ?? {})]),
  )
  const hasErrors = Object.keys(fieldErrors).length > 0 || formError !== null

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting) return

    const errors = validate(email, password)
    setFormError(null)
    setFieldErrors(errors)
    if (Object.keys(errors).length > 0) {
      setAttempt((a) => a + 1)
      return
    }

    setSubmitting(true)
    try {
      const { data, error } = await api.POST('/auth/register', { body: { email, password } })
      if (data) {
        setCreatedEmail(data.email)
        return
      }
      const apiError = toApiError(error)
      const serverFieldErrors: Partial<Record<Field, Message>> = {}
      for (const detail of apiError.details) {
        const field = fieldOf(detail)
        if (field === 'email' || field === 'password') {
          serverFieldErrors[field] = { key: `register.errors.${field}Rejected` }
        }
      }
      setFieldErrors(serverFieldErrors)
      setFormError({ key: `errors.${apiError.code}` })
      setAttempt((a) => a + 1)
    } catch (thrown) {
      setFormError({ key: `errors.${toApiError(thrown).code}` })
      setAttempt((a) => a + 1)
    } finally {
      setSubmitting(false)
    }
  }

  function focusField(field: Field) {
    return (event: MouseEvent<HTMLAnchorElement>) => {
      event.preventDefault()
      inputRefs[field].current?.focus()
    }
  }

  if (createdEmail) {
    return (
      <>
        <h1 ref={successRef} tabIndex={-1}>
          {t('register.successTitle')}
        </h1>
        <p>{t('register.successBody', { email: createdEmail })}</p>
        <p>
          <Link to="/">{t('register.backHome')}</Link>
        </p>
      </>
    )
  }

  return (
    <>
      <PageHeading>{t('register.title')}</PageHeading>
      <p>{t('register.intro')}</p>

      {hasErrors && (
        <section
          ref={summaryRef}
          className="error-summary"
          tabIndex={-1}
          aria-labelledby={ids.summaryTitle}
        >
          <h2 id={ids.summaryTitle}>{t('register.errors.summaryTitle')}</h2>
          <ul>
            {formError && (
              <li>{t(formError.key, { defaultValue: t('errors.UNKNOWN_ERROR') })}</li>
            )}
            {(['email', 'password'] as const).map(
              (field) =>
                messages[field] && (
                  <li key={field}>
                    <a href={`#${ids[field]}`} onClick={focusField(field)}>
                      {messages[field]}
                    </a>
                  </li>
                ),
            )}
          </ul>
        </section>
      )}

      <form className="form" noValidate onSubmit={onSubmit}>
        <div className="field">
          <label htmlFor={ids.email}>{t('register.email.label')}</label>
          {messages.email && (
            <p id={`${ids.email}-error`} className="field-error">
              {messages.email}
            </p>
          )}
          <input
            ref={inputRefs.email}
            id={ids.email}
            name="email"
            type="email"
            autoComplete="email"
            spellCheck={false}
            required
            maxLength={EMAIL_MAX_LENGTH}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-invalid={messages.email ? true : undefined}
            aria-describedby={messages.email ? `${ids.email}-error` : undefined}
          />
        </div>

        <div className="field">
          <label htmlFor={ids.password}>{t('register.password.label')}</label>
          <p id={ids.passwordHint} className="hint">
            {t('register.password.hint', { min: PASSWORD_MIN_LENGTH })}
          </p>
          {messages.password && (
            <p id={`${ids.password}-error`} className="field-error">
              {messages.password}
            </p>
          )}
          <input
            ref={inputRefs.password}
            id={ids.password}
            name="password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            required
            minLength={PASSWORD_MIN_LENGTH}
            maxLength={PASSWORD_MAX_LENGTH}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            aria-invalid={messages.password ? true : undefined}
            aria-describedby={
              messages.password ? `${ids.passwordHint} ${ids.password}-error` : ids.passwordHint
            }
          />
          <label className="checkbox">
            <input
              type="checkbox"
              checked={showPassword}
              onChange={(e) => setShowPassword(e.target.checked)}
            />
            {t('register.showPassword')}
          </label>
        </div>

        <button type="submit" className="primary" aria-disabled={submitting || undefined}>
          {submitting ? t('register.submitting') : t('register.submit')}
        </button>
      </form>
    </>
  )
}
