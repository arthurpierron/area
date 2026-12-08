import type { LocalizedText, NodeDefinition, NodeKind, ParamSpec, PublishedKey, ServiceAuth } from './node.js';
import { CORE_PREFIX, type NodeRegistry } from './registry.js';

// Version du schéma de about.json : à incrémenter à chaque modification incompatible (ADR-0002).
export const ABOUT_VERSION = 1;

// Ce que about.json publie d'un type de nœud : sa description, jamais son code.
export interface AboutNodeType {
  type: string;
  kind: NodeKind;
  name: LocalizedText;
  description: LocalizedText;
  params: ParamSpec[];
  publishes: PublishedKey[];
}

export interface AboutService {
  id: string;
  name: LocalizedText;
  description: LocalizedText;
  auth: ServiceAuth;
  actions: AboutNodeType[];
  reactions: AboutNodeType[];
}

export interface About {
  version: number;
  // Heure du serveur, en secondes depuis l'epoch Unix
  currentTime: number;
  services: AboutService[];
  // Nœuds sans service, comme la condition
  logic: AboutNodeType[];
}

function describe(node: NodeDefinition): AboutNodeType {
  const { type, kind, name, description, params, publishes } = node;
  return { type, kind, name, description, params, publishes };
}

// Génère about.json depuis le registre : c'est le seul catalogue du produit.
export function buildAbout(registry: NodeRegistry, now: Date): About {
  const nodes = registry.nodes();
  const ofService = (id: string, kind: NodeKind) =>
    nodes.filter((node) => node.kind === kind && node.type.startsWith(`${id}.`)).map(describe);

  return {
    version: ABOUT_VERSION,
    currentTime: Math.floor(now.getTime() / 1000),
    services: registry.services().map((service) => ({
      id: service.id,
      name: service.name,
      description: service.description,
      auth: service.auth,
      actions: ofService(service.id, 'action'),
      reactions: ofService(service.id, 'reaction'),
    })),
    logic: nodes.filter((node) => node.type.startsWith(`${CORE_PREFIX}.`)).map(describe),
  };
}
