import type {
  LocalizedText,
  NodeDefinition,
  NodeParams,
  ParamIssue,
  ParamSpec,
  ParamValue,
  ServiceDefinition,
} from './node.js';

// Registre des types de nœuds : construit une fois au démarrage, immuable ensuite.
// C'est la seule chose que le moteur, la validation des workflows et about.json connaissent des nœuds.
export interface NodeRegistry {
  // Dans l'ordre d'enregistrement
  services(): readonly ServiceDefinition[];
  nodes(): readonly NodeDefinition[];
  service(id: string): ServiceDefinition | undefined;
  get(type: string): NodeDefinition | undefined;
}

// Préfixe des nœuds logiques, qui n'appartiennent à aucun service
export const CORE_PREFIX = 'core';

const KEY_PATTERN = /^[a-z][a-z0-9_]{0,31}$/;
const TYPE_PATTERN = /^([a-z][a-z0-9_]{0,31})\.([a-z][a-z0-9_]{0,31})$/;

// Une référence à une clé publiée, quelle qu'elle soit : sa résolution appartient au moteur.
const KEY_PATH_PATTERN = /\{\{[^{}]*\}\}/;

export function containsKeyPath(value: ParamValue): boolean {
  return typeof value === 'string' && KEY_PATH_PATTERN.test(value);
}

// Levée au démarrage quand un enregistrement ne respecte pas l'interface : le serveur ne démarre pas.
export class RegistryError extends Error {
  constructor(readonly problems: string[]) {
    super(`Invalid node registry:\n- ${problems.join('\n- ')}`);
    this.name = 'RegistryError';
  }
}

function checkText(text: LocalizedText | undefined, where: string, problems: string[]): void {
  if (!text || typeof text.en !== 'string' || text.en.trim() === '' || typeof text.fr !== 'string' || text.fr.trim() === '') {
    problems.push(`${where} must have a non-empty text in en and fr`);
  }
}

function matchesType(spec: ParamSpec, value: ParamValue): boolean {
  switch (spec.type) {
    case 'string':
    case 'text':
      return typeof value === 'string';
    case 'integer':
      return typeof value === 'number' && Number.isInteger(value);
    case 'boolean':
      return typeof value === 'boolean';
    case 'enum':
      return typeof value === 'string' && (spec.options ?? []).some((o) => o.value === value);
  }
}

const EXPECTED: Record<ParamSpec['type'], (spec: ParamSpec) => string> = {
  string: () => 'a string',
  text: () => 'a string',
  integer: () => 'an integer',
  boolean: () => 'a boolean',
  enum: (spec) => `one of ${(spec.options ?? []).map((o) => o.value).join(', ')}`,
};

function checkParam(spec: ParamSpec, where: string, problems: string[]): void {
  checkText(spec.label, `${where} label`, problems);
  if (spec.help) checkText(spec.help, `${where} help`, problems);

  if (spec.type === 'enum') {
    const values = (spec.options ?? []).map((o) => o.value);
    if (values.length === 0) problems.push(`${where} is an enum and must declare options`);
    if (new Set(values).size !== values.length) problems.push(`${where} declares the same option twice`);
    (spec.options ?? []).forEach((o) => checkText(o.label, `${where} option "${o.value}" label`, problems));
    // Une valeur d'enum est choisie dans une liste : une référence n'y aurait pas de sens
    if (spec.keyPaths) problems.push(`${where} is an enum and cannot accept key paths`);
  } else if (spec.options) {
    problems.push(`${where} declares options but is not an enum`);
  }

  if (spec.default !== undefined && !matchesType(spec, spec.default)) {
    problems.push(`${where} has a default value that does not match its type`);
  }
}

function checkNode(node: NodeDefinition, serviceIds: Set<string>, problems: string[]): void {
  const where = `node "${node.type}"`;
  const match = TYPE_PATTERN.exec(node.type);
  if (!match) {
    problems.push(`${where} must be named service.name, in lowercase letters, digits and underscores`);
    return;
  }

  const prefix = match[1]!;
  if (node.kind === 'condition') {
    if (prefix !== CORE_PREFIX) problems.push(`${where} is a condition and must be named ${CORE_PREFIX}.name`);
    if (!node.publishes.some((p) => p.key === 'result' && p.type === 'boolean')) {
      problems.push(`${where} is a condition and must publish a boolean "result"`);
    }
  } else if (!serviceIds.has(prefix)) {
    problems.push(`${where} belongs to service "${prefix}", which is not registered`);
  }

  // Une définition écrite sans le compilateur peut oublier sa fonction : on le voit au démarrage, pas au premier run
  const fn = node.kind === 'action' ? (node as { poll?: unknown }).poll : (node as { execute?: unknown }).execute;
  if (typeof fn !== 'function') {
    problems.push(`${where} must implement ${node.kind === 'action' ? 'poll' : 'execute'}`);
  }

  checkText(node.name, `${where} name`, problems);
  checkText(node.description, `${where} description`, problems);

  const paramKeys = new Set<string>();
  for (const spec of node.params) {
    const paramWhere = `${where} parameter "${spec.key}"`;
    if (!KEY_PATTERN.test(spec.key)) problems.push(`${paramWhere} must be lowercase letters, digits and underscores`);
    if (paramKeys.has(spec.key)) problems.push(`${paramWhere} is declared twice`);
    paramKeys.add(spec.key);
    checkParam(spec, paramWhere, problems);
  }

  const publishedKeys = new Set<string>();
  for (const published of node.publishes) {
    const keyWhere = `${where} published key "${published.key}"`;
    if (!KEY_PATTERN.test(published.key)) problems.push(`${keyWhere} must be lowercase letters, digits and underscores`);
    if (publishedKeys.has(published.key)) problems.push(`${keyWhere} is declared twice`);
    publishedKeys.add(published.key);
    checkText(published.label, `${keyWhere} label`, problems);
  }
}

// Construit le registre et vérifie chaque enregistrement. Lève RegistryError en listant tous les problèmes.
export function createRegistry(input: { services: ServiceDefinition[]; nodes: NodeDefinition[] }): NodeRegistry {
  const problems: string[] = [];

  const services = new Map<string, ServiceDefinition>();
  for (const service of input.services) {
    const where = `service "${service.id}"`;
    if (!KEY_PATTERN.test(service.id)) problems.push(`${where} must be lowercase letters, digits and underscores`);
    if (service.id === CORE_PREFIX) problems.push(`${where} uses the prefix reserved for logic nodes`);
    if (services.has(service.id)) problems.push(`${where} is registered twice`);
    checkText(service.name, `${where} name`, problems);
    checkText(service.description, `${where} description`, problems);
    services.set(service.id, service);
  }

  const serviceIds = new Set(services.keys());
  const nodes = new Map<string, NodeDefinition>();
  for (const node of input.nodes) {
    if (nodes.has(node.type)) problems.push(`node "${node.type}" is registered twice`);
    checkNode(node, serviceIds, problems);
    nodes.set(node.type, node);
  }

  if (problems.length > 0) throw new RegistryError(problems);

  const serviceList = Object.freeze([...services.values()]);
  const nodeList = Object.freeze([...nodes.values()]);
  return {
    services: () => serviceList,
    nodes: () => nodeList,
    service: (id) => services.get(id),
    get: (type) => nodes.get(type),
  };
}

// Vérifie les paramètres saisis pour un nœud, à la sauvegarde du workflow.
// Vérifications communes d'abord (clé connue, présence, type, valeur d'enum, références permises),
// puis celles du nœud si les premières passent. Un tableau vide signifie que les paramètres sont valides.
// La cible des références ({{idNoeud.cle}} désigne-t-il un nœud précédent ?) est vérifiée par le moteur,
// qui seul connaît le workflow entier.
export function validateParams(node: NodeDefinition, params: NodeParams): ParamIssue[] {
  const issues: ParamIssue[] = [];
  const specs = new Map(node.params.map((spec) => [spec.key, spec]));

  for (const key of Object.keys(params)) {
    if (!specs.has(key)) issues.push({ path: `params.${key}`, message: `is not a parameter of ${node.type}` });
  }

  for (const spec of node.params) {
    const path = `params.${spec.key}`;
    const value = params[spec.key];

    if (value === undefined || value === '') {
      if (spec.required) issues.push({ path, message: 'is required' });
      continue;
    }

    if (containsKeyPath(value)) {
      // La valeur finale n'est connue qu'à l'exécution : son type ne se vérifie pas ici
      if (!spec.keyPaths) issues.push({ path, message: 'does not accept key paths' });
      continue;
    }

    if (!matchesType(spec, value)) {
      issues.push({ path, message: `must be ${EXPECTED[spec.type](spec)}` });
    }
  }

  if (issues.length === 0 && node.validate) issues.push(...node.validate(params));
  return issues;
}
