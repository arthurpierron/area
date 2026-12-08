import type { FastifyReply, FastifyRequest } from 'fastify';
import { confirmEmail, registerAccount, type RegisterInput } from '../auth/accounts.js';
import { login, logout, type LoginInput } from '../auth/sessions.js';
import type { Deps } from '../core/deps.js';
import { requireAuth } from './security.js';

export function createAuthHandlers(deps: Deps) {
  return {
    async register(request: FastifyRequest<{ Body: RegisterInput }>, reply: FastifyReply) {
      const account = await registerAccount(deps, request.body);
      return reply.status(201).send(account);
    },

    async confirmEmail(request: FastifyRequest<{ Body: { token: string } }>) {
      return confirmEmail(deps, request.body.token);
    },

    async login(request: FastifyRequest<{ Body: LoginInput }>) {
      return login(deps, request.body);
    },

    async logout(request: FastifyRequest, reply: FastifyReply) {
      await logout(deps, requireAuth(request).token);
      return reply.status(204).send();
    },

    async getCurrentUser(request: FastifyRequest) {
      return requireAuth(request).user;
    },
  };
}
