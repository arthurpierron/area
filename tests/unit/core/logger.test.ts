import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { buildTestApp, type TestApp } from '../../helpers.js';
import { redactUrl, REDACTED } from '../../../src/server/core/logger.js';

let t: TestApp;

beforeAll(async () => {
  t = await buildTestApp();
});

afterAll(async () => {
  await t.app.close();
});

describe('journalisation sans secret', () => {
  it('masque les paramètres sensibles des URL', () => {
    expect(redactUrl('/oauth/callback?code=abc&state=xyz&page=2')).toBe(
      `/oauth/callback?code=${encodeURIComponent(REDACTED)}&state=${encodeURIComponent(REDACTED)}&page=2`,
    );
    expect(redactUrl('/health')).toBe('/health');
  });

  it('n\'écrit ni mot de passe, ni code OAuth, ni en-tête Authorization dans les logs', async () => {
    const secrets = ['SECRET-CODE-4242', 'motdepasse-tres-secret', 'Bearer TOKEN-9999'];
    await t.app.inject({ method: 'GET', url: `/oauth/callback?code=${secrets[0]}` });
    await t.app.inject({
      method: 'POST',
      url: '/auth/register',
      headers: { authorization: secrets[2] },
      payload: { email: 'alice@example.com', password: secrets[1] },
    });
    t.app.log.info({ password: secrets[1], user: { accessToken: secrets[2] } }, 'objet sensible');

    const output = t.logs.join('');
    expect(output).toContain('/oauth/callback');
    for (const secret of secrets) expect(output).not.toContain(secret);
  });
});
