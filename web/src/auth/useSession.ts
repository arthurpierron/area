import { useSyncExternalStore } from 'react'
import { currentSession, onSessionChange, type Session } from './session'

function subscribe(onChange: () => void): () => void {
  const stop = onSessionChange(onChange)
  // A login or logout in another tab changes localStorage: follow it here too.
  window.addEventListener('storage', onChange)
  return () => {
    stop()
    window.removeEventListener('storage', onChange)
  }
}

// Snapshots must be stable between renders: compare on the token, not on the parsed object.
let lastToken: string | null = null
let lastSession: Session | null = null

function snapshot(): Session | null {
  const session = currentSession()
  if ((session?.token ?? null) !== lastToken) {
    lastToken = session?.token ?? null
    lastSession = session
  }
  return lastSession
}

export function useSession(): Session | null {
  return useSyncExternalStore(subscribe, snapshot)
}
