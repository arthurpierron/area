import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router'
import { useSession } from './useSession'

// Pages that need an account send anonymous visitors to /login, then bring them back.
export function RequireAuth({ children }: { children: ReactNode }) {
  const session = useSession()
  const location = useLocation()
  if (!session) {
    const from = location.pathname + location.search
    return <Navigate to={`/login?next=${encodeURIComponent(from)}`} replace />
  }
  return children
}
