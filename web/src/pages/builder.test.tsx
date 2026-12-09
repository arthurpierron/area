import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { beforeEach, describe, expect, it } from 'vitest'
import { App } from '../App'
import { ABOUT, audit, fakeServer, signIn, type Call } from '../test/server'

function renderBuilder() {
  return render(
    <MemoryRouter initialEntries={['/workflows/new']}>
      <App />
    </MemoryRouter>,
  )
}

type User = ReturnType<typeof userEvent.setup>

async function chooseTrigger(user: User) {
  await user.selectOptions(await screen.findByLabelText('Action qui déclenche le workflow'), 'github.new_issue')
  await user.type(screen.getByLabelText('Dépôt (propriétaire/nom)'), 'area-team/area')
}

// Adds a reaction to a list and returns its fieldset.
async function addReaction(user: User, button: string, legend: string, type: string) {
  await user.click(screen.getByRole('button', { name: button }))
  const group = screen.getByRole('group', { name: legend })
  await user.selectOptions(within(group).getByLabelText('REAction à exécuter'), type)
  return group
}

beforeEach(() => signIn())

describe('builder v2: key paths (M-C5)', () => {
  it('offers only the keys published by previous nodes and inserts the reference at the cursor', async () => {
    fakeServer({ 'GET /about.json': { status: 200, body: ABOUT } })
    const user = userEvent.setup()
    renderBuilder()
    await chooseTrigger(user)
    const step = await addReaction(user, 'Ajouter une REAction', 'REAction 1', 'telegram.send_message')

    const message = within(step).getByLabelText('Message')
    await user.type(message, 'Issue : ')
    const picker = within(step).getByLabelText('Insérer une donnée dans « Message »')
    expect(within(picker).getAllByRole('option').map((o) => o.textContent)).toEqual([
      'Choisissez…',
      "Déclencheur › Numéro de l'issue ({{trigger.number}})",
      'Déclencheur › Titre ({{trigger.title}})',
    ])

    await user.selectOptions(picker, '{{trigger.title}}')
    expect(message).toHaveValue('Issue : ')
    await user.click(within(step).getByRole('button', { name: 'Insérer dans « Message »' }))

    expect(message).toHaveValue('Issue : {{trigger.title}}')
    expect(message).toHaveFocus()
    expect(screen.getByRole('status')).toHaveTextContent('{{trigger.title}} inséré dans « Message ».')
  })

  it('refuses before sending a reference to a key that is not published before', async () => {
    const server = fakeServer({ 'GET /about.json': { status: 200, body: ABOUT } })
    const user = userEvent.setup()
    renderBuilder()
    await user.type(await screen.findByLabelText('Nom du workflow'), 'Test')
    await chooseTrigger(user)
    const step = await addReaction(user, 'Ajouter une REAction', 'REAction 1', 'telegram.send_message')
    await user.type(within(step).getByLabelText('Identifiant de la conversation'), '42')
    await user.type(within(step).getByLabelText('Message'), '{{{{trigger.author}}')

    await user.click(screen.getByRole('button', { name: 'Enregistrer' }))

    expect(within(step).getByLabelText('Message')).toHaveAccessibleDescription(
      /Donnée inconnue à cet endroit : \{\{trigger.author\}\}/,
    )
    expect(server.find('POST', '/workflows')).toHaveLength(0)
  })
})

describe('builder v3: condition with two branches (M-C6)', () => {
  it('composes the MVP workflow (AREA 2) with the keyboard and sends its condition', async () => {
    const server = fakeServer({
      'GET /about.json': { status: 200, body: ABOUT },
      'POST /workflows': (call: Call) => ({ status: 201, body: { id: '6f1c2b0e-8d6a-4c1e-9f3b-2a7d5e4c1b90', createdAt: '2026-12-13T10:00:00Z', updatedAt: '2026-12-13T10:00:00Z', ...(call.body as object) } }),
      'GET /workflows': { status: 200, body: { workflows: [] } },
    })
    const user = userEvent.setup()
    renderBuilder()
    await user.type(await screen.findByLabelText('Nom du workflow'), 'Issues urgentes')
    await chooseTrigger(user)

    await user.click(screen.getByRole('button', { name: 'Ajouter une condition' }))
    const left = screen.getByLabelText('Valeur')
    expect(left).toHaveFocus()
    const conditionGroup = screen.getByRole('group', { name: 'Condition' })
    await user.selectOptions(within(conditionGroup).getByLabelText('Insérer une donnée dans « Valeur »'), '{{trigger.title}}')
    await user.click(within(conditionGroup).getByRole('button', { name: 'Insérer dans « Valeur »' }))
    await user.selectOptions(screen.getByLabelText('Opérateur'), 'contains')
    await user.type(screen.getByLabelText('Comparé à (facultatif)'), 'urgent')

    const alert = await addReaction(user, 'Ajouter une REAction si vrai', 'REAction 1 si vrai', 'telegram.send_message')
    await user.type(within(alert).getByLabelText('Identifiant de la conversation'), '42')
    await user.type(within(alert).getByLabelText('Message'), 'Urgent')
    const ack = await addReaction(user, 'Ajouter une REAction si vrai', 'REAction 2 si vrai', 'github.comment_issue')
    await user.type(within(ack).getByLabelText('Dépôt (propriétaire/nom)'), 'area-team/area')
    await user.type(within(ack).getByLabelText("Numéro de l'issue"), '1')
    await user.type(within(ack).getByLabelText('Commentaire'), 'Prise en charge')
    // In a branch, the condition's result is offered too, after the trigger.
    expect(within(ack).getAllByRole('option', { name: /Condition › Résultat/ })).not.toHaveLength(0)
    const otherwise = await addReaction(user, 'Ajouter une REAction si faux', 'REAction 1 si faux', 'github.comment_issue')
    await user.type(within(otherwise).getByLabelText('Dépôt (propriétaire/nom)'), 'area-team/area')
    await user.type(within(otherwise).getByLabelText("Numéro de l'issue"), '1')
    await user.type(within(otherwise).getByLabelText('Commentaire'), 'Merci')

    await user.click(screen.getByRole('button', { name: 'Enregistrer' }))

    const body = server.find('POST', '/workflows')[0].body as { steps: unknown[]; condition: { node: unknown; then: { type: string }[]; else: { type: string }[] } }
    expect(body.steps).toEqual([])
    expect(body.condition.node).toEqual({ id: 'condition', type: 'core.condition', params: { left: '{{trigger.title}}', operator: 'contains', right: 'urgent' } })
    expect(body.condition.then.map((n) => n.type)).toEqual(['telegram.send_message', 'github.comment_issue'])
    expect(body.condition.else.map((n) => n.type)).toEqual(['github.comment_issue'])
    expect(await screen.findByRole('heading', { level: 1, name: 'Mes workflows' })).toBeInTheDocument()
  })

  it('refuses a condition whose two branches are empty', async () => {
    fakeServer({ 'GET /about.json': { status: 200, body: ABOUT } })
    const user = userEvent.setup()
    renderBuilder()
    await chooseTrigger(user)
    await user.click(await screen.findByRole('button', { name: 'Ajouter une condition' }))

    await user.click(screen.getByRole('button', { name: 'Enregistrer' }))

    expect(screen.getByRole('link', { name: /Ajoutez au moins une REAction dans l'une des deux branches/ })).toBeInTheDocument()
  })

  it('asks before removing a condition that has reactions', async () => {
    fakeServer({ 'GET /about.json': { status: 200, body: ABOUT } })
    const user = userEvent.setup()
    renderBuilder()
    await user.click(await screen.findByRole('button', { name: 'Ajouter une condition' }))
    await addReaction(user, 'Ajouter une REAction si vrai', 'REAction 1 si vrai', 'telegram.send_message')

    await user.click(screen.getByRole('button', { name: 'Supprimer la condition' }))
    expect(screen.getByRole('group', { name: 'Condition' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Confirmer la suppression de la condition et de ses deux branches' }))

    expect(screen.queryByRole('group', { name: 'Condition' })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Ajouter une condition' })).toHaveFocus()
  })

  it('reports no WCAG A/AA violation with a condition and both branches', async () => {
    fakeServer({ 'GET /about.json': { status: 200, body: ABOUT } })
    const user = userEvent.setup()
    const { container } = renderBuilder()
    await chooseTrigger(user)
    await user.click(screen.getByRole('button', { name: 'Ajouter une condition' }))
    await addReaction(user, 'Ajouter une REAction si vrai', 'REAction 1 si vrai', 'telegram.send_message')
    await addReaction(user, 'Ajouter une REAction si faux', 'REAction 1 si faux', 'github.comment_issue')
    expect(await audit(container)).toEqual([])
  })
})

describe('builder: node ids', () => {
  it('gives distinct ids to reactions added in quick succession', async () => {
    fakeServer({ 'GET /about.json': { status: 200, body: ABOUT } })
    renderBuilder()
    await screen.findByRole('button', { name: 'Ajouter une condition' })
    screen.getByRole('button', { name: 'Ajouter une condition' }).click()
    const addThen = await screen.findByRole('button', { name: 'Ajouter une REAction si vrai' })
    const addElse = screen.getByRole('button', { name: 'Ajouter une REAction si faux' })
    // Two clicks in the same tick, before React renders again.
    addThen.click()
    addElse.click()

    await screen.findByRole('group', { name: 'REAction 1 si faux' })
    const ids = screen.getAllByLabelText('REAction à exécuter').map((select) => select.id)
    expect(new Set(ids).size).toBe(2)
  })
})
