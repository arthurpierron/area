import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useSearchParams } from 'react-router'
import { api, toApiError } from '../api/client'
import { PageHeading } from '../components/PageHeading'
import { StatusMessage } from '../components/form'

type State = { step: 'pending' } | { step: 'confirmed'; email: string } | { step: 'failed'; code: string }

// Opened from the link of the confirmation email: /confirm?token=…
export function ConfirmPage() {
  const { t } = useTranslation()
  const [params] = useSearchParams()
  const token = params.get('token')
  const [state, setState] = useState<State>(
    token ? { step: 'pending' } : { step: 'failed', code: 'MISSING_TOKEN' },
  )
  // A token works only once: never send it twice, even when React runs the effect twice in development.
  const sent = useRef(false)

  useEffect(() => {
    if (!token || sent.current) return
    sent.current = true
    api
      .POST('/auth/confirm', { body: { token } })
      .then(({ data, error }) =>
        setState(
          data
            ? { step: 'confirmed', email: data.email }
            : { step: 'failed', code: toApiError(error).code },
        ),
      )
      .catch((thrown: unknown) => setState({ step: 'failed', code: toApiError(thrown).code }))
  }, [token])

  return (
    <>
      <PageHeading>{t('confirm.title')}</PageHeading>
      <StatusMessage>
        {state.step === 'pending' && t('confirm.pending')}
        {state.step === 'confirmed' && t('confirm.confirmed', { email: state.email })}
        {state.step === 'failed' &&
          t(`confirm.errors.${state.code}`, { defaultValue: t(`errors.${state.code}`, { defaultValue: t('errors.UNKNOWN_ERROR') }) })}
      </StatusMessage>
      {state.step === 'confirmed' && (
        <p>
          <Link to="/login" className="button primary">
            {t('confirm.signIn')}
          </Link>
        </p>
      )}
      {state.step === 'failed' && (
        <p>
          <Link to="/register">{t('confirm.registerAgain')}</Link>
        </p>
      )}
    </>
  )
}
