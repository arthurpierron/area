import { OAUTH_PROVIDERS, isOAuthService } from '../connectors/oauth-providers.js';
import { OAuthError, refreshTokens } from '../connectors/oauth.js';
import { requireDb, type Deps } from '../core/deps.js';
import { AppError } from '../core/errors.js';

// Marge avant expiration en deçà de laquelle le token d'accès est renouvelé.
export const REFRESH_MARGIN_SECONDS = 60;

interface CredentialRow {
  subscription_id: string;
  access_token: string;
  refresh_token: string | null;
  expires_at: Date | null;
}

// Token d'accès utilisable pour agir au nom de l'utilisateur, renouvelé s'il expire bientôt.
// Utilisé par les hooks et les réactions, sans client ouvert.
export async function getAccessToken(deps: Deps, userId: string, service: string): Promise<string> {
  const db = requireDb(deps);
  const { rows } = await db.query<CredentialRow>(
    `SELECT c.subscription_id, c.access_token, c.refresh_token, c.expires_at
     FROM subscriptions s JOIN delegated_credentials c ON c.subscription_id = s.id
     WHERE s.user_id = $1 AND s.service = $2`,
    [userId, service],
  );
  const credentials = rows[0];
  if (!credentials) throw new AppError('NOT_FOUND', `No delegated access to ${service}`);

  const refreshAfter = Date.now() + REFRESH_MARGIN_SECONDS * 1000;
  if (!credentials.expires_at || credentials.expires_at.getTime() > refreshAfter) return credentials.access_token;

  const client = isOAuthService(service) ? deps.oauthClients[service] : undefined;
  if (!credentials.refresh_token || !client || !isOAuthService(service)) {
    throw new AppError('REAUTHORIZATION_REQUIRED', `Access to ${service} has expired: authorize it again`);
  }

  let tokens;
  try {
    tokens = await refreshTokens(deps.fetch, OAUTH_PROVIDERS[service], client, credentials.refresh_token);
  } catch (err) {
    // Un refus du service signifie que l'accès a été révoqué ou que le token de rafraîchissement a expiré.
    if (err instanceof OAuthError) {
      throw new AppError('REAUTHORIZATION_REQUIRED', `Access to ${service} was refused: authorize it again`);
    }
    throw err;
  }

  await db.query(
    `UPDATE delegated_credentials
     SET access_token = $2, refresh_token = coalesce($3, refresh_token), expires_at = $4, updated_at = now()
     WHERE subscription_id = $1`,
    [credentials.subscription_id, tokens.accessToken, tokens.refreshToken ?? null, tokens.expiresAt ?? null],
  );
  return tokens.accessToken;
}
