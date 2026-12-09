import createClient from 'openapi-fetch'
import { clearSession, getToken } from '../auth/session'
import type { components, paths } from './schema'

// The web client calls the API through its own origin, under /api:
// Vite (dev) and nginx (Docker) forward /api to the server, so no CORS setup is needed.
// VITE_API_URL overrides it, for instance to target a remote instance.
export const API_BASE_URL: string = import.meta.env.VITE_API_URL ?? '/api'

export const api = createClient<paths>({
  // Resolved against the page origin, so a relative base also works where Request needs an absolute URL.
  baseUrl: new URL(API_BASE_URL, window.location.origin).href.replace(/\/$/, ''),
  // Looked up at call time rather than captured once, so tests can stub fetch.
  fetch: (request) => globalThis.fetch(request),
})

// Every call carries the session token when there is one. A 401 on an authenticated call means
// the session expired or was closed elsewhere: it is forgotten, and the app sends the user to /login.
api.use({
  onRequest({ request }) {
    const token = getToken()
    if (token && !request.headers.has('Authorization')) {
      request.headers.set('Authorization', `Bearer ${token}`)
    }
    return request
  },
  onResponse({ request, response }) {
    if (response.status === 401 && request.headers.has('Authorization')) clearSession()
    return response
  },
})

export type ErrorBody = components['schemas']['Error']
export type ErrorDetail = NonNullable<ErrorBody['error']['details']>[number]

// Codes the client can produce itself, on top of those of the contract.
export const NETWORK_ERROR = 'NETWORK_ERROR'
export const UNKNOWN_ERROR = 'UNKNOWN_ERROR'

export interface ApiError {
  code: string
  details: ErrorDetail[]
}

// Turns any failed call into a stable code, used as a translation key.
export function toApiError(error: unknown): ApiError {
  if (
    typeof error === 'object' &&
    error !== null &&
    'error' in error &&
    typeof (error as ErrorBody).error?.code === 'string'
  ) {
    const body = (error as ErrorBody).error
    return { code: body.code, details: body.details ?? [] }
  }
  if (error instanceof TypeError) {
    return { code: NETWORK_ERROR, details: [] }
  }
  return { code: UNKNOWN_ERROR, details: [] }
}

// Server validation paths look like "body/email": keep the field name.
export function fieldOf(detail: ErrorDetail): string | undefined {
  const match = /^body\/([^/]+)/.exec(detail.path)
  return match?.[1]
}
