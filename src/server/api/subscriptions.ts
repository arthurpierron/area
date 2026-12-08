import type { FastifyReply, FastifyRequest } from 'fastify';
import type { Deps } from '../core/deps.js';
import {
  completeAuthorization,
  listSubscriptions,
  startAuthorization,
  unsubscribe,
  webReturnUrl,
  type CallbackQuery,
} from '../subscriptions/subscriptions.js';
import { requireAuth } from './security.js';

type ServiceParams = { Params: { service: string } };

export function createSubscriptionHandlers(deps: Deps) {
  return {
    async startServiceAuthorization(request: FastifyRequest<ServiceParams>) {
      const { user } = requireAuth(request);
      return { authorizationUrl: await startAuthorization(deps, user.id, request.params.service) };
    },

    async completeServiceAuthorization(
      request: FastifyRequest<ServiceParams & { Querystring: CallbackQuery }>,
      reply: FastifyReply,
    ) {
      const { service } = request.params;
      const outcome = await completeAuthorization(deps, service, request.query);
      if (outcome.status === 'error') {
        request.log.warn({ service, reason: outcome.reason, detail: outcome.detail }, 'service authorization failed');
      }
      return reply.redirect(webReturnUrl(deps, service, outcome), 302);
    },

    async listSubscriptions(request: FastifyRequest) {
      return { subscriptions: await listSubscriptions(deps, requireAuth(request).user.id) };
    },

    async unsubscribe(request: FastifyRequest<ServiceParams>, reply: FastifyReply) {
      await unsubscribe(deps, requireAuth(request).user.id, request.params.service);
      return reply.status(204).send();
    },
  };
}
