import type { FastifyInstance, FastifyRequest } from 'fastify';
import openapiGlue from 'fastify-openapi-glue';
import swagger from '@fastify/swagger';
import swaggerUi from '@fastify/swagger-ui';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import type { Deps } from '../core/deps.js';
import { AppError } from '../core/errors.js';
import { registerErrorHandlers } from './errors.js';
import { createAuthHandlers } from './auth.js';
import { createDiscoveryHandlers } from './discovery.js';
import { createSecurityHandlers } from './security.js';
import { createSubscriptionHandlers } from './subscriptions.js';
import { systemHandlers } from './system.js';
import { registerValidators } from './validation.js';

export const SPEC_PATH = fileURLToPath(new URL('./openapi.yaml', import.meta.url));

// Handlers de toutes les opérations du contrat, indexés par operationId.
function createServiceHandlers(deps: Deps) {
  return {
    ...systemHandlers,
    ...createDiscoveryHandlers(deps),
    ...createAuthHandlers(deps),
    ...createSubscriptionHandlers(deps),
  };
}

// Fastify ne valide pas un corps absent : toute route dont le contrat décrit un corps l'exige.
function requireDeclaredBody(app: FastifyInstance): void {
  app.addHook('onRoute', (route) => {
    if (!route.schema?.body) return;
    const requireBody = async (request: FastifyRequest) => {
      if (request.body === undefined || request.body === null) {
        throw new AppError('VALIDATION_ERROR', 'Request does not match the contract', [
          { path: 'body', message: 'must be present' },
        ]);
      }
    };
    const existing = route.preValidation ?? [];
    route.preValidation = [...(Array.isArray(existing) ? existing : [existing]), requireBody];
  });
}

// Enregistre l'API HTTP : erreurs communes, documentation servie, routes générées depuis le contrat.
export async function registerApi(app: FastifyInstance, deps: Deps): Promise<void> {
  registerErrorHandlers(app);
  registerValidators(app);
  requireDeclaredBody(app);

  await app.register(swagger, {
    mode: 'static',
    specification: { path: SPEC_PATH, baseDir: path.dirname(SPEC_PATH) },
  });
  await app.register(swaggerUi, { routePrefix: '/docs' });

  await app.register(openapiGlue, {
    specification: SPEC_PATH,
    serviceHandlers: createServiceHandlers(deps),
    securityHandlers: createSecurityHandlers(deps),
  });
}
