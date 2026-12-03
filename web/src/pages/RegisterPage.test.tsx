import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import axe from 'axe-core'
import { MemoryRouter } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { App } from '../App'

const VALID_EMAIL = 'ada@example.com'
const VALID_PASSWORD = 'correct horse battery'

function renderRegister() {
  return render(
    <MemoryRouter initialEntries={['/register']}>
      <App />
    </MemoryRouter>,
  )
}

// Replies to every fetch with the given status and JSON body, as the server would.
function serverReplies(status: number, body: unknown) {
  const fetchMock = vi.fn(
    async (_request: Request) =>
      new Response(JSON.stringify(body), {
        status,
        headers: { 'Content-Type': 'application/json' },
      }),
  )
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

async function fillAndSubmit(email = VALID_EMAIL, password = VALID_PASSWORD) {
  const user = userEvent.setup()
  if (email) await user.type(screen.getByLabelText('Adresse e-mail'), email)
  if (password) await user.type(screen.getByLabelText('Mot de passe'), password)
  await user.click(screen.getByRole('button', { name: 'Créer mon compte' }))
  return user
}

function summary() {
  return screen.getByRole('heading', { name: 'Le formulaire contient des erreurs' })
    .parentElement as HTMLElement
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('sign-up: checks before sending', () => {
  it('lists every error in a focused summary and sends nothing', async () => {
    const fetchMock = serverReplies(201, {})
    renderRegister()

    await fillAndSubmit('', '')

    expect(summary()).toHaveFocus()
    expect(within(summary()).getByRole('link', { name: 'Saisissez votre adresse e-mail.' })).toBeInTheDocument()
    expect(within(summary()).getByRole('link', { name: 'Saisissez un mot de passe.' })).toBeInTheDocument()
    expect(screen.getByLabelText('Adresse e-mail')).toHaveAttribute('aria-invalid', 'true')
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('applies the contract limits and links each error to its field', async () => {
    serverReplies(201, {})
    renderRegister()

    const user = await fillAndSubmit('not-an-email', 'short')

    const passwordInput = screen.getByLabelText('Mot de passe')
    expect(passwordInput).toHaveAccessibleDescription(
      'Au moins 12 caractères. Le mot de passe doit contenir au moins 12 caractères.',
    )
    await user.click(within(summary()).getByRole('link', { name: /au moins 12 caractères/ }))
    expect(passwordInput).toHaveFocus()
  })

  it('translates the errors when the language changes', async () => {
    serverReplies(201, {})
    renderRegister()
    const user = await fillAndSubmit('', '')

    await user.click(screen.getByRole('button', { name: 'English' }))

    expect(screen.getByRole('link', { name: 'Enter your email address.' })).toBeInTheDocument()
  })
})

describe('sign-up: against the contract', () => {
  it('sends the RegisterRequest and confirms the account, focusing the result', async () => {
    const fetchMock = serverReplies(201, { id: '0b6f8c1e-8d1a-4c3e-9a57-0f2a0d6f1b2c', email: VALID_EMAIL })
    renderRegister()

    await fillAndSubmit()

    const request = fetchMock.mock.calls[0][0]
    expect(request.method).toBe('POST')
    expect(new URL(request.url).pathname).toBe('/api/auth/register')
    expect(await request.json()).toEqual({ email: VALID_EMAIL, password: VALID_PASSWORD })
    expect(await screen.findByRole('heading', { level: 1, name: 'Compte créé' })).toHaveFocus()
    expect(screen.getByText(/Le compte ada@example.com est créé/)).toBeInTheDocument()
  })

  it('shows the translated error code when the server does not create accounts yet (501)', async () => {
    serverReplies(501, { error: { code: 'NOT_IMPLEMENTED', message: 'Account creation is not implemented yet' } })
    renderRegister()

    await fillAndSubmit()

    expect(await screen.findByText("Cette fonction n'est pas encore disponible sur le serveur.")).toBeInTheDocument()
    expect(summary()).toHaveFocus()
  })

  it('attaches a server validation error to its field', async () => {
    serverReplies(400, {
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Request does not match the contract',
        details: [{ path: 'body/email', message: 'must match format "email"' }],
      },
    })
    renderRegister()

    await fillAndSubmit()

    expect(await screen.findByRole('link', { name: /Le serveur a refusé cette adresse e-mail/ })).toBeInTheDocument()
    expect(screen.getByLabelText('Adresse e-mail')).toHaveAttribute('aria-invalid', 'true')
  })

  it('says so when the server cannot be reached', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => Promise.reject(new TypeError('Failed to fetch'))))
    renderRegister()

    await fillAndSubmit()

    expect(await screen.findByText(/Le serveur ne répond pas/)).toBeInTheDocument()
  })
})

describe('sign-up: accessibility audit (axe-core)', () => {
  const audit = async (container: HTMLElement) => {
    const results = await axe.run(container, {
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] },
      rules: { 'color-contrast': { enabled: false } },
    })
    return results.violations.map((v) => `${v.id}: ${v.help}`)
  }

  it('reports no violation on the empty form', async () => {
    const { container } = renderRegister()
    expect(await audit(container)).toEqual([])
  })

  it('reports no violation with errors displayed', async () => {
    serverReplies(201, {})
    const { container } = renderRegister()
    await fillAndSubmit('', '')
    expect(await audit(container)).toEqual([])
  })
})
