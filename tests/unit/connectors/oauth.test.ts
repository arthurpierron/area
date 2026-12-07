import { describe, expect, it } from 'vitest';
import { OAUTH_PROVIDERS } from '../../../src/server/connectors/oauth-providers.js';
import { authorizationUrl, exchangeCode, OAuthError, refreshTokens } from '../../../src/server/connectors/oauth.js';
import { fakeTokenEndpoint } from '../../fixtures/oauth.js';

const client = { clientId: 'client-id', clientSecret: 'client-secret' };
const redirectUri = 'http://localhost:8080/services/github/callback';

describe('adresse d\'autorisation', () => {
  it('contient le client, le retour, le state, les scopes et la preuve PKCE', () => {
    const url = new URL(
      authorizationUrl(OAUTH_PROVIDERS.github, client, { redirectUri, state: 'etat', codeChallenge: 'defi' }),
    );
    expect(url.origin + url.pathname).toBe('https://github.com/login/oauth/authorize');
    expect(Object.fromEntries(url.searchParams)).toEqual({
      response_type: 'code',
      client_id: 'client-id',
      redirect_uri: redirectUri,
      state: 'etat',
      scope: 'repo',
      code_challenge: 'defi',
      code_challenge_method: 'S256',
    });
  });

  it('ajoute les paramètres propres au service et omet un scope vide', () => {
    const gmail = new URL(authorizationUrl(OAUTH_PROVIDERS.gmail, client, { redirectUri, state: 's' }));
    expect(gmail.searchParams.get('access_type')).toBe('offline');
    expect(gmail.searchParams.get('scope')).toContain('gmail.send');

    const notion = new URL(authorizationUrl(OAUTH_PROVIDERS.notion, client, { redirectUri, state: 's' }));
    expect(notion.searchParams.get('owner')).toBe('user');
    expect(notion.searchParams.has('scope')).toBe(false);
  });

  it('ne contient jamais le secret du client', () => {
    for (const provider of Object.values(OAUTH_PROVIDERS)) {
      expect(authorizationUrl(provider, client, { redirectUri, state: 's' })).not.toContain('client-secret');
    }
  });
});

describe('échange du code', () => {
  it('envoie le code et le vérificateur PKCE en formulaire, et lit l\'expiration', async () => {
    const endpoint = fakeTokenEndpoint({ body: { access_token: 'acces', refresh_token: 'rafraichissement', expires_in: 3600 } });

    const tokens = await exchangeCode(endpoint.fetch, OAUTH_PROVIDERS.gmail, client, {
      code: 'le-code',
      redirectUri,
      codeVerifier: 'verificateur',
    });

    expect(tokens.accessToken).toBe('acces');
    expect(tokens.refreshToken).toBe('rafraichissement');
    expect(tokens.expiresAt!.getTime()).toBeGreaterThan(Date.now() + 3500_000);
    const sent = Object.fromEntries(new URLSearchParams(endpoint.requests[0].body));
    expect(sent).toMatchObject({
      grant_type: 'authorization_code',
      code: 'le-code',
      code_verifier: 'verificateur',
      client_id: 'client-id',
      client_secret: 'client-secret',
    });
  });

  it('s\'authentifie en HTTP Basic et envoie du JSON pour Notion', async () => {
    const endpoint = fakeTokenEndpoint({ body: { access_token: 'acces' } });

    await exchangeCode(endpoint.fetch, OAUTH_PROVIDERS.notion, client, { code: 'c', redirectUri });

    const request = endpoint.requests[0];
    expect(request.headers.authorization).toBe(`Basic ${Buffer.from('client-id:client-secret').toString('base64')}`);
    expect(JSON.parse(request.body)).toEqual({ grant_type: 'authorization_code', code: 'c', redirect_uri: redirectUri });
  });

  it('rejette une erreur renvoyée avec un statut 200, comme le fait GitHub', async () => {
    const endpoint = fakeTokenEndpoint({ body: { error: 'bad_verification_code' } });
    await expect(
      exchangeCode(endpoint.fetch, OAUTH_PROVIDERS.github, client, { code: 'c', redirectUri }),
    ).rejects.toThrow(new OAuthError('token endpoint refused the request: bad_verification_code'));
  });

  it('rejette une réponse sans token d\'accès ou illisible', async () => {
    await expect(
      exchangeCode(fakeTokenEndpoint({ body: {} }).fetch, OAUTH_PROVIDERS.github, client, { code: 'c', redirectUri }),
    ).rejects.toBeInstanceOf(OAuthError);
    await expect(
      exchangeCode(fakeTokenEndpoint({ status: 502, body: '<html>' }).fetch, OAUTH_PROVIDERS.github, client, {
        code: 'c',
        redirectUri,
      }),
    ).rejects.toBeInstanceOf(OAuthError);
  });
});

describe('rafraîchissement', () => {
  it('envoie le token de rafraîchissement', async () => {
    const endpoint = fakeTokenEndpoint({ body: { access_token: 'nouveau', expires_in: 3600 } });

    const tokens = await refreshTokens(endpoint.fetch, OAUTH_PROVIDERS.gmail, client, 'rafraichissement');

    expect(tokens).toMatchObject({ accessToken: 'nouveau' });
    expect(tokens.refreshToken).toBeUndefined();
    expect(new URLSearchParams(endpoint.requests[0].body).get('refresh_token')).toBe('rafraichissement');
  });
});
