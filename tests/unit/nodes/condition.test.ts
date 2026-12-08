import { describe, expect, it } from 'vitest';
import { validateParams } from '../../../src/server/engine/registry.js';
import { condition } from '../../../src/server/nodes/core/condition.js';
import { nodeContext } from '../../fixtures/nodes.js';

const result = async (left: string, operator: string, right: string) =>
  (await condition.execute(nodeContext({ left, operator, right }))).result;

describe('core.condition', () => {
  it('compare du texte sans tenir compte de la casse', async () => {
    expect(await result('Serveur URGENT en panne', 'contains', 'urgent')).toBe(true);
    expect(await result('Serveur en panne', 'contains', 'urgent')).toBe(false);
    expect(await result('Serveur en panne', 'not_contains', 'urgent')).toBe(true);
    expect(await result('Bug', 'equals', ' bug ')).toBe(true);
    expect(await result('Bug', 'not_equals', 'bug')).toBe(false);
    expect(await result('Bug', 'not_equals', 'feature')).toBe(true);
  });

  it('traite une valeur absente comme une chaîne vide', async () => {
    expect((await condition.execute(nodeContext({ left: '', operator: 'equals' }))).result).toBe(true);
    expect((await condition.execute(nodeContext({ left: 'Bug', operator: 'contains' }))).result).toBe(true);
  });

  it('ne publie que result', async () => {
    expect(await condition.execute(nodeContext({ left: 'a', operator: 'equals', right: 'a' }))).toEqual({ result: true });
  });

  it('échoue sur un opérateur inconnu', async () => {
    await expect(condition.execute(nodeContext({ left: 'a', operator: 'matches', right: 'a' }))).rejects.toThrow(
      'Unknown operator "matches"',
    );
  });

  it('refuse à la sauvegarde un opérateur inconnu ou une valeur absente', () => {
    expect(validateParams(condition, { left: '{{issue.title}}', operator: 'matches', right: 'urgent' })).toEqual([
      { path: 'params.operator', message: 'must be one of contains, not_contains, equals, not_equals' },
    ]);
    expect(validateParams(condition, { operator: 'contains', right: 'urgent' })).toEqual([
      { path: 'params.left', message: 'is required' },
    ]);
    expect(validateParams(condition, { left: '{{issue.title}}', operator: 'contains', right: 'urgent' })).toEqual([]);
  });
});
