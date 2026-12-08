import { Buffer } from 'node:buffer';

// Comment un service délivre et renouvelle ses tokens OAuth2 (code d'autorisation).
export interface OAuthProvider {
  authorizeUrl: string;
  tokenUrl: string;
  scopes: string[];
  // Paramètres ajoutés à l'adresse d'autorisation, propres au service
  authorizeParams?: Record<string, string>;
  // Identifiants du client dans le corps de la requête, ou en authentification HTTP Basic
  clientAuthentication: 'body' | 'basic';
  // Corps de la requête au point d'échange : formulaire encodé ou JSON
  tokenRequestFormat: 'form' | 'json';
  // Preuve PKCE (RFC 7636) envoyée avec le code d'autorisation
  pkce: boolean;
}

// Identifiants de l'application enregistrée chez le service.
export interface OAuthClient {
  clientId: string;
  clientSecret: string;
}

export interface TokenSet {
  accessToken: string;
  refreshToken?: string;
  expiresAt?: Date;
}

export type FetchFn = typeof fetch;

// Refus ou réponse illisible du service. Le message ne contient ni token ni secret.
export class OAuthError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'OAuthError';
  }
}

const TOKEN_REQUEST_TIMEOUT_MS = 10_000;

// Adresse vers laquelle le navigateur de l'utilisateur est envoyé pour accorder l'accès.
export function authorizationUrl(
  provider: OAuthProvider,
  client: OAuthClient,
  request: { redirectUri: string; state: string; codeChallenge?: string },
): string {
  const url = new URL(provider.authorizeUrl);
  url.searchParams.set('response_type', 'code');
  url.searchParams.set('client_id', client.clientId);
  url.searchParams.set('redirect_uri', request.redirectUri);
  url.searchParams.set('state', request.state);
  if (provider.scopes.length > 0) url.searchParams.set('scope', provider.scopes.join(' '));
  if (request.codeChallenge) {
    url.searchParams.set('code_challenge', request.codeChallenge);
    url.searchParams.set('code_challenge_method', 'S256');
  }
  for (const [key, value] of Object.entries(provider.authorizeParams ?? {})) url.searchParams.set(key, value);
  return url.toString();
}

// Échange le code reçu au retour contre les tokens.
export function exchangeCode(
  fetchFn: FetchFn,
  provider: OAuthProvider,
  client: OAuthClient,
  request: { code: string; redirectUri: string; codeVerifier?: string },
): Promise<TokenSet> {
  return requestTokens(fetchFn, provider, client, {
    grant_type: 'authorization_code',
    code: request.code,
    redirect_uri: request.redirectUri,
    ...(request.codeVerifier ? { code_verifier: request.codeVerifier } : {}),
  });
}

// Obtient un nouveau token d'accès avec le token de rafraîchissement.
export function refreshTokens(
  fetchFn: FetchFn,
  provider: OAuthProvider,
  client: OAuthClient,
  refreshToken: string,
): Promise<TokenSet> {
  return requestTokens(fetchFn, provider, client, { grant_type: 'refresh_token', refresh_token: refreshToken });
}

async function requestTokens(
  fetchFn: FetchFn,
  provider: OAuthProvider,
  client: OAuthClient,
  params: Record<string, string>,
): Promise<TokenSet> {
  const headers: Record<string, string> = { accept: 'application/json' };
  const fields = { ...params };
  if (provider.clientAuthentication === 'basic') {
    const credentials = Buffer.from(`${client.clientId}:${client.clientSecret}`).toString('base64');
    headers.authorization = `Basic ${credentials}`;
  } else {
    fields.client_id = client.clientId;
    fields.client_secret = client.clientSecret;
  }

  let body: string;
  if (provider.tokenRequestFormat === 'json') {
    headers['content-type'] = 'application/json';
    body = JSON.stringify(fields);
  } else {
    headers['content-type'] = 'application/x-www-form-urlencoded';
    body = new URLSearchParams(fields).toString();
  }

  const response = await fetchFn(provider.tokenUrl, {
    method: 'POST',
    headers,
    body,
    signal: AbortSignal.timeout(TOKEN_REQUEST_TIMEOUT_MS),
  });

  let data: Record<string, unknown>;
  try {
    data = (await response.json()) as Record<string, unknown>;
  } catch {
    throw new OAuthError(`token endpoint answered ${response.status} with a non-JSON body`);
  }
  // GitHub signale certains refus avec un statut 200 et un champ `error`.
  if (!response.ok || typeof data.error === 'string') {
    const reason = typeof data.error === 'string' ? data.error : `status ${response.status}`;
    throw new OAuthError(`token endpoint refused the request: ${reason}`);
  }
  if (typeof data.access_token !== 'string' || data.access_token === '') {
    throw new OAuthError('token endpoint answered without an access token');
  }

  return {
    accessToken: data.access_token,
    ...(typeof data.refresh_token === 'string' && data.refresh_token !== ''
      ? { refreshToken: data.refresh_token }
      : {}),
    ...(typeof data.expires_in === 'number' && data.expires_in > 0
      ? { expiresAt: new Date(Date.now() + data.expires_in * 1000) }
      : {}),
  };
}
