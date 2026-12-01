import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import Fastify, { type FastifyInstance } from 'fastify';
import { registerValidators } from '../../../src/server/api/validation.js';

let app: FastifyInstance;

beforeAll(async () => {
  app = Fastify();
  registerValidators(app);
  app.post(
    '/items',
    {
      schema: {
        querystring: {
          type: 'object',
          properties: { page: { type: 'integer' } },
        },
        body: {
          type: 'object',
          required: ['name'],
          properties: { name: { type: 'string' }, email: { type: 'string', format: 'email' } },
        },
      },
    },
    async (request) => ({ query: request.query, body: request.body }),
  );
  await app.ready();
});

afterAll(async () => {
  await app.close();
});

describe('validateurs par partie de requête', () => {
  it('convertit un entier de la chaîne de requête', async () => {
    const res = await app.inject({ method: 'POST', url: '/items?page=2', payload: { name: 'a' } });
    expect(res.statusCode).toBe(200);
    expect(res.json().query).toEqual({ page: 2 });
  });

  it('refuse une chaîne de requête non convertible', async () => {
    const res = await app.inject({ method: 'POST', url: '/items?page=deux', payload: { name: 'a' } });
    expect(res.statusCode).toBe(400);
  });

  it('ne convertit pas les types du corps JSON', async () => {
    const res = await app.inject({ method: 'POST', url: '/items', payload: { name: 42 } });
    expect(res.statusCode).toBe(400);
  });

  it('applique les formats dans le corps', async () => {
    const res = await app.inject({ method: 'POST', url: '/items', payload: { name: 'a', email: 'pas-un-email' } });
    expect(res.statusCode).toBe(400);
  });
});
