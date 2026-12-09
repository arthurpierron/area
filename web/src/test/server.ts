import axe from 'axe-core'
import { vi } from 'vitest'
import type { About } from '../api/about'

// A fake server for component tests: each "METHOD /path" answers with a status and a JSON body.
// Calls are recorded with their parsed body and headers.
export type Reply = { status: number; body?: unknown }
export type Handler = (call: Call) => Reply | Promise<Reply>
export interface Call {
  method: string
  path: string
  search: URLSearchParams
  body: unknown
  headers: Headers
}

export function fakeServer(routes: Record<string, Reply | Handler>) {
  const calls: Call[] = []
  const fetchMock = vi.fn(async (request: Request) => {
    const url = new URL(request.url)
    const path = url.pathname.replace(/^\/api/, '')
    const text = await request.text()
    const call: Call = {
      method: request.method,
      path,
      search: url.searchParams,
      body: text ? JSON.parse(text) : undefined,
      headers: request.headers,
    }
    calls.push(call)
    const route =
      routes[`${request.method} ${path}`] ??
      Object.entries(routes).find(([key]) => {
        const [method, pattern] = key.split(' ')
        return method === request.method && new RegExp(`^${pattern.replace(/\{[^}]+\}/g, '[^/]+')}$`).test(path)
      })?.[1]
    const reply = route ? (typeof route === 'function' ? await route(call) : route) : { status: 404, body: { error: { code: 'NOT_FOUND', message: 'no route' } } }
    return new Response(reply.body === undefined ? null : JSON.stringify(reply.body), {
      status: reply.status,
      headers: { 'Content-Type': 'application/json' },
    })
  })
  vi.stubGlobal('fetch', fetchMock)
  return { calls, find: (method: string, path: string) => calls.filter((c) => c.method === method && c.path === path) }
}

export const USER = { id: '6f1c2b0e-8d6a-4c1e-9f3b-2a7d5e4c1b90', email: 'ada@example.com' }

export function signIn() {
  localStorage.setItem(
    'area.session',
    JSON.stringify({ token: 'test-token', expiresAt: new Date(Date.now() + 3_600_000).toISOString(), user: USER }),
  )
}

// The catalogue of the contract example: GitHub (OAuth2), Telegram (bot) and the condition.
export const ABOUT: About = {
  version: 1,
  currentTime: 1765213200,
  services: [
    {
      id: 'github',
      name: { en: 'GitHub', fr: 'GitHub' },
      description: { en: 'Code hosting and issue tracking', fr: 'Hébergement de code et suivi des issues' },
      auth: 'oauth2',
      actions: [
        {
          type: 'github.new_issue',
          kind: 'action',
          name: { en: 'New issue', fr: 'Nouvelle issue' },
          description: { en: 'An issue is opened in a repository', fr: 'Une issue est ouverte dans un dépôt' },
          params: [
            { key: 'repository', type: 'string', required: true, keyPaths: false, label: { en: 'Repository (owner/name)', fr: 'Dépôt (propriétaire/nom)' } },
          ],
          publishes: [
            { key: 'number', type: 'integer', label: { en: 'Issue number', fr: "Numéro de l'issue" } },
            { key: 'title', type: 'string', label: { en: 'Title', fr: 'Titre' } },
          ],
        },
      ],
      reactions: [
        {
          type: 'github.comment_issue',
          kind: 'reaction',
          name: { en: 'Comment on an issue', fr: 'Commenter une issue' },
          description: { en: 'Adds a comment to an existing issue', fr: 'Ajoute un commentaire à une issue existante' },
          params: [
            { key: 'repository', type: 'string', required: true, keyPaths: false, label: { en: 'Repository (owner/name)', fr: 'Dépôt (propriétaire/nom)' } },
            { key: 'issue', type: 'string', required: true, keyPaths: true, label: { en: 'Issue number', fr: "Numéro de l'issue" } },
            { key: 'body', type: 'text', required: true, keyPaths: true, label: { en: 'Comment', fr: 'Commentaire' } },
          ],
          publishes: [{ key: 'url', type: 'url', label: { en: 'Comment link', fr: 'Lien du commentaire' } }],
        },
      ],
    },
    {
      id: 'telegram',
      name: { en: 'Telegram', fr: 'Telegram' },
      description: { en: 'Messaging through the AREA bot', fr: 'Messagerie par le bot AREA' },
      auth: 'bot',
      actions: [],
      reactions: [
        {
          type: 'telegram.send_message',
          kind: 'reaction',
          name: { en: 'Send a message', fr: 'Envoyer un message' },
          description: { en: 'The AREA bot sends a message to a chat', fr: 'Le bot AREA envoie un message dans une conversation' },
          params: [
            { key: 'chat', type: 'string', required: true, keyPaths: false, label: { en: 'Chat identifier', fr: 'Identifiant de la conversation' } },
            { key: 'text', type: 'text', required: true, keyPaths: true, label: { en: 'Message', fr: 'Message' } },
          ],
          publishes: [{ key: 'message_id', type: 'string', label: { en: 'Message identifier', fr: 'Identifiant du message' } }],
        },
      ],
    },
  ],
  logic: [
    {
      type: 'core.condition',
      kind: 'condition',
      name: { en: 'Condition', fr: 'Condition' },
      description: { en: 'Continues on one branch or the other', fr: "Poursuit sur une branche ou l'autre" },
      params: [
        { key: 'left', type: 'string', required: true, keyPaths: true, label: { en: 'Value', fr: 'Valeur' } },
        {
          key: 'operator',
          type: 'enum',
          required: true,
          keyPaths: false,
          label: { en: 'Operator', fr: 'Opérateur' },
          options: [
            { value: 'contains', label: { en: 'contains', fr: 'contient' } },
            { value: 'equals', label: { en: 'equals', fr: 'est égal à' } },
          ],
        },
        { key: 'right', type: 'string', required: false, keyPaths: true, label: { en: 'Compared to', fr: 'Comparé à' } },
      ],
      publishes: [{ key: 'result', type: 'boolean', label: { en: 'Result', fr: 'Résultat' } }],
    },
  ],
}

export async function audit(container: HTMLElement): Promise<string[]> {
  const results = await axe.run(container, {
    runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] },
    // jsdom does not compute colours: contrast is checked in a real browser.
    rules: { 'color-contrast': { enabled: false } },
  })
  return results.violations.map((v) => `${v.id}: ${v.help} (${v.nodes.map((n) => n.target.join(' ')).join(', ')})`)
}
