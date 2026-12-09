import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useParams } from 'react-router'
import { api, toApiError } from '../api/client'
import type { components } from '../api/schema'
import { PageHeading } from '../components/PageHeading'
import { duration, useDateFormat } from '../runs/format'

type RunSummary = components['schemas']['RunSummary']

const PAGE_SIZE = 20

// History of one workflow (M-C7): most recent first, 20 at a time.
export function RunsPage() {
  const { t } = useTranslation()
  const { workflowId = '' } = useParams()
  const formatDate = useDateFormat()
  const [name, setName] = useState<string | null>(null)
  const [runs, setRuns] = useState<RunSummary[] | null>(null)
  const [before, setBefore] = useState<string | undefined>(undefined)
  const [hasMore, setHasMore] = useState(false)
  const [errorCode, setErrorCode] = useState<string | null>(null)

  useEffect(() => {
    let live = true
    api
      .GET('/workflows/{workflowId}', { params: { path: { workflowId } } })
      .then(({ data }) => live && data && setName(data.name))
      .catch(() => undefined)
    return () => {
      live = false
    }
  }, [workflowId])

  useEffect(() => {
    let live = true
    api
      .GET('/workflows/{workflowId}/runs', {
        params: { path: { workflowId }, query: { limit: PAGE_SIZE, ...(before ? { before } : {}) } },
      })
      .then(({ data, error }) => {
        if (!live) return
        if (!data) {
          setErrorCode(toApiError(error).code)
          return
        }
        setRuns((current) => (before && current ? [...current, ...data.runs] : data.runs))
        setHasMore(data.runs.length === PAGE_SIZE)
      })
      .catch((e: unknown) => live && setErrorCode(toApiError(e).code))
    return () => {
      live = false
    }
  }, [workflowId, before])

  return (
    <>
      <PageHeading>{name ? t('runs.titleOf', { name }) : t('runs.title')}</PageHeading>
      <p>
        <Link to="/workflows">{t('runs.backToWorkflows')}</Link>
      </p>
      {errorCode && <p className="field-error">{t(`errors.${errorCode}`, { defaultValue: t('errors.UNKNOWN_ERROR') })}</p>}
      {!runs && !errorCode && <p>{t('common.loading')}</p>}
      {runs?.length === 0 && <p>{t('runs.empty')}</p>}
      {runs && runs.length > 0 && (
        <div className="scroll">
          <table>
            <caption>{t('runs.caption')}</caption>
            <thead>
              <tr>
                <th scope="col">{t('runs.columns.created')}</th>
                <th scope="col">{t('runs.columns.status')}</th>
                <th scope="col">{t('runs.columns.duration')}</th>
                <th scope="col">{t('runs.columns.detail')}</th>
              </tr>
            </thead>
            <tbody>
              {runs.map((run) => {
                const seconds = duration(run.startedAt, run.finishedAt)
                return (
                  <tr key={run.id}>
                    <td>{formatDate(run.createdAt)}</td>
                    <td>
                      <span className={`badge badge-${run.status}`}>{t(`runs.status.${run.status}`, { defaultValue: run.status })}</span>
                    </td>
                    <td className="num">{seconds === null ? '—' : t('runs.seconds', { count: seconds })}</td>
                    <td>
                      <Link to={`/runs/${run.id}`}>{t('runs.open', { date: formatDate(run.createdAt) })}</Link>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
      {hasMore && runs && (
        <button type="button" onClick={() => setBefore(runs[runs.length - 1].createdAt)}>
          {t('runs.more')}
        </button>
      )}
    </>
  )
}
