import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { beforeEach, describe, expect, it } from 'vitest'
import { App } from '../App'
import { ABOUT, audit, fakeServer, signIn, type Call } from '../test/server'

const WORKFLOW_ID = '6f1c2b0e-8d6a-4c1e-9f3b-2a7d5e4c1b90'
const RUN_ID = '0b6e1d52-3f4a-4b8e-a1c2-9d8f7e6a5b43'

const run = (n: number, status: string) => ({
  id: `0b6e1d52-3f4a-4b8e-a1c2-${String(n).padStart(12, '0')}`,
  workflowId: WORKFLOW_ID,
  status,
  createdAt: new Date(Date.UTC(2026, 11, 12, 10, 59 - n)).toISOString(),
  startedAt: new Date(Date.UTC(2026, 11, 12, 10, 59 - n, 1)).toISOString(),
  finishedAt: new Date(Date.UTC(2026, 11, 12, 10, 59 - n, 3)).toISOString(),
})

// The run of the contract example: the condition is true and the Telegram message fails.
const RUN = {
  id: RUN_ID,
  workflowId: WORKFLOW_ID,
  status: 'failed',
  createdAt: '2026-12-12T10:10:00Z',
  startedAt: '2026-12-12T10:10:01Z',
  finishedAt: '2026-12-12T10:10:03Z',
  steps: [
    { nodeId: 'trigger', nodeType: 'github.new_issue', status: 'succeeded', output: { number: 42, title: 'Serveur urgent' }, error: null, startedAt: '2026-12-12T10:10:01Z', finishedAt: '2026-12-12T10:10:01Z' },
    { nodeId: 'condition', nodeType: 'core.condition', status: 'succeeded', output: { result: true }, error: null, startedAt: '2026-12-12T10:10:01Z', finishedAt: '2026-12-12T10:10:01Z' },
    { nodeId: 'step_1', nodeType: 'telegram.send_message', status: 'failed', output: null, error: 'Telegram answered 403: bot was blocked by the user', startedAt: '2026-12-12T10:10:02Z', finishedAt: '2026-12-12T10:10:03Z' },
  ],
}

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  )
}

beforeEach(() => signIn())

describe('run history (M-C7)', () => {
  it('lists the runs of a workflow, most recent first, and loads older ones on demand', async () => {
    const server = fakeServer({
      'GET /about.json': { status: 200, body: ABOUT },
      [`GET /workflows/${WORKFLOW_ID}`]: { status: 200, body: { id: WORKFLOW_ID, name: 'Issues urgentes' } },
      [`GET /workflows/${WORKFLOW_ID}/runs`]: (call: Call) =>
        call.search.get('before')
          ? { status: 200, body: { runs: [run(20, 'failed')] } }
          : { status: 200, body: { runs: Array.from({ length: 20 }, (_, i) => run(i, 'succeeded')) } },
    })
    const user = userEvent.setup()
    renderAt(`/workflows/${WORKFLOW_ID}/runs`)

    expect(await screen.findByRole('heading', { level: 1, name: 'Historique de « Issues urgentes »' })).toBeInTheDocument()
    const table = await screen.findByRole('table', { name: 'Exécutions, de la plus récente à la plus ancienne' })
    expect(within(table).getAllByRole('row')).toHaveLength(21)
    expect(within(table).getAllByText('réussie')).toHaveLength(20)

    await user.click(screen.getByRole('button', { name: 'Afficher les exécutions plus anciennes' }))

    expect(await within(table).findByText('échouée')).toBeInTheDocument()
    expect(server.find('GET', `/workflows/${WORKFLOW_ID}/runs`)[1].search.get('before')).toBe(run(19, 'succeeded').createdAt)
    expect(screen.queryByRole('button', { name: 'Afficher les exécutions plus anciennes' })).not.toBeInTheDocument()
  })

  it('shows each step of a run, the branch taken and why a step failed', async () => {
    fakeServer({
      'GET /about.json': { status: 200, body: ABOUT },
      [`GET /runs/${RUN_ID}`]: { status: 200, body: RUN },
    })
    renderAt(`/runs/${RUN_ID}`)

    const trigger = (await screen.findByRole('heading', { level: 3, name: /GitHub : Nouvelle issue/ })).closest('section')!
    expect(within(trigger).getByText('Serveur urgent')).toBeInTheDocument()
    expect(within(trigger).getByText('Titre')).toBeInTheDocument()
    expect(screen.getByText('Condition vraie : la branche « si vrai » a été suivie.')).toBeInTheDocument()
    const failed = screen.getByRole('heading', { level: 3, name: /Telegram : Envoyer un message/ }).closest('section')!
    expect(within(failed).getByText('échouée')).toBeInTheDocument()
    expect(within(failed).getByText(/bot was blocked by the user/)).toBeInTheDocument()
  })

  it('links each workflow to its history', async () => {
    fakeServer({
      'GET /about.json': { status: 200, body: ABOUT },
      'GET /workflows': {
        status: 200,
        body: { workflows: [{ id: WORKFLOW_ID, name: 'Issues urgentes', enabled: true, triggerType: 'github.new_issue', updatedAt: '2026-12-12T10:00:00Z', lastRun: null }] },
      },
    })
    renderAt('/workflows')

    expect(await screen.findByRole('link', { name: 'Historique de « Issues urgentes »' })).toHaveAttribute(
      'href',
      `/workflows/${WORKFLOW_ID}/runs`,
    )
  })

  it.each([`/workflows/${WORKFLOW_ID}/runs`, `/runs/${RUN_ID}`])('reports no WCAG A/AA violation on %s', async (path) => {
    fakeServer({
      'GET /about.json': { status: 200, body: ABOUT },
      [`GET /workflows/${WORKFLOW_ID}`]: { status: 200, body: { id: WORKFLOW_ID, name: 'Issues urgentes' } },
      [`GET /workflows/${WORKFLOW_ID}/runs`]: { status: 200, body: { runs: [run(1, 'succeeded'), run(2, 'failed')] } },
      [`GET /runs/${RUN_ID}`]: { status: 200, body: RUN },
    })
    const { container } = renderAt(path)
    await screen.findAllByText(/réussie|échouée/)
    expect(await audit(container)).toEqual([])
  })
})
