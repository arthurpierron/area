import type { Deps } from '../core/deps.js';

// Interface commune des nœuds (ENG-EXT, ADR-0002).
// Un type de nœud est une valeur qui respecte NodeDefinition et figure dans l'enregistrement
// (src/server/nodes/index.ts). Le moteur ne connaît aucun type en particulier.

// Texte affiché par les clients, dans chacune de leurs langues.
export interface LocalizedText {
  en: string;
  fr: string;
}

export type ParamValue = string | number | boolean;

// Valeurs saisies par l'utilisateur pour un nœud, indexées par la clé du paramètre.
export type NodeParams = Record<string, ParamValue>;

// Valeurs publiées par un nœud exécuté, indexées par la clé publiée.
export type NodeOutput = Record<string, ParamValue>;

export type ParamType = 'string' | 'text' | 'integer' | 'boolean' | 'enum';

// Un paramètre du nœud : c'est ce que le builder affiche comme champ de formulaire.
export interface ParamSpec {
  key: string;
  // text : chaîne sur plusieurs lignes. enum : une valeur parmi options.
  type: ParamType;
  required: boolean;
  // Le paramètre accepte des références {{idNoeud.cle}}, résolues avant l'exécution
  keyPaths: boolean;
  label: LocalizedText;
  help?: LocalizedText;
  // Pour le type enum uniquement
  options?: { value: string; label: LocalizedText }[];
  default?: ParamValue;
}

export type PublishedType = 'string' | 'integer' | 'boolean' | 'url' | 'datetime';

// Une clé que le nœud publie à son exécution, citable par les nœuds suivants.
export interface PublishedKey {
  key: string;
  type: PublishedType;
  label: LocalizedText;
}

// Problème relevé dans les paramètres d'un nœud. Le chemin est relatif au nœud : `params.message`.
export interface ParamIssue {
  path: string;
  message: string;
}

export interface NodeLogger {
  info(message: string): void;
  warn(message: string): void;
}

// Ce qu'un nœud reçoit pour s'exécuter.
export interface ExecuteContext {
  // Paramètres validés à la sauvegarde, références déjà remplacées par leur valeur
  params: NodeParams;
  // Propriétaire du workflow : les accès délégués utilisés sont les siens
  userId: string;
  // Base, requêtes sortantes, applications OAuth2
  deps: Deps;
  log: NodeLogger;
  now: Date;
}

// Ce qu'une Action reçoit pour chercher ses occurrences.
export interface PollContext {
  // Paramètres du trigger, validés à la sauvegarde
  params: NodeParams;
  userId: string;
  deps: Deps;
  log: NodeLogger;
  now: Date;
}

// Une occurrence détectée par une Action (ADR-0003).
export interface Occurrence {
  // Identifiant stable de l'occurrence chez le service : deux lectures de la même occurrence donnent la même clé
  dedupKey: string;
  // Moment où l'occurrence s'est produite chez le service
  occurredAt: Date;
  // Les valeurs des clés déclarées dans publishes
  payload: NodeOutput;
}

interface NodeBase {
  // Identifiant du type, `service.nom` ; `core.nom` pour un nœud logique sans service
  type: string;
  name: LocalizedText;
  description: LocalizedText;
  // Dans l'ordre d'affichage du formulaire
  params: ParamSpec[];
  publishes: PublishedKey[];
  // Vérifications propres au nœud, après les vérifications communes du registre (présence, type, valeurs d'enum).
  // Appelée à la sauvegarde du workflow, avec les paramètres tels que saisis : une valeur peut encore contenir une référence.
  validate?(params: NodeParams): ParamIssue[];
}

// Action : ce qui déclenche un workflow. Elle ne s'exécute pas, elle est interrogée par les hooks.
export interface ActionDefinition extends NodeBase {
  kind: 'action';
  // Renvoie les occurrences récentes, sans se soucier de celles déjà vues : la déduplication est faite par les hooks.
  poll(ctx: PollContext): Promise<Occurrence[]>;
}

// REAction : ce que le workflow fait dans un service.
export interface ReactionDefinition extends NodeBase {
  kind: 'reaction';
  // Renvoie les valeurs des clés déclarées dans publishes. Une erreur levée fait échouer le run, sans relance.
  execute(ctx: ExecuteContext): Promise<NodeOutput>;
}

// Condition : publie le booléen `result`, que le moteur lit pour choisir la branche.
export interface ConditionDefinition extends NodeBase {
  kind: 'condition';
  execute(ctx: ExecuteContext): Promise<NodeOutput>;
}

export type NodeDefinition = ActionDefinition | ReactionDefinition | ConditionDefinition;

export type NodeKind = NodeDefinition['kind'];

// oauth2 : l'utilisateur s'abonne en accordant l'accès. bot : le serveur agit avec son propre compte.
// none : aucun compte n'est nécessaire.
export type ServiceAuth = 'oauth2' | 'bot' | 'none';

// Un service regroupe des Actions et des REActions. Son identifiant est le préfixe du type de ses nœuds,
// et celui de la table subscriptions quand l'accès passe par OAuth2.
export interface ServiceDefinition {
  id: string;
  name: LocalizedText;
  description: LocalizedText;
  auth: ServiceAuth;
}
