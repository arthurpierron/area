import type { ReactionDefinition } from '../../engine/node.js';

const MAX_LENGTH = 500;

// REAction d'exemple : écrit une ligne dans les logs du serveur.
export const log: ReactionDefinition = {
  type: 'demo.log',
  kind: 'reaction',
  name: { en: 'Write to the server log', fr: 'Écrire dans les logs du serveur' },
  description: {
    en: 'Writes a line to the server log',
    fr: 'Écrit une ligne dans les logs du serveur',
  },
  params: [
    {
      key: 'message',
      type: 'text',
      required: true,
      keyPaths: true,
      label: { en: 'Message', fr: 'Message' },
    },
    {
      key: 'level',
      type: 'enum',
      required: false,
      keyPaths: false,
      label: { en: 'Level', fr: 'Niveau' },
      options: [
        { value: 'info', label: { en: 'Information', fr: 'Information' } },
        { value: 'warn', label: { en: 'Warning', fr: 'Avertissement' } },
      ],
      default: 'info',
    },
  ],
  publishes: [
    { key: 'message', type: 'string', label: { en: 'Written message', fr: 'Message écrit' } },
    { key: 'logged_at', type: 'datetime', label: { en: 'Time of writing', fr: "Heure d'écriture" } },
  ],

  // Vérification propre au nœud : une longueur ne se contrôle que sur un texte sans référence
  validate(params) {
    const { message } = params;
    if (typeof message === 'string' && !message.includes('{{') && message.length > MAX_LENGTH) {
      return [{ path: 'params.message', message: `must be at most ${MAX_LENGTH} characters` }];
    }
    return [];
  },

  async execute({ params, log: logger, now }) {
    // Une référence peut avoir produit un texte plus long que la limite : il est coupé, pas refusé
    const message = String(params.message).slice(0, MAX_LENGTH);
    if (params.level === 'warn') logger.warn(message);
    else logger.info(message);
    return { message, logged_at: now.toISOString() };
  },
};
