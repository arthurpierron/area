import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useParams } from 'react-router'
import { nodeIndex, useAbout, useLocalize } from '../api/about'
import { api, toApiError } from '../api/client'
import type { components } from '../api/schema'
import { PageHeading } from '../components/PageHeading'
import { duration, useDateFormat } from '../runs/format'

type Run = components['schemas']['Run']

// Detail of one run (M-C7): each node reached, in running order, with what it published or why it failed.
// Only reached nodes have a step: the branch not taken and the nodes after a failure have none (ADR-0002).
export function RunPage() {
  const { t } = useTranslation()
  const localize = useLocalize()
  const { runId = '' } = useParams()
  const { about } = useAbout()
  const formatDate = useDateFormat()
  const [run, setRun] = useState<Run | null>(null)
  const [errorCode, setErrorCode] = useState<string | null>(null)

  useEffect(() => {
    let live = true
    api
      .GET('/runs/{runId}', { params: { path: { runId } } })
      .then(({ data, error }) => {
        if (!live) return
        if (data) setRun(data)
        else setErrorCode(toApiError(error).code)
      })
      .catch((e: unknown) => live && setErrorCode(toApiError(e).code))
    return () => {
      live = false
    }
  }, [runId])

  const index = about ? nodeIndex(about) : null
  const typeName = (type: string) => {
    const entry = index?.get(type)
    if (!entry) return type
    return (entry.service ? `${localize(entry.service.name)} : ` : '') + localize(entry.node.name)
  }
  const keyLabel = (type: string, key: string) =>
    localize(index?.get(type)?.node.publishes.find((p) => p.key === key)?.label) || key

  if (errorCode) {
    return (
      <>
        <PageHeading>{t('run.title')}</PageHeading>
        <p className="field-error">{t(`errors.${errorCode}`, { defaultValue: t('errors.UNKNOWN_ERROR') })}</p>
        <p>
          <Link to="/workflows">{t('runs.backToWorkflows')}</Link>
        </p>
      </>
    )
  }
  if (!run) {
    return (
      <>
        <PageHeading>{t('run.title')}</PageHeading>
        <p>{t('common.loading')}</p>
      </>
    )
  }

  const seconds = duration(run.startedAt, run.finishedAt)

  return (
    <>
      <PageHeading>{t('run.titleAt', { date: formatDate(run.createdAt) })}</PageHeading>
      <p>
        <Link to={`/workflows/${run.workflowId}/runs`}>{t('run.backToHistory')}</Link>
      </p>
      <dl className="facts">
        <div>
          <dt>{t('runs.columns.status')}</dt>
          <dd>
            <span className={`badge badge-${run.status}`}>{t(`runs.status.${run.status}`, { defaultValue: run.status })}</span>
          </dd>
        </div>
        <div>
          <dt>{t('run.started')}</dt>
          <dd>{formatDate(run.startedAt)}</dd>
        </div>
        <div>
          <dt>{t('run.finished')}</dt>
          <dd>{formatDate(run.finishedAt)}</dd>
        </div>
        <div>
          <dt>{t('runs.columns.duration')}</dt>
          <dd>{seconds === null ? '—' : t('runs.seconds', { count: seconds })}</dd>
        </div>
      </dl>

      <h2>{t('run.steps')}</h2>
      {run.steps.length === 0 && <p>{t('run.noStep')}</p>}
      <ol className="cards">
        {run.steps.map((step) => {
          const headingId = `step-${step.nodeId}`
          const output = step.output ?? {}
          const isCondition = index?.get(step.nodeType)?.node.kind === 'condition'
          return (
            <li key={step.nodeId} className="card">
              <section aria-labelledby={headingId}>
                <h3 id={headingId}>
                  {typeName(step.nodeType)} <span className="muted">({step.nodeId})</span>
                </h3>
                <p>
                  <span className={`badge badge-${step.status}`}>{t(`runs.status.${step.status}`, { defaultValue: step.status })}</span>
                </p>
                {isCondition && typeof output.result === 'boolean' && (
                  <p className="state">{t(output.result ? 'run.branchThen' : 'run.branchElse')}</p>
                )}
                {step.error && (
                  <p className="field-error">
                    {t('run.error')} {step.error}
                  </p>
                )}
                {!isCondition && Object.keys(output).length > 0 && (
                  <dl className="output">
                    {Object.entries(output).map(([key, value]) => (
                      <div key={key}>
                        <dt>{keyLabel(step.nodeType, key)}</dt>
                        <dd>{typeof value === 'string' ? value : JSON.stringify(value)}</dd>
                      </div>
                    ))}
                  </dl>
                )}
              </section>
            </li>
          )
        })}
      </ol>
    </>
  )
}
