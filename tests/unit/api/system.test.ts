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

describe('GET /health', () => {
  it('répond conformément au contrat', async () => {
    const res = await t.app.inject({ method: 'GET', url: '/health' });
    expect(res.statusCode).toBe(200);
    expect(validateResponse('/health', 'GET', 200, res.json())).toEqual({ valid: true, errors: [] });
  });

  it('ignore une chaîne de requête non déclarée', async () => {
    const res = await t.app.inject({ method: 'GET', url: '/health?page=2' });
    expect(res.statusCode).toBe(200);
  });
});
