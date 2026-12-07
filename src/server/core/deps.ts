import type { Queryable } from '../db/pool.js';
import { AppError } from './errors.js';
import type { Mailer } from './mailer.js';

// Ce que le code métier reçoit du serveur : la base, l'envoi d'e-mails et les adresses publiques.
export interface Deps {
  // Absente quand DATABASE_URL n'est pas définie : toute opération sur les données répond alors 503
  db?: Queryable;
  mailer: Mailer;
  // Adresse du client web, utilisée dans les liens envoyés par e-mail
  webPublicUrl: string;
}

export function requireDb(deps: Deps): Queryable {
  if (!deps.db) throw new AppError('SERVICE_UNAVAILABLE', 'Database is not configured');
  return deps.db;
}
