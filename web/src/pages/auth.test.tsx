import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { App } from '../App'
import { ABOUT, USER, audit, fakeServer, signIn } from '../test/server'

const SESSION = { token: 'fresh-token', expiresAt: '2030-01-01T00:00:00Z', user: USER }

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  )
}

async function signInWith(user: ReturnType<typeof userEvent.setup>, password = 'correct horse battery') {
  await user.type(screen.getByLabelText('Adresse e-mail'), USER.email)
  await user.type(screen.getByLabelText('Mot de passe'), password)
  await user.click(screen.getByRole('button', { name: 'Se connecter' }))
}

describe('email confirmation (/confirm)', () => {
  it('sends the token once and offers to sign in', async () => {
    const server = fakeServer({ 'POST /auth/confirm': { status: 200, body: USER } })
    renderAt('/confirm?token=abc123')

    expect(await screen.findByText(`L'adresse ${USER.email} est confirmée. Vous pouvez vous connecter.`)).toBeInTheDocument()
    expect(server.find('POST', '/auth/confirm')).toHaveLength(1)
    expect(server.find('POST', '/auth/confirm')[0].body).toEqual({ token: 'abc123' })
    expect(within(screen.getByRole('main')).getByRole('link', { name: 'Se connecter' })).toBeInTheDocument()
  })

  it('explains a used or expired link', async () => {
    fakeServer({ 'POST /auth/confirm': { status: 400, body: { error: { code: 'INVALID_TOKEN', message: 'x' } } } })
    renderAt('/confirm?token=used')

    expect(await screen.findByText(/a déjà servi ou a expiré/)).toBeInTheDocument()
  })

  it('does not call the server without a token', async () => {
    const server = fakeServer({})
    renderAt('/confirm')

    expect(screen.getByText(/Ce lien est incomplet/)).toBeInTheDocument()
    expect(server.calls).toHaveLength(0)
  })
})

describe('sign-in (/login) and session', () => {
  it('opens a session, keeps it, and sends the token on protected calls', async () => {
    const server = fakeServer({
      'POST /auth/login': { status: 200, body: SESSION },
      'GET /workflows': { status: 200, body: { workflows: [] } },
      'GET /about.json': { status: 200, body: ABOUT },
    })
    const user = userEvent.setup()
    renderAt('/login')

    await signInWith(user)

    expect(await screen.findByRole('heading', { level: 1, name: 'Mes workflows' })).toBeInTheDocument()
    expect(JSON.parse(localStorage.getItem('area.session')!).token).toBe('fresh-token')
    expect(server.find('GET', '/workflows')[0].headers.get('Authorization')).toBe('Bearer fresh-token')
    expect(screen.getByRole('button', { name: 'Se déconnecter' })).toBeInTheDocument()
  })

  it('says the credentials are wrong on 401, and that the address is unconfirmed on 403', async () => {
    let status = 401
    fakeServer({
      'POST /auth/login': () => ({
        status,
        body: { error: { code: status === 401 ? 'UNAUTHORIZED' : 'EMAIL_NOT_CONFIRMED', message: 'x' } },
      }),
    })
    const user = userEvent.setup()
    renderAt('/login')

    await signInWith(user, 'wrong password')
    expect(await screen.findByText('Adresse e-mail ou mot de passe incorrect.')).toBeInTheDocument()

    status = 403
    await user.click(screen.getByRole('button', { name: 'Se connecter' }))
    expect(await screen.findByText(/n'est pas encore confirmée/)).toBeInTheDocument()
  })

  it('lists missing fields in a focused summary', async () => {
    fakeServer({})
    const user = userEvent.setup()
    renderAt('/login')

    await user.click(screen.getByRole('button', { name: 'Se connecter' }))

    const summary = screen.getByRole('heading', { name: 'Le formulaire contient des erreurs' }).parentElement!
    expect(summary).toHaveFocus()
    expect(within(summary).getByRole('link', { name: 'Saisissez votre mot de passe.' })).toBeInTheDocument()
  })

  it('sends anonymous visitors to /login, then back to the page they asked for', async () => {
    fakeServer({
      'POST /auth/login': { status: 200, body: SESSION },
      'GET /about.json': { status: 200, body: ABOUT },
      'GET /subscriptions': { status: 200, body: { subscriptions: [] } },
    })
    const user = userEvent.setup()
    renderAt('/services')

    expect(screen.getByRole('heading', { level: 1, name: 'Se connecter' })).toBeInTheDocument()
    await signInWith(user)

    expect(await screen.findByRole('heading', { level: 1, name: 'Services' })).toBeInTheDocument()
  })

  it('signs out on the server and forgets the session', async () => {
    signIn()
    const server = fakeServer({
      'POST /auth/logout': { status: 204 },
      'GET /workflows': { status: 200, body: { workflows: [] } },
      'GET /about.json': { status: 200, body: ABOUT },
    })
    const user = userEvent.setup()
    renderAt('/workflows')

    await user.click(screen.getByRole('button', { name: 'Se déconnecter' }))

    expect(server.find('POST', '/auth/logout')[0].headers.get('Authorization')).toBe('Bearer test-token')
    expect(localStorage.getItem('area.session')).toBeNull()
    expect(await screen.findByRole('link', { name: 'Se connecter' })).toBeInTheDocument()
  })

  it('forgets an expired session when the server answers 401', async () => {
    signIn()
    fakeServer({
      'GET /workflows': { status: 401, body: { error: { code: 'UNAUTHORIZED', message: 'x' } } },
      'GET /about.json': { status: 200, body: ABOUT },
    })
    renderAt('/workflows')

    expect(await screen.findByRole('heading', { level: 1, name: 'Se connecter' })).toBeInTheDocument()
    expect(localStorage.getItem('area.session')).toBeNull()
  })
})

describe('accessibility audit (axe-core)', () => {
  it.each(['/login', '/confirm?token=abc'])('reports no WCAG A/AA violation on %s', async (path) => {
    fakeServer({ 'POST /auth/confirm': { status: 200, body: USER } })
    const { container } = renderAt(path)
    await screen.findByRole('heading', { level: 1 })
    expect(await audit(container)).toEqual([])
  })
})

describe('session validity is the server’s call', () => {
  it('keeps a session whose expiresAt is in the past until the server refuses it', async () => {
    fakeServer({
      'POST /auth/login': { status: 200, body: { ...SESSION, expiresAt: '2019-08-24T14:15:22Z' } },
      'GET /workflows': { status: 200, body: { workflows: [] } },
      'GET /about.json': { status: 200, body: ABOUT },
    })
    const user = userEvent.setup()
    renderAt('/login')

    await signInWith(user)

    expect(await screen.findByRole('heading', { level: 1, name: 'Mes workflows' })).toBeInTheDocument()
  })
})
