import { Pool } from 'pg';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import type { FetchFn } from '../../../src/server/connectors/oauth.js';
import { hashPassword } from '../../../src/server/auth/passwords.js';
import type { Deps } from '../../../src/server/core/deps.js';
import { loadMigrations, migrate } from '../../../src/server/db/migrations.js';
import { createDefaultRegistry } from '../../../src/server/nodes/index.js';
import { getAccessToken } from '../../../src/server/subscriptions/credentials.js';
import { validateResponse } from '../../contract_rules.js';
import { createTestDatabase, TEST_DATABASE_URL, type TestDatabase } from '../../db.js';
import { fakeTokenEndpoint } from '../../fixtures/oauth.js';
import { buildTestApp, type TestApp } from '../../helpers.js';

const PASSWORD = 'motdepasse-long-123';
const OAUTH_CLIENTS = {
  github: { clientId: 'github-id', clientSecret: 'github-secret' },
  gmail: { clientId: 'gmail-id', clientSecret: 'gmail-secret' },
};

describe.skipIf(!TEST_DATABASE_URL)('abonnements et accès délégué', () => {
  let db: TestDatabase;
  let pool: Pool;
  let t: TestApp;
  let userId: string;
  let authorization: string;
  let endpoint: ReturnType<typeof fakeTokenEndpoint>;
  let deps: Deps;

  beforeAll(async () => {
    db = await createTestDatabase();
    await migrate(db.client, await loadMigrations());
    pool = new Pool({ connectionString: db.url });
  });

  afterAll(async () => {
    await pool.end();
    await db.drop();
  });

  // Chaque test prévoit les réponses du service avant de lancer l'application
  async function start(...responses: Parameters<typeof fakeTokenEndpoint>) {
    endpoint = fakeTokenEndpoint(...responses);
    const fetch: FetchFn = (input, init) => endpoint.fetch(input, init);
    deps = {
      db: pool,
      mailer: { send: async () => {} },
      webPublicUrl: 'http://web.test',
      serverPublicUrl: 'http://server.test',
      oauthClients: OAUTH_CLIENTS,
      fetch,
      nodes: createDefaultRegistry(),
    };
    t = await buildTestApp(deps);
  }

  beforeEach(async () => {
    await pool.query('TRUNCATE users CASCADE');
    const { rows } = await pool.query<{ id: string }>(
      'INSERT INTO users (email, password_hash, email_confirmed_at) VALUES ($1, $2, now()) RETURNING id',
      ['alice@example.com', await hashPassword(PASSWORD)],
    );
    userId = rows[0].id;
    await start();
    const login = await t.app.inject({
      method: 'POST',
      url: '/auth/login',
      payload: { email: 'alice@example.com', password: PASSWORD },
    });
    authorization = `Bearer ${login.json().token}`;
    await t.app.close();
  });

  afterEach(async () => {
    await t.app.close();
  });

  async function authorize(service = 'github'): Promise<URL> {
    const res = await t.app.inject({
      method: 'POST',
      url: `/services/${service}/authorize`,
      headers: { authorization },
    });
    expect(res.statusCode).toBe(200);
    expect(validateResponse('/services/{service}/authorize', 'POST', 200, res.json()).valid).toBe(true);
    return new URL(res.json().authorizationUrl);
  }

  async function callback(service: string, query: Record<string, string>) {
    const res = await t.app.inject({
      method: 'GET',
      url: `/services/${service}/callback?${new URLSearchParams(query)}`,
    });
    expect(res.statusCode).toBe(302);
    return new URL(String(res.headers.location));
  }

  async function subscriptions() {
    const res = await t.app.inject({ method: 'GET', url: '/subscriptions', headers: { authorization } });
    expect(validateResponse('/subscriptions', 'GET', 200, res.json()).valid).toBe(true);
    return res.json().subscriptions;
  }

  it('abonne l\'utilisateur à GitHub une fois l\'accès accordé', async () => {
    await start({ body: { access_token: 'gho_acces', token_type: 'bearer', scope: 'repo' } });

    const url = await authorize();
    expect(url.searchParams.get('redirect_uri')).toBe('http://server.test/services/github/callback');
    expect(url.searchParams.get('code_challenge_method')).toBe('S256');

    const back = await callback('github', { code: 'code-github', state: url.searchParams.get('state')! });
    expect(back.toString()).toBe('http://web.test/services?service=github&status=connected');

    const sent = new URLSearchParams(endpoint.requests[0].body);
    expect(sent.get('code')).toBe('code-github');
    expect(sent.get('code_verifier')).toMatch(/^[A-Za-z0-9_-]{43}$/);

    expect(await subscriptions()).toEqual([
      { service: 'github', subscribedAt: expect.any(String), status: 'active' },
    ]);
    expect(await getAccessToken(deps, userId, 'github')).toBe('gho_acces');
  });

  it('refuse un state inconnu ou déjà utilisé, sans appeler le service', async () => {
    await start({ body: { access_token: 'acces' } });
    const state = (await authorize()).searchParams.get('state')!;
    await callback('github', { code: 'c', state });

    const replay = await callback('github', { code: 'c', state });
    expect(replay.searchParams.get('reason')).toBe('invalid_state');
    const forged = await callback('github', { code: 'c', state: 'invente' });
    expect(forged.searchParams.get('reason')).toBe('invalid_state');
    expect(endpoint.requests).toHaveLength(1);
  });

  it('refuse un state émis pour un autre service', async () => {
    await start();
    const state = (await authorize('gmail')).searchParams.get('state')!;

    const back = await callback('github', { code: 'c', state });
    expect(back.searchParams.get('reason')).toBe('invalid_state');
  });

  it('refuse un state expiré', async () => {
    await start();
    const state = (await authorize()).searchParams.get('state')!;
    await pool.query("UPDATE oauth_states SET expires_at = now() - interval '1 second'");

    expect((await callback('github', { code: 'c', state })).searchParams.get('reason')).toBe('invalid_state');
  });

  it('n\'abonne pas l\'utilisateur quand il refuse l\'accès', async () => {
    await start();
    const state = (await authorize()).searchParams.get('state')!;

    const back = await callback('github', { error: 'access_denied', state });
    expect(back.searchParams.get('reason')).toBe('denied');
    expect(await subscriptions()).toEqual([]);
  });

  it('n\'abonne pas l\'utilisateur quand le service refuse le code', async () => {
    await start({ body: { error: 'bad_verification_code' } });
    const state = (await authorize()).searchParams.get('state')!;

    const back = await callback('github', { code: 'c', state });
    expect(back.searchParams.get('reason')).toBe('exchange_failed');
    expect(await subscriptions()).toEqual([]);
  });

  it('répond 404 pour un service inconnu ou sans application configurée', async () => {
    await start();
    for (const service of ['inconnu', 'notion']) {
      const res = await t.app.inject({ method: 'POST', url: `/services/${service}/authorize`, headers: { authorization } });
      expect(res.statusCode).toBe(404);
      expect(res.json().error.code).toBe('NOT_FOUND');
      expect(validateResponse('/services/{service}/authorize', 'POST', 404, res.json()).valid).toBe(true);
    }
  });

  it('exige une session pour lancer une autorisation', async () => {
    await start();
    const res = await t.app.inject({ method: 'POST', url: '/services/github/authorize' });
    expect(res.statusCode).toBe(401);
  });

  it('désabonne l\'utilisateur et supprime ses tokens', async () => {
    await start({ body: { access_token: 'acces' } });
    await callback('github', { code: 'c', state: (await authorize()).searchParams.get('state')! });

    const res = await t.app.inject({ method: 'DELETE', url: '/subscriptions/github', headers: { authorization } });
    expect(res.statusCode).toBe(204);
    expect(await subscriptions()).toEqual([]);
    expect((await pool.query('SELECT * FROM delegated_credentials')).rowCount).toBe(0);

    const again = await t.app.inject({ method: 'DELETE', url: '/subscriptions/github', headers: { authorization } });
    expect(again.statusCode).toBe(404);
  });

  describe('cycle de vie des tokens', () => {
    async function connectGmail() {
      const state = (await authorize('gmail')).searchParams.get('state')!;
      await callback('gmail', { code: 'c', state });
    }

    it('renouvelle un token d\'accès expiré avec le token de rafraîchissement', async () => {
      await start(
        { body: { access_token: 'ancien', refresh_token: 'rafraichissement', expires_in: 3600 } },
        { body: { access_token: 'nouveau', expires_in: 3600 } },
      );
      await connectGmail();
      await pool.query("UPDATE delegated_credentials SET expires_at = now() - interval '1 second'");

      expect(await getAccessToken(deps, userId, 'gmail')).toBe('nouveau');
      expect(new URLSearchParams(endpoint.requests[1].body).get('grant_type')).toBe('refresh_token');

      const { rows } = await pool.query('SELECT access_token, refresh_token FROM delegated_credentials');
      expect(rows[0]).toEqual({ access_token: 'nouveau', refresh_token: 'rafraichissement' });
    });

    it('n\'appelle pas le service tant que le token d\'accès est valide', async () => {
      await start({ body: { access_token: 'valide', refresh_token: 'r', expires_in: 3600 } });
      await connectGmail();

      expect(await getAccessToken(deps, userId, 'gmail')).toBe('valide');
      expect(endpoint.requests).toHaveLength(1);
    });

    it('demande une nouvelle autorisation quand le service refuse le rafraîchissement', async () => {
      await start(
        { body: { access_token: 'ancien', refresh_token: 'revoque', expires_in: 3600 } },
        { status: 400, body: { error: 'invalid_grant' } },
      );
      await connectGmail();
      await pool.query("UPDATE delegated_credentials SET expires_at = now() - interval '1 second'");

      await expect(getAccessToken(deps, userId, 'gmail')).rejects.toMatchObject({
        code: 'REAUTHORIZATION_REQUIRED',
      });
    });

    it('signale l\'abonnement à réautoriser quand le token a expiré sans token de rafraîchissement', async () => {
      await start({ body: { access_token: 'court', expires_in: 3600 } });
      await connectGmail();
      await pool.query("UPDATE delegated_credentials SET expires_at = now() - interval '1 second'");

      expect((await subscriptions())[0].status).toBe('reauthorization_required');
      await expect(getAccessToken(deps, userId, 'gmail')).rejects.toMatchObject({
        code: 'REAUTHORIZATION_REQUIRED',
      });
    });
  });

  it('n\'écrit ni le code, ni le state, ni les tokens dans les logs', async () => {
    await start({ body: { access_token: 'gho_secret_acces', refresh_token: 'secret_rafraichissement' } });
    const state = (await authorize()).searchParams.get('state')!;
    await callback('github', { code: 'code-secret-42', state });

    const output = t.logs.join('');
    for (const secret of ['code-secret-42', state, 'gho_secret_acces', 'secret_rafraichissement', 'github-secret']) {
      expect(output).not.toContain(secret);
    }
  });
});
