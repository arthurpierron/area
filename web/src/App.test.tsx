import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import axe from 'axe-core'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { App } from './App'

function renderApp(path = '/') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  )
}

describe('internationalisation', () => {
  it('switches language without reloading and updates <html lang>', async () => {
    const user = userEvent.setup()
    renderApp()

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Automatisez vos services')
    expect(document.documentElement.lang).toBe('fr')

    await user.click(screen.getByRole('button', { name: 'English' }))

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Automate your services')
    expect(document.documentElement.lang).toBe('en')
    expect(screen.getByRole('button', { name: 'English' })).toHaveAttribute('aria-pressed', 'true')
    expect(localStorage.getItem('area.language')).toBe('en')
  })

  it('has the same keys in both languages', async () => {
    const fr = (await import('./i18n/locales/fr.json')).default
    const en = (await import('./i18n/locales/en.json')).default
    const keys = (o: object, prefix = ''): string[] =>
      Object.entries(o).flatMap(([k, v]) =>
        typeof v === 'object' ? keys(v, `${prefix}${k}.`) : [`${prefix}${k}`],
      )
    expect(keys(fr).sort()).toEqual(keys(en).sort())
  })
})

describe('keyboard use', () => {
  it('reaches the skip link first and follows the call to action with Enter', async () => {
    const user = userEvent.setup()
    renderApp()

    await user.tab()
    expect(screen.getByRole('link', { name: 'Aller au contenu principal' })).toHaveFocus()

    const cta = within(screen.getByRole('main')).getByRole('link', { name: 'Créer un compte' })
    while (document.activeElement !== cta) await user.tab()
    await user.keyboard('{Enter}')

    expect(screen.getByRole('heading', { level: 1, name: 'Créer un compte' })).toHaveFocus()
  })

  it('moves focus to the page heading after navigating', async () => {
    const user = userEvent.setup()
    renderApp()

    await user.click(screen.getByRole('link', { name: 'À propos' }))

    expect(screen.getByRole('heading', { level: 1, name: 'À propos de ce client' })).toHaveFocus()
  })
})

describe('automated accessibility audit (axe-core)', () => {
  it.each(['/', '/about', '/register'])('reports no WCAG A/AA violation on %s', async (path) => {
    const { container } = renderApp(path)
    const results = await axe.run(container, {
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] },
      // jsdom does not compute layout or colours: contrast is checked in a real browser.
      rules: { 'color-contrast': { enabled: false } },
    })
    expect(results.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([])
  })
})
