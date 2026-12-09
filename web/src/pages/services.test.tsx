import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { App } from '../App'
import { openExternal } from '../navigation'
import { ABOUT, audit, fakeServer, signIn } from '../test/server'

vi.mock('../navigation', () => ({ openExternal: vi.fn() }))

function renderAt(path = '/services') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  )
}

const card = (name: string) => screen.getByRole('heading', { level: 2, name }).closest('li') as HTMLElement

beforeEach(() => {
  signIn()
  vi.mocked(openExternal).mockClear()
})

describe('services catalogue (M-C3)', () => {
  it('builds the catalogue from about.json, with each subscription state', async () => {
    fakeServer({
      'GET /about.json': { status: 200, body: ABOUT },
      'GET /subscriptions': {
        status: 200,
        body: { subscriptions: [{ service: 'github', subscribedAt: '2026-12-09T10:00:00Z', status: 'active' }] },
      },
    })
    renderAt()

    await screen.findByRole('heading', { level: 2, name: 'GitHub' })
    expect(await within(card('GitHub')).findByText('Connecté.')).toBeInTheDocument()
    expect(within(card('GitHub')).getByText('Actions : 1 · REActions : 1')).toBeInTheDocument()
    expect(within(card('Telegram')).getByText(/le serveur agit avec son propre bot/)).toBeInTheDocument()
  })

  it('shows a service it has never heard of, without any client change', async () => {
    const extended = {
      ...ABOUT,
      services: [
        ...ABOUT.services,
        { id: 'notion', name: { en: 'Notion', fr: 'Notion' }, description: { en: 'Docs', fr: 'Documents' }, auth: 'oauth2' as const, actions: [], reactions: [] },
      ],
    }
    fakeServer({
      'GET /about.json': { status: 200, body: extended },
      'GET /subscriptions': { status: 200, body: { subscriptions: [] } },
    })
    renderAt()

    expect(await screen.findByRole('button', { name: 'Connecter Notion' })).toBeInTheDocument()
  })

  it('starts the OAuth2 authorization and sends the browser to the service', async () => {
    const server = fakeServer({
      'GET /about.json': { status: 200, body: ABOUT },
      'GET /subscriptions': { status: 200, body: { subscriptions: [] } },
      'POST /services/github/authorize': { status: 200, body: { authorizationUrl: 'https://github.com/login/oauth/authorize?x=1' } },
    })
    const user = userEvent.setup()
    renderAt()

    await user.click(await screen.findByRole('button', { name: 'Connecter GitHub' }))

    expect(server.find('POST', '/services/github/authorize')[0].headers.get('Authorization')).toBe('Bearer test-token')
    expect(openExternal).toHaveBeenCalledWith('https://github.com/login/oauth/authorize?x=1')
  })

  it('explains a service that is not configured on the server', async () => {
    fakeServer({
      'GET /about.json': { status: 200, body: ABOUT },
      'GET /subscriptions': { status: 200, body: { subscriptions: [] } },
      'POST /services/github/authorize': { status: 404, body: { error: { code: 'NOT_FOUND', message: 'x' } } },
    })
    const user = userEvent.setup()
    renderAt()

    await user.click(await screen.findByRole('button', { name: 'Connecter GitHub' }))

    expect(await screen.findByText(/GitHub n'est pas configuré sur ce serveur/)).toBeInTheDocument()
  })

  it.each([
    ['status=connected', 'GitHub est connecté.'],
    ['status=error&reason=denied', "Vous avez refusé l'accès à GitHub. Rien n'a été connecté."],
  ])('announces the result of the authorization (%s)', async (query, message) => {
    fakeServer({
      'GET /about.json': { status: 200, body: ABOUT },
      'GET /subscriptions': { status: 200, body: { subscriptions: [] } },
    })
    renderAt(`/services?service=github&${query}`)

    expect(await screen.findByRole('status')).toHaveTextContent(message)
  })

  it('asks for confirmation before disconnecting, then reloads the subscriptions', async () => {
    let subscribed = true
    const server = fakeServer({
      'GET /about.json': { status: 200, body: ABOUT },
      'GET /subscriptions': () => ({
        status: 200,
        body: { subscriptions: subscribed ? [{ service: 'github', subscribedAt: '2026-12-09T10:00:00Z', status: 'active' }] : [] },
      }),
      'DELETE /subscriptions/github': () => {
        subscribed = false
        return { status: 204 }
      },
    })
    const user = userEvent.setup()
    renderAt()

    await user.click(await screen.findByRole('button', { name: 'Déconnecter GitHub' }))
    expect(server.find('DELETE', '/subscriptions/github')).toHaveLength(0)
    await user.click(screen.getByRole('button', { name: 'Confirmer la déconnexion de GitHub' }))

    expect(await screen.findByRole('button', { name: 'Connecter GitHub' })).toBeInTheDocument()
    expect(server.find('DELETE', '/subscriptions/github')).toHaveLength(1)
  })

  it('reports no WCAG A/AA violation', async () => {
    fakeServer({
      'GET /about.json': { status: 200, body: ABOUT },
      'GET /subscriptions': { status: 200, body: { subscriptions: [] } },
    })
    const { container } = renderAt()
    await screen.findByRole('heading', { level: 2, name: 'GitHub' })
    expect(await audit(container)).toEqual([])
  })
})
