import { createHash } from 'node:crypto';
import { OAUTH_PROVIDERS, isOAuthService } from '../connectors/oauth-providers.js';
import { authorizationUrl, exchangeCode, type OAuthClient, type OAuthProvider } from '../connectors/oauth.js';
import { requireDb, type Deps } from '../core/deps.js';
import { AppError } from '../core/errors.js';
import { hashToken, newToken } from '../core/tokens.js';

export const STATE_TTL_MINUTES = 10;

export interface Subscription {
  service: string;
  subscribedAt: string;
  // reauthorization_required : le token d'accès a expiré et le service n'a pas délivré de token de rafraîchissement
  status: 'active' | 'reauthorization_required';
}

export interface CallbackQuery {
  code?: string;
  state?: string;
  error?: string;
}

export type CallbackOutcome =
  | { status: 'connected' }
  | { status: 'error'; reason: 'denied' | 'invalid_state' | 'exchange_failed'; detail?: string };

interface ConfiguredService {
  provider: OAuthProvider;
  client: OAuthClient;
}

// Service OAuth2 connu et dont l'application est configurée ; sinon NOT_FOUND.
function configuredService(deps: Deps, service: string): ConfiguredService {
  const client = isOAuthService(service) ? deps.oauthClients[service] : undefined;
  if (!isOAuthService(service) || !client) {
    throw new AppError('NOT_FOUND', `Service ${service} is unknown or not configured`);
  }
  return { provider: OAUTH_PROVIDERS[service], client };
}

// Adresse de retour déclarée chez le service lors de la création de l'application.
export function callbackUrl(deps: Deps, service: string): string {
  return `${deps.serverPublicUrl}/services/${service}/callback`;
}

// Adresse du client web où le navigateur revient après l'autorisation.
export function webReturnUrl(deps: Deps, service: string, outcome: CallbackOutcome): string {
  const url = new URL(`${deps.webPublicUrl}/services`);
  url.searchParams.set('service', service);
  url.searchParams.set('status', outcome.status);
  if (outcome.status === 'error') url.searchParams.set('reason', outcome.reason);
  return url.toString();
}

function codeChallenge(verifier: string): string {
  return createHash('sha256').update(verifier).digest('base64url');
}

// Prépare l'autorisation : enregistre un state à usage unique et renvoie l'adresse du service à ouvrir.
export async function startAuthorization(deps: Deps, userId: string, service: string): Promise<string> {
  const db = requireDb(deps);
  const { provider, client } = configuredService(deps, service);
  const state = newToken();
  const verifier = newToken();

  await db.query('DELETE FROM oauth_states WHERE expires_at <= now()');
  await db.query(
    `INSERT INTO oauth_states (state_hash, user_id, service, code_verifier, expires_at)
     VALUES ($1, $2, $3, $4, now() + make_interval(mins => $5))`,
    [hashToken(state), userId, service, verifier, STATE_TTL_MINUTES],
  );

  return authorizationUrl(provider, client, {
    redirectUri: callbackUrl(deps, service),
    state,
    ...(provider.pkce ? { codeChallenge: codeChallenge(verifier) } : {}),
  });
}

// Traite le retour du service : vérifie le state, échange le code, enregistre l'abonnement et ses tokens.
// Le state est consommé dans tous les cas, y compris quand l'utilisateur a refusé l'accès.
export async function completeAuthorization(
  deps: Deps,
  service: string,
  query: CallbackQuery,
): Promise<CallbackOutcome> {
  const db = requireDb(deps);
  const { provider, client } = configuredService(deps, service);
  if (!query.state) return { status: 'error', reason: 'invalid_state' };

  const { rows } = await db.query<{ user_id: string; code_verifier: string }>(
    `DELETE FROM oauth_states
     WHERE state_hash = $1 AND service = $2 AND expires_at > now()
     RETURNING user_id, code_verifier`,
    [hashToken(query.state), service],
  );
  const pending = rows[0];
  if (!pending) return { status: 'error', reason: 'invalid_state' };
  if (query.error || !query.code) return { status: 'error', reason: 'denied' };

  let tokens;
  try {
    tokens = await exchangeCode(deps.fetch, provider, client, {
      code: query.code,
      redirectUri: callbackUrl(deps, service),
      ...(provider.pkce ? { codeVerifier: pending.code_verifier } : {}),
    });
  } catch (err) {
    return { status: 'error', reason: 'exchange_failed', detail: err instanceof Error ? err.message : String(err) };
  }

  // Un nouvel accord remplace les tokens précédents ; le token de rafraîchissement existant est gardé
  // quand le service n'en délivre pas de nouveau.
  await db.query(
    `WITH subscription AS (
       INSERT INTO subscriptions (user_id, service) VALUES ($1, $2)
       ON CONFLICT (user_id, service) DO UPDATE SET service = EXCLUDED.service
       RETURNING id
     )
     INSERT INTO delegated_credentials (subscription_id, access_token, refresh_token, expires_at, updated_at)
     SELECT id, $3, $4, $5, now() FROM subscription
     ON CONFLICT (subscription_id) DO UPDATE SET
       access_token  = EXCLUDED.access_token,
       refresh_token = coalesce(EXCLUDED.refresh_token, delegated_credentials.refresh_token),
       expires_at    = EXCLUDED.expires_at,
       updated_at    = now()`,
    [pending.user_id, service, tokens.accessToken, tokens.refreshToken ?? null, tokens.expiresAt ?? null],
  );
  return { status: 'connected' };
}

// Abonnements de l'utilisateur, avec l'état de leur accès délégué.
export async function listSubscriptions(deps: Deps, userId: string): Promise<Subscription[]> {
  const db = requireDb(deps);
  const { rows } = await db.query<{ service: string; created_at: Date; reauthorization_required: boolean }>(
    `SELECT s.service, s.created_at,
            (c.expires_at IS NOT NULL AND c.expires_at <= now() AND c.refresh_token IS NULL)
              AS reauthorization_required
     FROM subscriptions s
     LEFT JOIN delegated_credentials c ON c.subscription_id = s.id
     WHERE s.user_id = $1
     ORDER BY s.service`,
    [userId],
  );
  return rows.map((row) => ({
    service: row.service,
    subscribedAt: row.created_at.toISOString(),
    status: row.reauthorization_required ? 'reauthorization_required' : 'active',
  }));
}

// Supprime l'abonnement et les tokens stockés. L'accès reste à révoquer chez le service par l'utilisateur.
export async function unsubscribe(deps: Deps, userId: string, service: string): Promise<void> {
  const db = requireDb(deps);
  const { rowCount } = await db.query('DELETE FROM subscriptions WHERE user_id = $1 AND service = $2', [
    userId,
    service,
  ]);
  if (rowCount === 0) throw new AppError('NOT_FOUND', `No subscription to ${service}`);
}
