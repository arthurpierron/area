import type { components } from '../api/schema'

export type Session = components['schemas']['Session']
export type User = components['schemas']['User']

// The session lasts 7 days on the server: it is kept in localStorage so it survives a reload,
// as M-C2 asks. The token is opaque and only ever sent in the Authorization header.
// Exposure to XSS is limited by the client rules: no dangerouslySetInnerHTML, no third-party script.
const STORAGE_KEY = 'area.session'

type Listener = (session: Session | null) => void
const listeners = new Set<Listener>()

// Fallback, used only when localStorage cannot be written: otherwise localStorage is the
// single source, so a sign-out in another tab is followed here.
let memory: Session | null = null

function read(): Session | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const session = JSON.parse(raw) as Session
    // Only the shape is checked here. Whether the session is still valid is the server's call:
    // an expired or revoked token gets a 401, which forgets it (src/api/client.ts). Judging
    // `expiresAt` here would depend on the client's clock, and on mock data dated in the past.
    if (typeof session.token !== 'string') {
      localStorage.removeItem(STORAGE_KEY)
      return null
    }
    return session
  } catch {
    return null
  }
}

export function getToken(): string | null {
  return currentSession()?.token ?? null
}

export function saveSession(session: Session): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(session))
    memory = null
  } catch {
    // Storage unavailable (private mode): the session still lives until the page is closed.
    memory = session
  }
  listeners.forEach((l) => l(session))
}

export function clearSession(): void {
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch {
    // Nothing to clear.
  }
  memory = null
  listeners.forEach((l) => l(null))
}

export function currentSession(): Session | null {
  return read() ?? memory
}

export function onSessionChange(listener: Listener): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}
