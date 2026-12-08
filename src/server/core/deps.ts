import type { OAuthServiceId } from '../connectors/oauth-providers.js';
import type { FetchFn, OAuthClient } from '../connectors/oauth.js';
import type { Queryable } from '../db/pool.js';
import type { NodeRegistry } from '../engine/registry.js';
import { AppError } from './errors.js';
import type { Mailer } from './mailer.js';

// Ce que le code métier reçoit du serveur : la base, l'envoi d'e-mails, les adresses publiques, les services et les nœuds.
export interface Deps {
  // Absente quand DATABASE_URL n'est pas définie : toute opération sur les données répond alors 503
  db?: Queryable;
  mailer: Mailer;
  // Adresse du client web : liens envoyés par e-mail, retour du navigateur après une autorisation OAuth2
  webPublicUrl: string;
  // Adresse publique du serveur : base des adresses de retour OAuth2
  serverPublicUrl: string;
  oauthClients: Partial<Record<OAuthServiceId, OAuthClient>>;
  // Requêtes HTTP sortantes vers les services
  fetch: FetchFn;
  // Types de nœuds enregistrés au démarrage
  nodes: NodeRegistry;
}

export function requireDb(deps: Deps): Queryable {
  if (!deps.db) throw new AppError('SERVICE_UNAVAILABLE', 'Database is not configured');
  return deps.db;
}
