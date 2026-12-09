import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { beforeEach, describe, expect, it } from 'vitest'
import { App } from '../App'
import { ABOUT, audit, fakeServer, signIn, type Call } from '../test/server'

const WORKFLOW_ID = '6f1c2b0e-8d6a-4c1e-9f3b-2a7d5e4c1b90'

const SUMMARY = {
  id: WORKFLOW_ID,
  name: 'Issues urgentes',
  enabled: false,
  triggerType: 'github.new_issue',
  updatedAt: '2026-12-09T10:05:00Z',
  lastRun: {
    id: '0b6e1d52-3f4a-4b8e-a1c2-9d8f7e6a5b43',
    workflowId: WORKFLOW_ID,
    status: 'succeeded',
    createdAt: '2026-12-09T10:10:00Z',
    startedAt: '2026-12-09T10:10:01Z',
    finishedAt: '2026-12-09T10:10:03Z',
  },
}

const WORKFLOW = {
  id: WORKFLOW_ID,
  name: 'Issues urgentes',
  enabled: true,
  trigger: { id: 'trigger', type: 'github.new_issue', params: { repository: 'area-team/area' } },
  steps: [{ id: 'step_1', type: 'github.comment_issue', params: { repository: 'area-team/area', issue: '{{trigger.number}}', body: 'Merci' } }],
  condition: {
    node: { id: 'urgent', type: 'core.condition', params: { left: '{{trigger.title}}', operator: 'contains', right: 'urgent' } },
    then: [{ id: 'alert', type: 'telegram.send_message', params: { chat: '42', text: 'Urgent' } }],
    else: [],
  },
  createdAt: '2026-12-09T10:00:00Z',
  updatedAt: '2026-12-09T10:05:00Z',
}

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  )
}

beforeEach(() => signIn())

describe('workflow list (M-C4)', () => {
  it('lists the workflows with their trigger and last run, and enables one', async () => {
    const server = fakeServer({
      'GET /about.json': { status: 200, body: ABOUT },
      'GET /workflows': { status: 200, body: { workflows: [SUMMARY] } },
      'PATCH /workflows/{id}': (call: Call) => ({ status: 200, body: { ...WORKFLOW, enabled: (call.body as { enabled: boolean }).enabled } }),
    })
    const user = userEvent.setup()
    renderAt('/workflows')

    const item = (await screen.findByRole('heading', { level: 2, name: 'Issues urgentes' })).closest('li')!
    expect(await within(item).findByText('Déclencheur : GitHub : Nouvelle issue')).toBeInTheDocument()
    expect(within(item).getByText(/Dernière exécution : réussie/)).toBeInTheDocument()

    await user.click(within(item).getByRole('checkbox', { name: 'Activer « Issues urgentes »' }))

    expect(server.find('PATCH', `/workflows/${WORKFLOW_ID}`)[0].body).toEqual({ enabled: true })
    expect(await screen.findByRole('status')).toHaveTextContent('« Issues urgentes » est activé.')
    expect(within(item).getByRole('checkbox', { name: 'Activer « Issues urgentes »' })).toBeChecked()
  })

  it('points to the services page when a subscription is missing', async () => {
    fakeServer({
      'GET /about.json': { status: 200, body: ABOUT },
      'GET /workflows': { status: 200, body: { workflows: [SUMMARY] } },
      'PATCH /workflows/{id}': { status: 409, body: { error: { code: 'SUBSCRIPTION_REQUIRED', message: 'x' } } },
    })
    const user = userEvent.setup()
    renderAt('/workflows')

    await user.click(await screen.findByRole('checkbox', { name: 'Activer « Issues urgentes »' }))

    expect(await screen.findByRole('link', { name: 'Connecter les services nécessaires' })).toBeInTheDocument()
    expect(screen.getByRole('checkbox', { name: 'Activer « Issues urgentes »' })).not.toBeChecked()
  })

  it('deletes a workflow only after confirmation', async () => {
    const server = fakeServer({
      'GET /about.json': { status: 200, body: ABOUT },
      'GET /workflows': { status: 200, body: { workflows: [SUMMARY] } },
      'DELETE /workflows/{id}': { status: 204 },
    })
    const user = userEvent.setup()
    renderAt('/workflows')

    await user.click(await screen.findByRole('button', { name: 'Supprimer « Issues urgentes »' }))
    expect(server.find('DELETE', `/workflows/${WORKFLOW_ID}`)).toHaveLength(0)
    await user.click(screen.getByRole('button', { name: 'Confirmer la suppression de « Issues urgentes »' }))

    expect(await screen.findByText("Vous n'avez encore aucun workflow.")).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('« Issues urgentes » est supprimé, avec son historique.')
    expect(server.find('DELETE', `/workflows/${WORKFLOW_ID}`)).toHaveLength(1)
    expect(screen.queryByRole('heading', { level: 2, name: 'Issues urgentes' })).not.toBeInTheDocument()
  })
})

describe('builder v1 (M-C4)', () => {
  it('composes a trigger and two reactions from about.json and saves them', async () => {
    const server = fakeServer({
      'GET /about.json': { status: 200, body: ABOUT },
      'POST /workflows': (call: Call) => ({ status: 201, body: { ...WORKFLOW, ...(call.body as object), condition: null } }),
      'GET /workflows': { status: 200, body: { workflows: [] } },
    })
    const user = userEvent.setup()
    renderAt('/workflows/new')

    await user.type(await screen.findByLabelText('Nom du workflow'), 'Accusé de réception')
    await user.selectOptions(screen.getByLabelText('Action qui déclenche le workflow'), 'github.new_issue')
    await user.type(screen.getByLabelText('Dépôt (propriétaire/nom)'), 'area-team/area')

    await user.click(screen.getByRole('button', { name: 'Ajouter une REAction' }))
    expect(screen.getByLabelText('REAction à exécuter')).toHaveFocus()
    await user.selectOptions(screen.getByLabelText('REAction à exécuter'), 'telegram.send_message')
    await user.type(screen.getByLabelText('Identifiant de la conversation'), '42')
    await user.type(screen.getByLabelText('Message'), 'Nouvelle issue')

    await user.click(screen.getByRole('button', { name: 'Ajouter une REAction' }))
    const second = screen.getByRole('group', { name: 'REAction 2' })
    await user.selectOptions(within(second).getByLabelText('REAction à exécuter'), 'github.comment_issue')
    await user.type(within(second).getByLabelText('Dépôt (propriétaire/nom)'), 'area-team/area')
    await user.type(within(second).getByLabelText("Numéro de l'issue"), '7')
    await user.type(within(second).getByLabelText('Commentaire'), 'Merci')

    await user.click(screen.getByRole('button', { name: 'Enregistrer' }))

    expect(server.find('POST', '/workflows')[0].body).toEqual({
      name: 'Accusé de réception',
      enabled: false,
      trigger: { id: 'trigger', type: 'github.new_issue', params: { repository: 'area-team/area' } },
      steps: [
        { id: 'step_1', type: 'telegram.send_message', params: { chat: '42', text: 'Nouvelle issue' } },
        { id: 'step_2', type: 'github.comment_issue', params: { repository: 'area-team/area', issue: '7', body: 'Merci' } },
      ],
      condition: null,
    })
    expect(await screen.findByRole('heading', { level: 1, name: 'Mes workflows' })).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('« Accusé de réception » est enregistré.')
  })

  it('lists what is missing before sending anything', async () => {
    const server = fakeServer({ 'GET /about.json': { status: 200, body: ABOUT } })
    const user = userEvent.setup()
    renderAt('/workflows/new')

    await user.click(await screen.findByRole('button', { name: 'Enregistrer' }))

    const summary = screen.getByRole('heading', { name: 'Le formulaire contient des erreurs' }).parentElement!
    expect(summary).toHaveFocus()
    for (const text of ['Ajoutez au moins une REAction.', 'Donnez un nom au workflow.', "Choisissez l'Action qui déclenche le workflow."]) {
      expect(within(summary).getByText(text)).toBeInTheDocument()
    }
    expect(server.find('POST', '/workflows')).toHaveLength(0)
  })

  it('shows a server refusal on the node concerned', async () => {
    fakeServer({
      'GET /about.json': { status: 200, body: ABOUT },
      'POST /workflows': {
        status: 400,
        body: { error: { code: 'INVALID_WORKFLOW', message: 'x', details: [{ path: 'steps[0].params.chat', message: 'unknown chat' }] } },
      },
    })
    const user = userEvent.setup()
    renderAt('/workflows/new')

    await user.type(await screen.findByLabelText('Nom du workflow'), 'Test')
    await user.selectOptions(screen.getByLabelText('Action qui déclenche le workflow'), 'github.new_issue')
    await user.type(screen.getByLabelText('Dépôt (propriétaire/nom)'), 'a/b')
    await user.click(screen.getByRole('button', { name: 'Ajouter une REAction' }))
    await user.selectOptions(screen.getByLabelText('REAction à exécuter'), 'telegram.send_message')
    await user.type(screen.getByLabelText('Identifiant de la conversation'), '42')
    await user.type(screen.getByLabelText('Message'), 'Bonjour')
    await user.click(screen.getByRole('button', { name: 'Enregistrer' }))

    const chat = await screen.findByLabelText('Identifiant de la conversation')
    expect(chat).toHaveAttribute('aria-invalid', 'true')
    expect(chat).toHaveAccessibleDescription(/Refusé par le serveur : unknown chat/)
  })

  it('reorders reactions with buttons and keeps focus on the moved one', async () => {
    fakeServer({ 'GET /about.json': { status: 200, body: ABOUT } })
    const user = userEvent.setup()
    renderAt('/workflows/new')

    await user.click(await screen.findByRole('button', { name: 'Ajouter une REAction' }))
    await user.selectOptions(screen.getByLabelText('REAction à exécuter'), 'telegram.send_message')
    await user.click(screen.getByRole('button', { name: 'Ajouter une REAction' }))
    await user.selectOptions(within(screen.getByRole('group', { name: 'REAction 2' })).getByLabelText('REAction à exécuter'), 'github.comment_issue')

    await user.click(screen.getByRole('button', { name: 'Descendre la REAction 1' }))

    expect(within(screen.getByRole('group', { name: 'REAction 1' })).getByLabelText('REAction à exécuter')).toHaveValue('github.comment_issue')
    expect(screen.getByRole('button', { name: 'Monter la REAction 2' })).toHaveFocus()
    expect(screen.getByRole('status')).toHaveTextContent('REAction déplacée de la position 1 à la position 2.')
  })

  it('edits an existing workflow, its condition included', async () => {
    const server = fakeServer({
      'GET /about.json': { status: 200, body: ABOUT },
      [`GET /workflows/${WORKFLOW_ID}`]: { status: 200, body: WORKFLOW },
      [`PUT /workflows/${WORKFLOW_ID}`]: (call: Call) => ({ status: 200, body: { ...WORKFLOW, ...(call.body as object) } }),
      'GET /workflows': { status: 200, body: { workflows: [] } },
    })
    const user = userEvent.setup()
    renderAt(`/workflows/${WORKFLOW_ID}`)

    const name = await screen.findByLabelText('Nom du workflow')
    expect(name).toHaveValue('Issues urgentes')
    expect(screen.getByLabelText('Comparé à (facultatif)')).toHaveValue('urgent')
    const thenBranch = screen.getByRole('region', { name: 'Si la condition est vraie' })
    expect(within(thenBranch).getByRole('group', { name: 'REAction 1 si vrai' })).toBeInTheDocument()

    await user.clear(screen.getByLabelText('Comparé à (facultatif)'))
    await user.type(screen.getByLabelText('Comparé à (facultatif)'), 'critique')
    await user.click(screen.getByRole('button', { name: 'Enregistrer' }))

    const body = server.find('PUT', `/workflows/${WORKFLOW_ID}`)[0].body as typeof WORKFLOW
    expect(body.condition.node.params).toEqual({ left: '{{trigger.title}}', operator: 'contains', right: 'critique' })
    expect(body.condition.then).toEqual(WORKFLOW.condition.then)
    expect(body.steps).toEqual(WORKFLOW.steps)
  })

  it.each(['/workflows', '/workflows/new'])('reports no WCAG A/AA violation on %s', async (path) => {
    fakeServer({
      'GET /about.json': { status: 200, body: ABOUT },
      'GET /workflows': { status: 200, body: { workflows: [SUMMARY] } },
    })
    const user = userEvent.setup()
    const { container } = renderAt(path)
    await screen.findByRole('heading', { level: 1 })
    if (path === '/workflows/new') {
      await user.selectOptions(await screen.findByLabelText('Action qui déclenche le workflow'), 'github.new_issue')
      await user.click(screen.getByRole('button', { name: 'Ajouter une REAction' }))
      await user.click(screen.getByRole('button', { name: 'Enregistrer' }))
    } else {
      await screen.findByRole('heading', { level: 2, name: 'Issues urgentes' })
    }
    expect(await audit(container)).toEqual([])
  })
})

describe('workflow list when the server fails', () => {
  it('shows the error with a retry button instead of loading forever', async () => {
    let fail = true
    fakeServer({
      'GET /about.json': { status: 200, body: ABOUT },
      'GET /workflows': () =>
        fail ? { status: 500, body: { error: { code: 'INTERNAL_ERROR', message: 'x' } } } : { status: 200, body: { workflows: [SUMMARY] } },
    })
    const user = userEvent.setup()
    renderAt('/workflows')

    expect(await screen.findByText('Une erreur est survenue sur le serveur. Réessayez plus tard.')).toBeInTheDocument()
    expect(screen.queryByText('Chargement…')).not.toBeInTheDocument()

    fail = false
    await user.click(screen.getByRole('button', { name: 'Réessayer' }))
    expect(await screen.findByRole('heading', { level: 2, name: 'Issues urgentes' })).toBeInTheDocument()
  })
})
