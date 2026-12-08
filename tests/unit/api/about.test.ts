import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { ABOUT_VERSION, type About } from '../../../src/server/engine/about.js';
import type { ReactionDefinition } from '../../../src/server/engine/node.js';
import { createRegistry } from '../../../src/server/engine/registry.js';
import { NODES, SERVICES } from '../../../src/server/nodes/index.js';
import { validateResponse } from '../../contract_rules.js';
import { buildTestApp, type TestApp } from '../../helpers.js';

let t: TestApp;

beforeAll(async () => {
  t = await buildTestApp();
});

afterAll(async () => {
  await t.app.close();
});

describe('GET /about.json', () => {
  it('répond conformément au contrat, sans authentification', async () => {
    const res = await t.app.inject({ method: 'GET', url: '/about.json' });
    expect(res.statusCode).toBe(200);
    expect(validateResponse('/about.json', 'GET', 200, res.json())).toEqual({ valid: true, errors: [] });
  });

  it('donne la version du schéma et l\'heure du serveur', async () => {
    const before = Math.floor(Date.now() / 1000);
    const about: About = (await t.app.inject({ method: 'GET', url: '/about.json' })).json();
    expect(about.version).toBe(ABOUT_VERSION);
    expect(about.currentTime).toBeGreaterThanOrEqual(before);
    expect(about.currentTime).toBeLessThanOrEqual(before + 5);
  });

  it('sert les deux nœuds d\'exemple avec identifiant, description et paramètres', async () => {
    const about: About = (await t.app.inject({ method: 'GET', url: '/about.json' })).json();
    const demo = about.services.find((s) => s.id === 'demo')!;
    expect(demo.auth).toBe('none');

    expect(demo.actions.map((n) => n.type)).toEqual(['demo.tick']);
    expect(demo.actions[0]!.description.fr).toBe('Se déclenche une fois par minute');
    expect(demo.actions[0]!.params.map((p) => p.key)).toEqual(['label']);
    expect(demo.actions[0]!.publishes.map((p) => p.key)).toEqual(['time', 'label']);

    expect(demo.reactions.map((n) => n.type)).toEqual(['demo.log']);
    expect(demo.reactions[0]!.params.map((p) => [p.key, p.type, p.required, p.keyPaths])).toEqual([
      ['message', 'text', true, true],
      ['level', 'enum', false, false],
    ]);
    expect(demo.reactions[0]!.params[1]!.options!.map((o) => o.value)).toEqual(['info', 'warn']);
    expect(demo.reactions[0]!.params[1]!.default).toBe('info');
  });

  it('range la condition dans les nœuds logiques, hors de tout service', async () => {
    const about: About = (await t.app.inject({ method: 'GET', url: '/about.json' })).json();
    expect(about.logic.map((n) => [n.type, n.kind])).toEqual([['core.condition', 'condition']]);
    expect(about.services.flatMap((s) => [...s.actions, ...s.reactions]).map((n) => n.type)).not.toContain('core.condition');
  });

  it('publie chaque nœud enregistré une seule fois, et jamais son code', async () => {
    const res = await t.app.inject({ method: 'GET', url: '/about.json' });
    const about: About = res.json();
    const published = [...about.services.flatMap((s) => [...s.actions, ...s.reactions]), ...about.logic];
    expect(published.map((n) => n.type).sort()).toEqual(NODES.map((n) => n.type).sort());
    for (const node of published) {
      expect(Object.keys(node).sort()).toEqual(['description', 'kind', 'name', 'params', 'publishes', 'type']);
    }
  });

  it('fait apparaître un nœud ajouté au registre, sans autre modification', async () => {
    const added: ReactionDefinition = {
      type: 'demo.shout',
      kind: 'reaction',
      name: { en: 'Shout', fr: 'Crier' },
      description: { en: 'Writes the message in capitals', fr: 'Écrit le message en majuscules' },
      params: [{ key: 'message', type: 'string', required: true, keyPaths: true, label: { en: 'Message', fr: 'Message' } }],
      publishes: [{ key: 'shouted', type: 'string', label: { en: 'Result', fr: 'Résultat' } }],
      execute: async ({ params }) => ({ shouted: String(params.message).toUpperCase() }),
    };
    const extended = await buildTestApp({ nodes: createRegistry({ services: SERVICES, nodes: [...NODES, added] }) });
    try {
      const res = await extended.app.inject({ method: 'GET', url: '/about.json' });
      expect(validateResponse('/about.json', 'GET', 200, res.json())).toEqual({ valid: true, errors: [] });
      const demo = (res.json() as About).services.find((s) => s.id === 'demo')!;
      expect(demo.reactions.map((n) => n.type)).toEqual(['demo.log', 'demo.shout']);
    } finally {
      await extended.app.close();
    }
  });

  it('journalise le chargement du registre au démarrage', () => {
    const line = t.logs.map((l) => JSON.parse(l)).find((l) => l.msg === 'node registry loaded');
    expect(line).toMatchObject({ services: SERVICES.length, nodes: NODES.length });
  });
});
