import { useId, useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router'
import { api, toApiError } from '../api/client'
import { EMAIL_MAX_LENGTH, PASSWORD_MAX_LENGTH } from '../api/limits'
import { safeNext } from '../auth/next'
import { saveSession } from '../auth/session'
import { useSession } from '../auth/useSession'
import { PageHeading } from '../components/PageHeading'
import { ErrorSummary, TextField, type SummaryItem } from '../components/form'

type Field = 'email' | 'password'

// Codes of POST /auth/login that get a message specific to this page.
const LOGIN_MESSAGES: Record<string, string> = {
  UNAUTHORIZED: 'login.errors.wrongCredentials',
  EMAIL_NOT_CONFIRMED: 'login.errors.notConfirmed',
}

export function LoginPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const session = useSession()
  const id = useId()
  const ids: Record<Field, string> = { email: `${id}-email`, password: `${id}-password` }

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<Field, string>>>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [attempt, setAttempt] = useState(0)
  const [submitting, setSubmitting] = useState(false)

  const next = safeNext(params.get('next'))
  if (session && !submitting) return <Navigate to={next} replace />

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting) return
    const errors: Partial<Record<Field, string>> = {}
    if (email.trim() === '') errors.email = 'register.errors.emailRequired'
    if (password === '') errors.password = 'login.errors.passwordRequired'
    setFieldErrors(errors)
    setFormError(null)
    if (Object.keys(errors).length > 0) {
      setAttempt((a) => a + 1)
      return
    }

    setSubmitting(true)
    try {
      const { data, error } = await api.POST('/auth/login', { body: { email: email.trim(), password } })
      if (data) {
        saveSession(data)
        navigate(next, { replace: true })
        return
      }
      const code = toApiError(error).code
      setFormError(LOGIN_MESSAGES[code] ?? `errors.${code}`)
    } catch (thrown) {
      setFormError(`errors.${toApiError(thrown).code}`)
    } finally {
      setSubmitting(false)
    }
    setAttempt((a) => a + 1)
  }

  const items: SummaryItem[] = [
    ...(formError ? [{ text: t(formError, { defaultValue: t('errors.UNKNOWN_ERROR') }) }] : []),
    ...(['email', 'password'] as const)
      .filter((f) => fieldErrors[f])
      .map((f) => ({ text: t(fieldErrors[f]!), fieldId: ids[f] })),
  ]

  return (
    <>
      <PageHeading>{t('login.title')}</PageHeading>
      <ErrorSummary items={items} attempt={attempt} />
      <form className="form" noValidate onSubmit={onSubmit}>
        <TextField
          id={ids.email}
          label={t('register.email.label')}
          error={fieldErrors.email && t(fieldErrors.email)}
          name="email"
          type="email"
          autoComplete="email"
          spellCheck={false}
          required
          maxLength={EMAIL_MAX_LENGTH}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <TextField
          id={ids.password}
          label={t('register.password.label')}
          error={fieldErrors.password && t(fieldErrors.password)}
          name="password"
          type="password"
          autoComplete="current-password"
          required
          maxLength={PASSWORD_MAX_LENGTH}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <button type="submit" className="primary" aria-disabled={submitting || undefined}>
          {submitting ? t('login.submitting') : t('login.submit')}
        </button>
      </form>
      <p>
        {t('login.noAccount')} <Link to="/register">{t('login.createAccount')}</Link>
      </p>
    </>
  )
}
