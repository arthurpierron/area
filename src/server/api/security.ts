import type { FastifyRequest } from 'fastify';
import type { Account } from '../auth/accounts.js';
import { authenticate } from '../auth/sessions.js';
import type { Deps } from '../core/deps.js';
import { AppError } from '../core/errors.js';

export interface RequestAuth {
  user: Account;
  token: string;
}

declare module 'fastify' {
  interface FastifyRequest {
    auth?: RequestAuth;
  }
}

const BEARER = /^Bearer ([A-Za-z0-9_-]{1,256})$/;

// Gestionnaires des schémas de sécurité du contrat, indexés par leur nom dans components.securitySchemes.
export function createSecurityHandlers(deps: Deps) {
  return {
    async bearerAuth(request: FastifyRequest) {
      const match = BEARER.exec(request.headers.authorization ?? '');
      if (!match) throw new AppError('UNAUTHORIZED', 'Missing or malformed bearer token');
      const user = await authenticate(deps, match[1]);
      if (!user) throw new AppError('UNAUTHORIZED', 'Session is invalid or expired');
      request.auth = { user, token: match[1] };
    },
  };
}

// Session de la requête, posée par bearerAuth sur toute opération qui le déclare.
export function requireAuth(request: FastifyRequest): RequestAuth {
  if (!request.auth) throw new AppError('UNAUTHORIZED', 'Authentication required');
  return request.auth;
}
