import { describe, expect, it } from 'vitest';
import { validateParams } from '../../../src/server/engine/registry.js';
import { log } from '../../../src/server/nodes/demo/log.js';
import { tick } from '../../../src/server/nodes/demo/tick.js';
import { nodeContext } from '../../fixtures/nodes.js';

const declaredKeys = (node: { publishes: { key: string }[] }) => node.publishes.map((p) => p.key).sort();

describe('demo.tick', () => {
  it('renvoie la minute courante, avec les clés qu\'il déclare', async () => {
    const occurrences = await tick.poll(nodeContext({ label: 'matin' }, new Date('2026-12-08T17:42:30.500Z')));
    expect(occurrences).toEqual([
      {
        dedupKey: 'tick:2026-12-08T17:42:00.000Z',
        occurredAt: new Date('2026-12-08T17:42:00.000Z'),
        payload: { time: '2026-12-08T17:42:00.000Z', label: 'matin' },
      },
    ]);
    expect(Object.keys(occurrences[0]!.payload).sort()).toEqual(declaredKeys(tick));
  });

  it('donne la même clé à deux lectures de la même minute, et une autre à la minute suivante', async () => {
    const key = async (iso: string) => (await tick.poll(nodeContext({}, new Date(iso))))[0]!.dedupKey;
    expect(await key('2026-12-08T17:42:01Z')).toBe(await key('2026-12-08T17:42:59Z'));
    expect(await key('2026-12-08T17:43:00Z')).not.toBe(await key('2026-12-08T17:42:59Z'));
  });

  it('publie le libellé par défaut quand il n\'est pas saisi', async () => {
    expect((await tick.poll(nodeContext({})))[0]!.payload.label).toBe('tick');
  });
});

describe('demo.log', () => {
  it('écrit le message dans les logs et publie les clés qu\'il déclare', async () => {
    const ctx = nodeContext({ message: 'Issue urgente : serveur en panne' });
    const output = await log.execute(ctx);
    expect(ctx.lines).toEqual(['info Issue urgente : serveur en panne']);
    expect(output).toEqual({ message: 'Issue urgente : serveur en panne', logged_at: '2026-12-08T17:42:30.500Z' });
    expect(Object.keys(output).sort()).toEqual(declaredKeys(log));
  });

  it('écrit au niveau demandé', async () => {
    const ctx = nodeContext({ message: 'attention', level: 'warn' });
    await log.execute(ctx);
    expect(ctx.lines).toEqual(['warn attention']);
  });

  it('refuse à la sauvegarde un message trop long, sauf s\'il contient une référence', () => {
    expect(validateParams(log, { message: 'x'.repeat(501) })).toEqual([
      { path: 'params.message', message: 'must be at most 500 characters' },
    ]);
    expect(validateParams(log, { message: `{{issue.title}}${'x'.repeat(501)}` })).toEqual([]);
  });

  it('coupe à l\'exécution un message que les références ont rendu trop long', async () => {
    const output = await log.execute(nodeContext({ message: 'x'.repeat(800) }));
    expect(String(output.message)).toHaveLength(500);
  });
});
