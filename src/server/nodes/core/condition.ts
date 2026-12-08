import type { ConditionDefinition, ParamValue } from '../../engine/node.js';

const OPERATORS = {
  contains: (left: string, right: string) => left.includes(right),
  not_contains: (left: string, right: string) => !left.includes(right),
  equals: (left: string, right: string) => left === right,
  not_equals: (left: string, right: string) => left !== right,
} as const;

type Operator = keyof typeof OPERATORS;

// La comparaison porte sur du texte et ignore la casse et les espaces en bordure.
function normalize(value: ParamValue | undefined): string {
  return String(value ?? '').trim().toLowerCase();
}

// Condition du workflow : compare deux valeurs et publie `result`, que le moteur lit pour choisir la branche.
export const condition: ConditionDefinition = {
  type: 'core.condition',
  kind: 'condition',
  name: { en: 'Condition', fr: 'Condition' },
  description: {
    en: 'Continues on one branch or the other; text comparison ignores case',
    fr: "Poursuit sur une branche ou l'autre ; la comparaison de texte ignore la casse",
  },
  params: [
    { key: 'left', type: 'string', required: true, keyPaths: true, label: { en: 'Value', fr: 'Valeur' } },
    {
      key: 'operator',
      type: 'enum',
      required: true,
      keyPaths: false,
      label: { en: 'Operator', fr: 'Opérateur' },
      options: [
        { value: 'contains', label: { en: 'contains', fr: 'contient' } },
        { value: 'not_contains', label: { en: 'does not contain', fr: 'ne contient pas' } },
        { value: 'equals', label: { en: 'equals', fr: 'est égal à' } },
        { value: 'not_equals', label: { en: 'is not equal to', fr: 'est différent de' } },
      ],
    },
    // Non requis : comparer à la chaîne vide est légitime (« le titre est vide »)
    { key: 'right', type: 'string', required: false, keyPaths: true, label: { en: 'Compared to', fr: 'Comparé à' } },
  ],
  publishes: [{ key: 'result', type: 'boolean', label: { en: 'Result', fr: 'Résultat' } }],

  async execute({ params }) {
    const compare = OPERATORS[params.operator as Operator];
    if (!compare) throw new Error(`Unknown operator "${String(params.operator)}"`);
    return { result: compare(normalize(params.left), normalize(params.right)) };
  },
};
