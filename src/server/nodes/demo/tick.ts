import type { ActionDefinition } from '../../engine/node.js';

// Action d'exemple : une occurrence par minute.
export const tick: ActionDefinition = {
  type: 'demo.tick',
  kind: 'action',
  name: { en: 'Every minute', fr: 'Chaque minute' },
  description: {
    en: 'Triggers once per minute',
    fr: 'Se déclenche une fois par minute',
  },
  params: [
    {
      key: 'label',
      type: 'string',
      required: false,
      keyPaths: false,
      label: { en: 'Label', fr: 'Libellé' },
      help: {
        en: 'Published as is, to tell two triggers apart',
        fr: 'Publié tel quel, pour distinguer deux déclencheurs',
      },
      default: 'tick',
    },
  ],
  publishes: [
    { key: 'time', type: 'datetime', label: { en: 'Time of the minute', fr: 'Heure de la minute' } },
    { key: 'label', type: 'string', label: { en: 'Label', fr: 'Libellé' } },
  ],

  // La minute courante est l'occurrence : la relire dans la même minute redonne la même clé.
  async poll({ params, now }) {
    const minute = new Date(Math.floor(now.getTime() / 60_000) * 60_000);
    const time = minute.toISOString();
    const label = typeof params.label === 'string' && params.label !== '' ? params.label : 'tick';
    return [{ dedupKey: `tick:${time}`, occurredAt: minute, payload: { time, label } }];
  },
};
