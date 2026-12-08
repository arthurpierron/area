import type { FastifyError, FastifyInstance } from 'fastify';
import { AppError, type ErrorCode, type ErrorDetail } from '../core/errors.js';

export interface ErrorBody {
  error: {
    code: ErrorCode;
    message: string;
    details?: ErrorDetail[];
  };
}

export const HTTP_STATUS: Record<ErrorCode, number> = {
  VALIDATION_ERROR: 400,
  BAD_REQUEST: 400,
  INVALID_TOKEN: 400,
  UNAUTHORIZED: 401,
  EMAIL_NOT_CONFIRMED: 403,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  REAUTHORIZATION_REQUIRED: 409,
  NOT_IMPLEMENTED: 501,
  SERVICE_UNAVAILABLE: 503,
  INTERNAL_ERROR: 500,
};

export function errorBody(code: ErrorCode, message: string, details?: ErrorDetail[]): ErrorBody {
  return { error: details ? { code, message, details } : { code, message } };
}

// Erreur levée par fastify-openapi-glue quand aucun schéma de sécurité n'accepte la requête.
// Elle regroupe les erreurs des gestionnaires de sécurité dans `errors`.
function securityCause(err: unknown): unknown[] | undefined {
  const candidate = err as { name?: string; errors?: unknown };
  return candidate.name === 'Unauthorized' && Array.isArray(candidate.errors) ? candidate.errors : undefined;
}

// Convertit toute erreur levée pendant une requête au format commun du contrat.
export function registerErrorHandlers(app: FastifyInstance): void {
  app.setErrorHandler((caught: FastifyError | AppError, request, reply) => {
    // Une erreur autre qu'un refus d'authentification (base indisponible…) garde son propre code.
    const causes = securityCause(caught);
    const cause = causes?.find((e) => !(e instanceof AppError && e.code === 'UNAUTHORIZED'));
    const err = (causes ? (cause ?? causes[0] ?? caught) : caught) as FastifyError | AppError;

    if (err instanceof AppError) {
      return reply.status(HTTP_STATUS[err.code]).send(errorBody(err.code, err.message, err.details));
    }

    if ('validation' in err && err.validation) {
      const details = err.validation.map((v) => ({
        path: `${err.validationContext ?? 'request'}${v.instancePath || ''}`,
        message: v.message ?? 'invalid value',
      }));
      return reply.status(400).send(errorBody('VALIDATION_ERROR', 'Request does not match the contract', details));
    }

    if (err.statusCode && err.statusCode >= 400 && err.statusCode < 500) {
      return reply.status(err.statusCode).send(errorBody('BAD_REQUEST', err.message));
    }

    request.log.error({ err }, 'unhandled error');
    return reply.status(500).send(errorBody('INTERNAL_ERROR', 'Internal server error'));
  });

  app.setNotFoundHandler((request, reply) => {
    reply.status(404).send(errorBody('NOT_FOUND', `Route ${request.method} ${request.url.split('?')[0]} not found`));
  });
}
