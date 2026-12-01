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

describe('contrat OpenAPI', () => {
  it('sert la description et son interface navigable', async () => {
    const json = await t.app.inject({ method: 'GET', url: '/docs/json' });
    expect(json.statusCode).toBe(200);
    expect(json.json().openapi).toBe('3.1.0');
    expect(json.json().paths).toHaveProperty('/health');

    const ui = await t.app.inject({ method: 'GET', url: '/docs/' });
    expect(ui.statusCode).toBe(200);
    expect(ui.headers['content-type']).toContain('text/html');
  });

  it('détecte une réponse qui s\'écarte du contrat', () => {
    const result = validateResponse('/health', 'GET', 200, { status: 'up', uptime: 12 });
    expect(result.valid).toBe(false);
    expect(result.errors.length).toBeGreaterThan(0);
  });

  it('signale une opération absente du contrat', () => {
    expect(validateResponse('/inconnue', 'GET', 200, {}).valid).toBe(false);
  });
});
