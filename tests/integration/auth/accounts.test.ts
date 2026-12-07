import { Pool } from 'pg';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { loadMigrations, migrate } from '../../../src/server/db/migrations.js';
import { validateResponse } from '../../contract_rules.js';
import { createTestDatabase, TEST_DATABASE_URL, type TestDatabase } from '../../db.js';
import { buildTestApp, type TestApp } from '../../helpers.js';

const PASSWORD = 'motdepasse-long-123';

describe.skipIf(!TEST_DATABASE_URL)('comptes et sessions', () => {
  let db: TestDatabase;
  let pool: Pool;
  let t: TestApp;

  beforeAll(async () => {
    db = await createTestDatabase();
    await migrate(db.client, await loadMigrations());
    pool = new Pool({ connectionString: db.url });
  });

  afterAll(async () => {
    await pool.end();
    await db.drop();
  });

  beforeEach(async () => {
    await pool.query('TRUNCATE users CASCADE');
    t = await buildTestApp({ db: pool });
  });

  afterEach(async () => {
    await t.app.close();
  });

  async function register(email = 'alice@example.com') {
    return t.app.inject({ method: 'POST', url: '/auth/register', payload: { email, password: PASSWORD } });
  }

  // Jeton contenu dans le dernier lien de confirmation envoyé
  function lastConfirmationToken(): string {
    const text = t.mails.at(-1)?.text ?? '';
    const match = /http:\/\/web\.test\/confirm\?token=([A-Za-z0-9_-]+)/.exec(text);
    if (!match) throw new Error('no confirmation link was sent');
    return match[1];
  }

  async function confirm(token: string) {
    return t.app.inject({ method: 'POST', url: '/auth/confirm', payload: { token } });
  }

  async function login(email = 'alice@example.com', password = PASSWORD) {
    return t.app.inject({ method: 'POST', url: '/auth/login', payload: { email, password } });
  }

  describe('création', () => {
    it('crée un compte non confirmé et envoie un lien de confirmation', async () => {
      const res = await register();

      expect(res.statusCode).toBe(201);
      expect(validateResponse('/auth/register', 'POST', 201, res.json())).toEqual({ valid: true, errors: [] });
      expect(t.mails).toHaveLength(1);
      expect(t.mails[0].to).toBe('alice@example.com');

      const { rows } = await pool.query('SELECT password_hash, email_confirmed_at FROM users');
      expect(rows[0].email_confirmed_at).toBeNull();
      expect(rows[0].password_hash).toMatch(/^scrypt\$/);
    });

    it('refuse une adresse déjà utilisée, sans tenir compte de la casse', async () => {
      await register('alice@example.com');
      const res = await register('ALICE@example.com');

      expect(res.statusCode).toBe(409);
      expect(res.json().error.code).toBe('CONFLICT');
      expect(validateResponse('/auth/register', 'POST', 409, res.json()).valid).toBe(true);
    });

    it('ne stocke ni le mot de passe ni le jeton de confirmation en clair', async () => {
      await register();
      const token = lastConfirmationToken();

      const dump = JSON.stringify(
        (await pool.query('SELECT * FROM users')).rows.concat((await pool.query('SELECT * FROM email_confirmations')).rows),
      );
      expect(dump).not.toContain(PASSWORD);
      expect(dump).not.toContain(token);
    });
  });

  describe('confirmation', () => {
    it('confirme l\'adresse avec le jeton reçu', async () => {
      await register();
      const res = await confirm(lastConfirmationToken());

      expect(res.statusCode).toBe(200);
      expect(res.json().email).toBe('alice@example.com');
      expect(validateResponse('/auth/confirm', 'POST', 200, res.json()).valid).toBe(true);
    });

    it('refuse un jeton déjà utilisé', async () => {
      await register();
      const token = lastConfirmationToken();
      await confirm(token);

      const res = await confirm(token);
      expect(res.statusCode).toBe(400);
      expect(res.json().error.code).toBe('INVALID_TOKEN');
      expect(validateResponse('/auth/confirm', 'POST', 400, res.json()).valid).toBe(true);
    });

    it('refuse un jeton expiré', async () => {
      await register();
      await pool.query("UPDATE email_confirmations SET expires_at = now() - interval '1 second'");

      const res = await confirm(lastConfirmationToken());
      expect(res.statusCode).toBe(400);
      expect(res.json().error.code).toBe('INVALID_TOKEN');
    });
  });

  describe('connexion', () => {
    it('ouvre une session pour un compte confirmé', async () => {
      await register();
      await confirm(lastConfirmationToken());

      const res = await login();
      expect(res.statusCode).toBe(200);
      expect(validateResponse('/auth/login', 'POST', 200, res.json())).toEqual({ valid: true, errors: [] });
      expect(res.json().user.email).toBe('alice@example.com');
    });

    it('accepte l\'adresse sans tenir compte de la casse', async () => {
      await register();
      await confirm(lastConfirmationToken());

      expect((await login('Alice@Example.com')).statusCode).toBe(200);
    });

    it('refuse un mauvais mot de passe', async () => {
      await register();
      await confirm(lastConfirmationToken());

      const res = await login('alice@example.com', 'mauvais-mot-de-passe');
      expect(res.statusCode).toBe(401);
      expect(res.json().error.code).toBe('UNAUTHORIZED');
      expect(validateResponse('/auth/login', 'POST', 401, res.json()).valid).toBe(true);
    });

    it('répond comme pour un mauvais mot de passe quand l\'adresse est inconnue', async () => {
      const res = await login('inconnu@example.com');
      expect(res.statusCode).toBe(401);
      expect(res.json().error).toEqual({ code: 'UNAUTHORIZED', message: 'Invalid email or password' });
    });

    it('refuse un compte non confirmé avec EMAIL_NOT_CONFIRMED', async () => {
      await register();

      const res = await login();
      expect(res.statusCode).toBe(403);
      expect(res.json().error.code).toBe('EMAIL_NOT_CONFIRMED');
      expect(validateResponse('/auth/login', 'POST', 403, res.json()).valid).toBe(true);
    });
  });

  describe('session', () => {
    async function openSession(): Promise<string> {
      await register();
      await confirm(lastConfirmationToken());
      return (await login()).json().token;
    }

    it('donne accès au compte avec le jeton de session', async () => {
      const token = await openSession();

      const res = await t.app.inject({ method: 'GET', url: '/me', headers: { authorization: `Bearer ${token}` } });
      expect(res.statusCode).toBe(200);
      expect(res.json().email).toBe('alice@example.com');
      expect(validateResponse('/me', 'GET', 200, res.json()).valid).toBe(true);
    });

    it('n\'accepte plus le jeton après la déconnexion', async () => {
      const token = await openSession();
      const headers = { authorization: `Bearer ${token}` };

      expect((await t.app.inject({ method: 'POST', url: '/auth/logout', headers })).statusCode).toBe(204);
      const res = await t.app.inject({ method: 'GET', url: '/me', headers });
      expect(res.statusCode).toBe(401);
      expect(res.json().error.code).toBe('UNAUTHORIZED');
    });

    it('n\'accepte plus une session expirée', async () => {
      const token = await openSession();
      await pool.query("UPDATE sessions SET expires_at = now() - interval '1 second'");

      const res = await t.app.inject({ method: 'GET', url: '/me', headers: { authorization: `Bearer ${token}` } });
      expect(res.statusCode).toBe(401);
    });

    it('ne stocke que l\'empreinte du jeton de session', async () => {
      const token = await openSession();
      const dump = JSON.stringify((await pool.query('SELECT * FROM sessions')).rows);
      expect(dump).not.toContain(token);
    });

    it('n\'écrit ni le mot de passe ni le jeton de session dans les logs', async () => {
      const token = await openSession();
      await t.app.inject({ method: 'GET', url: '/me', headers: { authorization: `Bearer ${token}` } });

      const output = t.logs.join('');
      expect(output).not.toContain(PASSWORD);
      expect(output).not.toContain(token);
    });
  });
});
