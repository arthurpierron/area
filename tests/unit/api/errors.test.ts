import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { buildTestApp, type TestApp } from '../../helpers.js';
import { errorBody, HTTP_STATUS } from '../../../src/server/api/errors.js';

let t: TestApp;

beforeAll(async () => {
  t = await buildTestApp();
});

afterAll(async () => {
  await t.app.close();
});

describe('format d\'erreur commun', () => {
  it('omet details quand il n\'y en a pas', () => {
    expect(errorBody('NOT_FOUND', 'absent')).toEqual({ error: { code: 'NOT_FOUND', message: 'absent' } });
  });

  it('associe chaque code d\'erreur à un statut HTTP d\'erreur', () => {
    for (const status of Object.values(HTTP_STATUS)) {
      expect(status).toBeGreaterThanOrEqual(400);
      expect(status).toBeLessThan(600);
    }
  });

  it('renvoie NOT_FOUND pour une route inconnue, sans la chaîne de requête', async () => {
    const res = await t.app.inject({ method: 'GET', url: '/inconnue?code=secret' });
    expect(res.statusCode).toBe(404);
    expect(res.json()).toEqual({ error: { code: 'NOT_FOUND', message: 'Route GET /inconnue not found' } });
  });

  it('renvoie BAD_REQUEST pour un JSON mal formé', async () => {
    const res = await t.app.inject({
      method: 'POST',
      url: '/auth/register',
      headers: { 'content-type': 'application/json' },
      payload: '{"email":',
    });
    expect(res.statusCode).toBe(400);
    expect(res.json().error.code).toBe('BAD_REQUEST');
  });
});
