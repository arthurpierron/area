import { useCallback, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useSearchParams } from 'react-router'
import { useAbout, useLocalize, type AboutService } from '../api/about'
import { api, toApiError } from '../api/client'
import type { components } from '../api/schema'
import { openExternal } from '../navigation'
import { PageHeading } from '../components/PageHeading'
import { StatusMessage } from '../components/form'

type Subscription = components['schemas']['Subscription']

// Result of the OAuth2 round trip, read once from /services?service=…&status=…&reason=…
function readCallback(params: URLSearchParams): { service: string; ok: boolean; reason: string } | null {
  const service = params.get('service')
  const status = params.get('status')
  if (!service || (status !== 'connected' && status !== 'error')) return null
  return { service, ok: status === 'connected', reason: params.get('reason') ?? 'unknown' }
}

export function ServicesPage() {
  const { t } = useTranslation()
  const localize = useLocalize()
  const { about, errorCode: aboutError, reload } = useAbout()
  const [params, setParams] = useSearchParams()
  const [callback] = useState(() => readCallback(params))
  const [subscriptions, setSubscriptions] = useState<Subscription[] | null>(null)
  const [message, setMessage] = useState<string | null>(null)
  const [busy, setBusy] = useState<string | null>(null)
  const [confirming, setConfirming] = useState<string | null>(null)

  // The callback parameters are shown once, then removed so a reload does not repeat the message.
  useEffect(() => {
    if (callback) setParams({}, { replace: true })
  }, [callback, setParams])

  const [version, setVersion] = useState(0)
  const loadSubscriptions = useCallback(() => setVersion((v) => v + 1), [])

  useEffect(() => {
    let live = true
    api
      .GET('/subscriptions')
      .then(({ data, error }) => {
        if (!live) return
        if (data) setSubscriptions(data.subscriptions)
        else setMessage(t(`errors.${toApiError(error).code}`, { defaultValue: t('errors.UNKNOWN_ERROR') }))
      })
      .catch((e: unknown) => live && setMessage(t(`errors.${toApiError(e).code}`)))
    return () => {
      live = false
    }
    // Reloaded on demand only, not when the language changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [version])

  const serviceName = (id: string) => {
    const service = about?.services.find((s) => s.id === id)
    return service ? localize(service.name) : id
  }

  async function connect(service: AboutService) {
    setBusy(service.id)
    setMessage(null)
    try {
      const { data, error } = await api.POST('/services/{service}/authorize', {
        params: { path: { service: service.id } },
      })
      if (data) {
        // The service asks the user to grant access, then sends the browser back to /services.
        openExternal(data.authorizationUrl)
        return
      }
      const code = toApiError(error).code
      setMessage(
        code === 'NOT_FOUND'
          ? t('services.errors.notConfigured', { service: localize(service.name) })
          : t(`errors.${code}`, { defaultValue: t('errors.UNKNOWN_ERROR') }),
      )
    } catch (e) {
      setMessage(t(`errors.${toApiError(e).code}`))
    } finally {
      setBusy(null)
    }
  }

  async function disconnect(service: AboutService) {
    setBusy(service.id)
    setConfirming(null)
    try {
      const { error, response } = await api.DELETE('/subscriptions/{service}', {
        params: { path: { service: service.id } },
      })
      if (response.ok) {
        setMessage(t('services.disconnected', { service: localize(service.name) }))
        loadSubscriptions()
      } else {
        setMessage(t(`errors.${toApiError(error).code}`, { defaultValue: t('errors.UNKNOWN_ERROR') }))
      }
    } catch (e) {
      setMessage(t(`errors.${toApiError(e).code}`))
    } finally {
      setBusy(null)
    }
  }

  const callbackMessage = callback
    ? callback.ok
      ? t('services.connected', { service: serviceName(callback.service) })
      : t(`services.callbackErrors.${callback.reason}`, {
          service: serviceName(callback.service),
          defaultValue: t('services.callbackErrors.unknown', { service: serviceName(callback.service) }),
        })
    : null

  return (
    <>
      <PageHeading>{t('services.title')}</PageHeading>
      <p>{t('services.intro')}</p>
      <StatusMessage>{message ?? callbackMessage ?? ''}</StatusMessage>

      {aboutError && (
        <div className="error-summary">
          <p>{t(`errors.${aboutError}`, { defaultValue: t('errors.UNKNOWN_ERROR') })}</p>
          <button type="button" onClick={reload}>
            {t('common.retry')}
          </button>
        </div>
      )}
      {!about && !aboutError && <p>{t('common.loading')}</p>}

      {about && (
        <ul className="cards">
          {about.services.map((service) => {
            const subscription = subscriptions?.find((s) => s.service === service.id)
            const name = localize(service.name)
            const headingId = `service-${service.id}`
            return (
              <li key={service.id} className="card">
                <section aria-labelledby={headingId}>
                  <h2 id={headingId}>{name}</h2>
                  <p>{localize(service.description)}</p>
                  <p className="muted">
                    {t('services.counts', {
                      actions: service.actions.length,
                      reactions: service.reactions.length,
                    })}
                  </p>
                  {service.auth === 'oauth2' ? (
                    <>
                      <p className="state">
                        {!subscription && t('services.state.notConnected')}
                        {subscription?.status === 'active' && t('services.state.connected')}
                        {subscription?.status === 'reauthorization_required' &&
                          t('services.state.reauthorize')}
                      </p>
                      <div className="actions">
                        {(!subscription || subscription.status === 'reauthorization_required') && (
                          <button
                            type="button"
                            className="primary"
                            aria-disabled={busy === service.id || undefined}
                            onClick={() => busy !== service.id && connect(service)}
                          >
                            {subscription
                              ? t('services.reconnect', { service: name })
                              : t('services.connect', { service: name })}
                          </button>
                        )}
                        {subscription && confirming !== service.id && (
                          <button type="button" onClick={() => setConfirming(service.id)}>
                            {t('services.disconnect', { service: name })}
                          </button>
                        )}
                        {subscription && confirming === service.id && (
                          <>
                            <button type="button" className="danger" onClick={() => disconnect(service)}>
                              {t('services.confirmDisconnect', { service: name })}
                            </button>
                            <button type="button" onClick={() => setConfirming(null)}>
                              {t('common.cancel')}
                            </button>
                          </>
                        )}
                      </div>
                    </>
                  ) : (
                    <p className="state">{t(`services.auth.${service.auth}`)}</p>
                  )}
                </section>
              </li>
            )
          })}
        </ul>
      )}
    </>
  )
}
