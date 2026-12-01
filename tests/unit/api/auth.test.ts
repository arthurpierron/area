import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { buildTestApp, type TestApp } from '../../helpers.js';
import { validateResponse } from '../../contract_rules.js';

let t: TestApp;

beforeAll(async () => {
  t = await buildTestApp();
});

afterAll(async () => {
  await t.app.close();
});

describe('POST /auth/register', () => {
  it('refuse une entrée invalide avec VALIDATION_ERROR et le détail de chaque champ', async () => {
    const res = await t.app.inject({
      method: 'POST',
      url: '/auth/register',
      payload: { email: 'pas-un-email', password: 'court', admin: true },
    });
    expect(res.statusCode).toBe(400);
    const body = res.json();
    expect(body.error.code).toBe('VALIDATION_ERROR');
    expect(body.error.details.map((d: { path: string }) => d.path)).toEqual(
      expect.arrayContaining(['body', 'body/email', 'body/password']),
    );
    expect(validateResponse('/auth/register', 'POST', 400, body).valid).toBe(true);
  });

  it('refuse un corps absent', async () => {
    const res = await t.app.inject({ method: 'POST', url: '/auth/register' });
    expect(res.statusCode).toBe(400);
    expect(res.json().error.code).toBe('VALIDATION_ERROR');
    expect(validateResponse('/auth/register', 'POST', 400, res.json()).valid).toBe(true);
  });

  it('refuse un mot de passe numérique au lieu d\'une chaîne', async () => {
    const res = await t.app.inject({
      method: 'POST',
      url: '/auth/register',
      payload: { email: 'alice@example.com', password: 123456789012 },
    });
    expect(res.statusCode).toBe(400);
    expect(res.json().error.code).toBe('VALIDATION_ERROR');
  });

  it('transmet l\'erreur du domaine au format du contrat', async () => {
    const res = await t.app.inject({
      method: 'POST',
      url: '/auth/register',
      payload: { email: 'alice@example.com', password: 'motdepasse-long-123' },
    });
    expect(res.statusCode).toBe(501);
    expect(res.json().error.code).toBe('NOT_IMPLEMENTED');
    expect(validateResponse('/auth/register', 'POST', 501, res.json()).valid).toBe(true);
  });
});
