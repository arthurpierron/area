import { describe, expect, it } from 'vitest';
import type { NodeDefinition, ReactionDefinition } from '../../../src/server/engine/node.js';
import { createRegistry, RegistryError, validateParams } from '../../../src/server/engine/registry.js';
import { condition } from '../../../src/server/nodes/core/condition.js';
import { createDefaultRegistry, NODES, SERVICES } from '../../../src/server/nodes/index.js';
import { sampleAction, sampleReaction, sampleService } from '../../fixtures/nodes.js';

// Problèmes signalés par le registre pour un jeu d'enregistrements
function problems(nodes: NodeDefinition[], services = [sampleService]): string[] {
  try {
    createRegistry({ services, nodes });
    return [];
  } catch (err) {
    if (err instanceof RegistryError) return err.problems;
    throw err;
  }
}

describe('registre de nœuds', () => {
  it('construit le registre du produit sans erreur', () => {
    const registry = createDefaultRegistry();
    expect(registry.nodes()).toHaveLength(NODES.length);
    expect(registry.services()).toHaveLength(SERVICES.length);
  });

  it('retrouve un nœud par son type et un service par son identifiant', () => {
    const registry = createRegistry({ services: [sampleService], nodes: [sampleAction, sampleReaction, condition] });
    expect(registry.get('sample.do')).toBe(sampleReaction);
    expect(registry.get('sample.unknown')).toBeUndefined();
    expect(registry.service('sample')).toBe(sampleService);
    expect(registry.nodes().map((n) => n.type)).toEqual(['sample.happened', 'sample.do', 'core.condition']);
  });

  it('ne peut plus être modifié après le démarrage', () => {
    const registry = createRegistry({ services: [sampleService], nodes: [sampleReaction] });
    expect(() => (registry.nodes() as NodeDefinition[]).push(sampleAction)).toThrow();
  });

  it('refuse deux nœuds du même type', () => {
    expect(problems([sampleReaction, sampleReaction])).toContain('node "sample.do" is registered twice');
  });

  it('refuse un nœud dont le service n\'est pas enregistré', () => {
    expect(problems([{ ...sampleReaction, type: 'ghost.do' }])).toEqual([
      'node "ghost.do" belongs to service "ghost", which is not registered',
    ]);
  });

  it('refuse un type qui n\'a pas la forme service.nom', () => {
    expect(problems([{ ...sampleReaction, type: 'SampleDo' }])[0]).toContain('must be named service.name');
  });

  it('refuse une Action sans poll et une REAction sans execute', () => {
    const noPoll = { ...sampleAction, poll: undefined } as unknown as NodeDefinition;
    const noExecute = { ...sampleReaction, execute: undefined } as unknown as NodeDefinition;
    expect(problems([noPoll, noExecute])).toEqual([
      'node "sample.happened" must implement poll',
      'node "sample.do" must implement execute',
    ]);
  });

  it('refuse une condition hors du préfixe core ou qui ne publie pas result', () => {
    expect(problems([{ ...condition, type: 'sample.condition' }])).toContain(
      'node "sample.condition" is a condition and must be named core.name',
    );
    expect(problems([{ ...condition, publishes: [] }])).toContain(
      'node "core.condition" is a condition and must publish a boolean "result"',
    );
  });

  it('refuse un service nommé core, réservé aux nœuds logiques', () => {
    expect(problems([], [{ ...sampleService, id: 'core' }])).toContain(
      'service "core" uses the prefix reserved for logic nodes',
    );
  });

  it('refuse des paramètres mal déclarés', () => {
    const base = sampleReaction.params[0]!;
    const broken: ReactionDefinition = {
      ...sampleReaction,
      params: [
        base,
        base,
        { ...base, key: 'Bad-Key' },
        { ...base, key: 'choice', type: 'enum', keyPaths: false },
        { ...base, key: 'pick', type: 'enum', options: [{ value: 'a', label: { en: 'A', fr: 'A' } }] },
        { ...base, key: 'size', type: 'integer', keyPaths: false, default: 'big' },
        { ...base, key: 'unlabelled', label: { en: 'Label', fr: ' ' } },
      ],
    };
    expect(problems([broken])).toEqual([
      'node "sample.do" parameter "title" is declared twice',
      'node "sample.do" parameter "Bad-Key" must be lowercase letters, digits and underscores',
      'node "sample.do" parameter "choice" is an enum and must declare options',
      'node "sample.do" parameter "pick" is an enum and cannot accept key paths',
      'node "sample.do" parameter "size" has a default value that does not match its type',
      'node "sample.do" parameter "unlabelled" label must have a non-empty text in en and fr',
    ]);
  });

  it('refuse deux clés publiées identiques et un texte manquant dans une langue', () => {
    const broken: ReactionDefinition = {
      ...sampleReaction,
      name: { en: 'Do something', fr: '' },
      publishes: [...sampleReaction.publishes, ...sampleReaction.publishes],
    };
    expect(problems([broken])).toEqual([
      'node "sample.do" name must have a non-empty text in en and fr',
      'node "sample.do" published key "url" is declared twice',
    ]);
  });
});

describe('validation des paramètres d\'un nœud', () => {
  it('accepte des paramètres complets et ceux qui omettent les facultatifs', () => {
    expect(validateParams(sampleReaction, { title: 'Bug', count: 3, draft: true, priority: 'high' })).toEqual([]);
    expect(validateParams(sampleReaction, { title: 'Bug' })).toEqual([]);
  });

  it('signale un paramètre requis absent ou vide', () => {
    expect(validateParams(sampleReaction, {})).toEqual([{ path: 'params.title', message: 'is required' }]);
    expect(validateParams(sampleReaction, { title: '' })).toEqual([{ path: 'params.title', message: 'is required' }]);
  });

  it('signale un paramètre inconnu', () => {
    expect(validateParams(sampleReaction, { title: 'Bug', colour: 'red' })).toEqual([
      { path: 'params.colour', message: 'is not a parameter of sample.do' },
    ]);
  });

  it('signale chaque valeur du mauvais type', () => {
    expect(validateParams(sampleReaction, { title: 12, count: 1.5, draft: 'yes', priority: 'urgent' })).toEqual([
      { path: 'params.title', message: 'must be a string' },
      { path: 'params.count', message: 'must be an integer' },
      { path: 'params.draft', message: 'must be a boolean' },
      { path: 'params.priority', message: 'must be one of low, high' },
    ]);
  });

  it('accepte une référence là où le paramètre le permet, et la refuse ailleurs', () => {
    expect(validateParams(sampleReaction, { title: 'Issue {{ issue.title }}' })).toEqual([]);
    expect(validateParams(sampleReaction, { title: 'Bug', priority: '{{issue.priority}}' })).toEqual([
      { path: 'params.priority', message: 'does not accept key paths' },
    ]);
  });

  it('applique les vérifications propres au nœud après les vérifications communes', () => {
    const strict: ReactionDefinition = {
      ...sampleReaction,
      validate: (params) =>
        String(params.title).startsWith('[') ? [] : [{ path: 'params.title', message: 'must start with a tag' }],
    };
    expect(validateParams(strict, { title: 'Bug' })).toEqual([{ path: 'params.title', message: 'must start with a tag' }]);
    expect(validateParams(strict, { title: '[bug] Crash' })).toEqual([]);
    // Les vérifications du nœud ne tournent pas sur des paramètres déjà refusés
    expect(validateParams(strict, {})).toEqual([{ path: 'params.title', message: 'is required' }]);
  });
});
