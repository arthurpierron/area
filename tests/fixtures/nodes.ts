import type { Deps } from '../../src/server/core/deps.js';
import type {
  ActionDefinition,
  ExecuteContext,
  NodeParams,
  ReactionDefinition,
  ServiceDefinition,
} from '../../src/server/engine/node.js';
import { createDefaultRegistry } from '../../src/server/nodes/index.js';

export interface TestNodeContext extends ExecuteContext {
  // Lignes écrites par le nœud, préfixées par leur niveau
  lines: string[];
}

// Contexte d'exécution d'un nœud hors du serveur : aucune base, aucun réseau.
export function nodeContext(params: NodeParams, now = new Date('2026-12-08T17:42:30.500Z')): TestNodeContext {
  const lines: string[] = [];
  const deps: Deps = {
    mailer: { send: async () => {} },
    webPublicUrl: 'http://web.test',
    serverPublicUrl: 'http://server.test',
    oauthClients: {},
    fetch: async () => {
      throw new Error('no network in node tests');
    },
    nodes: createDefaultRegistry(),
  };
  return {
    params,
    userId: '00000000-0000-4000-8000-000000000001',
    deps,
    log: { info: (m) => void lines.push(`info ${m}`), warn: (m) => void lines.push(`warn ${m}`) },
    now,
    lines,
  };
}

const text = (value: string) => ({ en: value, fr: value });

// Service et nœuds minimaux et valides, à partir desquels les tests fabriquent des variantes.
export const sampleService: ServiceDefinition = {
  id: 'sample',
  name: text('Sample'),
  description: text('A service used by tests'),
  auth: 'none',
};

export const sampleAction: ActionDefinition = {
  type: 'sample.happened',
  kind: 'action',
  name: text('Something happened'),
  description: text('An occurrence, for tests'),
  params: [],
  publishes: [{ key: 'id', type: 'string', label: text('Identifier') }],
  poll: async () => [],
};

export const sampleReaction: ReactionDefinition = {
  type: 'sample.do',
  kind: 'reaction',
  name: text('Do something'),
  description: text('A reaction, for tests'),
  params: [
    { key: 'title', type: 'string', required: true, keyPaths: true, label: text('Title') },
    { key: 'count', type: 'integer', required: false, keyPaths: false, label: text('Count'), default: 1 },
    { key: 'draft', type: 'boolean', required: false, keyPaths: false, label: text('Draft') },
    {
      key: 'priority',
      type: 'enum',
      required: false,
      keyPaths: false,
      label: text('Priority'),
      options: [
        { value: 'low', label: text('Low') },
        { value: 'high', label: text('High') },
      ],
    },
  ],
  publishes: [{ key: 'url', type: 'url', label: text('Link') }],
  execute: async () => ({ url: 'https://example.test/1' }),
};
