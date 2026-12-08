import type { ServiceDefinition } from '../../engine/node.js';

// Service sans compte ni réseau : il sert d'exemple de l'interface de nœud,
// et permet d'essayer un workflow de bout en bout sans dépendre d'un service externe.
export const demoService: ServiceDefinition = {
  id: 'demo',
  name: { en: 'Demo', fr: 'Démonstration' },
  description: {
    en: 'Built-in nodes that need no account, to try a workflow',
    fr: 'Nœuds intégrés, sans compte à relier, pour essayer un workflow',
  },
  auth: 'none',
};
