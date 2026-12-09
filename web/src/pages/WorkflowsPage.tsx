import { useCallback, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useLocation } from 'react-router'
import { nodeIndex, useAbout, useLocalize } from '../api/about'
import { api, toApiError } from '../api/client'
import type { components } from '../api/schema'
import { PageHeading } from '../components/PageHeading'
import { StatusMessage } from '../components/form'

type WorkflowSummary = components['schemas']['WorkflowSummary']

export function WorkflowsPage() {
  const { t, i18n } = useTranslation()
  const localize = useLocalize()
  const { about } = useAbout()
  const location = useLocation()
  const [workflows, setWorkflows] = useState<WorkflowSummary[] | null>(null)
  const [message, setMessage] = useState<string | null>(
    (location.state as { saved?: string } | null)?.saved
      ? t('workflows.saved', { name: (location.state as { saved: string }).saved })
      : null,
  )
  const [needsSubscription, setNeedsSubscription] = useState(false)
  const [confirming, setConfirming] = useState<string | null>(null)

  const errorText = useCallback(
    (e: unknown) => t(`errors.${toApiError(e).code}`, { defaultValue: t('errors.UNKNOWN_ERROR') }),
    [t],
  )

  // The load error is kept as a code, so its message follows a language switch without reloading.
  const [loadError, setLoadError] = useState<string | null>(null)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let live = true
    api
      .GET('/workflows')
      .then(({ data, error }) => {
        if (!live) return
        if (data) setWorkflows(data.workflows)
        else setLoadError(toApiError(error).code)
      })
      .catch((e: unknown) => live && setLoadError(toApiError(e).code))
    return () => {
      live = false
    }
  }, [attempt])

  function retry() {
    setLoadError(null)
    setAttempt((a) => a + 1)
  }

  const index = about ? nodeIndex(about) : null
  const triggerLabel = (type: string) => {
    const entry = index?.get(type)
    if (!entry) return type
    const service = entry.service ? `${localize(entry.service.name)} : ` : ''
    return service + localize(entry.node.name)
  }

  async function setEnabled(workflow: WorkflowSummary, enabled: boolean) {
    setNeedsSubscription(false)
    try {
      const { data, error } = await api.PATCH('/workflows/{workflowId}', {
        params: { path: { workflowId: workflow.id } },
        body: { enabled },
      })
      if (data) {
        setWorkflows((list) => list?.map((w) => (w.id === data.id ? { ...w, enabled: data.enabled } : w)) ?? null)
        setMessage(t(enabled ? 'workflows.enabledNow' : 'workflows.disabledNow', { name: workflow.name }))
        return
      }
      const code = toApiError(error).code
      setNeedsSubscription(code === 'SUBSCRIPTION_REQUIRED')
      setMessage(errorText(error))
    } catch (e) {
      setMessage(errorText(e))
    }
  }

  async function remove(workflow: WorkflowSummary) {
    setConfirming(null)
    try {
      const { error, response } = await api.DELETE('/workflows/{workflowId}', {
        params: { path: { workflowId: workflow.id } },
      })
      if (response.ok) {
        setWorkflows((list) => list?.filter((w) => w.id !== workflow.id) ?? null)
        setMessage(t('workflows.deleted', { name: workflow.name }))
      } else setMessage(errorText(error))
    } catch (e) {
      setMessage(errorText(e))
    }
  }

  const dateFormat = new Intl.DateTimeFormat(i18n.resolvedLanguage, { dateStyle: 'short', timeStyle: 'short' })

  return (
    <>
      <PageHeading>{t('workflows.title')}</PageHeading>
      <p>
        <Link to="/workflows/new" className="button primary">
          {t('workflows.create')}
        </Link>
      </p>
      <StatusMessage>{message ?? ''}</StatusMessage>
      {needsSubscription && (
        <p>
          <Link to="/services">{t('workflows.goToServices')}</Link>
        </p>
      )}

      {loadError && (
        <div className="error-summary">
          <p>{t(`errors.${loadError}`, { defaultValue: t('errors.UNKNOWN_ERROR') })}</p>
          <button type="button" onClick={retry}>
            {t('common.retry')}
          </button>
        </div>
      )}
      {!workflows && !loadError && <p>{t('common.loading')}</p>}
      {workflows?.length === 0 && <p>{t('workflows.empty')}</p>}
      {workflows && workflows.length > 0 && (
        <ul className="cards">
          {workflows.map((workflow) => {
            const headingId = `workflow-${workflow.id}`
            const toggleId = `workflow-${workflow.id}-enabled`
            return (
              <li key={workflow.id} className="card">
                <section aria-labelledby={headingId}>
                  <h2 id={headingId}>{workflow.name}</h2>
                  <p>
                    {t('workflows.trigger')} {triggerLabel(workflow.triggerType)}
                  </p>
                  <p className="muted">
                    {workflow.lastRun
                      ? t('workflows.lastRun', {
                          status: t(`runs.status.${workflow.lastRun.status}`),
                          date: dateFormat.format(new Date(workflow.lastRun.createdAt)),
                        })
                      : t('workflows.neverRun')}
                  </p>
                  <div className="actions">
                    <label className="checkbox" htmlFor={toggleId}>
                      <input
                        id={toggleId}
                        type="checkbox"
                        checked={workflow.enabled}
                        onChange={(e) => setEnabled(workflow, e.target.checked)}
                      />
                      {t('workflows.enabled', { name: workflow.name })}
                    </label>
                    <Link to={`/workflows/${workflow.id}`} className="button">
                      {t('workflows.edit', { name: workflow.name })}
                    </Link>
                    <Link to={`/workflows/${workflow.id}/runs`} className="button">
                      {t('workflows.history', { name: workflow.name })}
                    </Link>
                    {confirming !== workflow.id ? (
                      <button type="button" onClick={() => setConfirming(workflow.id)}>
                        {t('workflows.delete', { name: workflow.name })}
                      </button>
                    ) : (
                      <>
                        <button type="button" className="danger" onClick={() => remove(workflow)}>
                          {t('workflows.confirmDelete', { name: workflow.name })}
                        </button>
                        <button type="button" onClick={() => setConfirming(null)}>
                          {t('common.cancel')}
                        </button>
                      </>
                    )}
                  </div>
                </section>
              </li>
            )
          })}
        </ul>
      )}
    </>
  )
}
