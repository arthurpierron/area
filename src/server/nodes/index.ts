import type { NodeDefinition, ServiceDefinition } from '../engine/node.js';
import { createRegistry, type NodeRegistry } from '../engine/registry.js';
import { condition } from './core/condition.js';
import { log } from './demo/log.js';
import { demoService } from './demo/service.js';
import { tick } from './demo/tick.js';

// Enregistrement des services et des types de nœuds.
// Ajouter un nœud : écrire son fichier dans le dossier de son service, puis l'ajouter à NODES.
// Ajouter un service : écrire sa définition, puis l'ajouter à SERVICES. Rien d'autre n'est à modifier :
// le moteur, about.json et les deux clients lisent ce registre.
// Les imports sont statiques : aucun code n'est chargé dynamiquement.

export const SERVICES: ServiceDefinition[] = [demoService];

export const NODES: NodeDefinition[] = [tick, log, condition];

// Lève RegistryError si un enregistrement ne respecte pas l'interface : le serveur ne démarre pas.
export function createDefaultRegistry(): NodeRegistry {
  return createRegistry({ services: SERVICES, nodes: NODES });
}
