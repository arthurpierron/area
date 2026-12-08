# ADR-0002 — Moteur de workflows : liste de nœuds par branche, état persisté par nœud, registre de nœuds

| | |
|---|---|
| **Statut** | Proposé, à accepter à l'atelier M-T3 du 09/12/2026 |
| **Date** | 08/12/2026 |
| **Auteur** | Gabin (rôle A, moteur de workflows) |
| **Relu par** | À relire par Thomas (exécution des hooks) et Arthur (builder) |
| **Remplace** | Rien. Rend définitives les décisions marquées « provisoires » dans la [documentation de la persistance](../architecture/persistance.md#5-décisions-prises-et-décisions-provisoires) |

## Pourquoi cet enregistrement

C'est la [question d'architecture de Gabin](../planning/questions-architecture.md#1-gabin--représenter-et-exécuter-un-workflow) et le premier critère d'ENG-ADR (« un ADR sur le moteur de workflows »). La représentation fixe le contrat de l'API, le schéma de la base, le builder des deux clients et l'interface des nœuds (ENG-EXT) : la changer après le MVP toucherait les quatre rôles.

## Contexte

- Un workflow du MVP a un trigger, des réactions, et au plus une condition qui ouvre deux branches. Le sujet exige au moins quatre réactions démontrables sans que le modèle n'encode un maximum.
- Le sujet exige des key paths : une réaction réutilise une valeur publiée par un nœud précédent.
- ENG-EXT exige qu'un nouveau type de nœud ne touche que ce nœud et son enregistrement.
- AI-REVIEW mettra plus tard un run en pause pendant des heures ; ce run devra survivre à un redémarrage.
- Déjà en place (M-A1, 01/12/2026) : tables `workflows`, `workflow_nodes` (une ligne par nœud, `branch` et `position`), `runs` et `run_steps`.

## Options envisagées

| Sujet | Option | Atout | Limite |
|---|---|---|---|
| Représentation | Liste ordonnée par branche (`main`, `then`, `else`), la condition ouvrant les branches | Simple à valider, à stocker et à afficher en liste | La condition est un cas particulier |
| Représentation | Graphe générique de nœuds et d'arêtes, restreint par la validation | Aucun cas particulier | Validation et builder plus complexes, pour un besoin que le sujet ne demande pas |
| Représentation | Arbre en un seul document JSON | Une lecture, une écriture | Suivre l'état d'un nœud dans un run devient difficile |
| Exécution | Parcours en mémoire, d'une traite | Peu de code | Un run interrompu ou en pause est perdu |
| Exécution | État persisté après chaque nœud | Historique détaillé, reprise possible | Une écriture en base par nœud |

## Décision

### 1. Représentation

- **En base** : une ligne de `workflow_nodes` par nœud. `main` contient le trigger (position 0), les réactions, puis la condition en dernier ; `then` et `else` contiennent les réactions des branches. Les branches sont terminales : rien ne suit une condition.
- **Dans l'API** : une forme imbriquée, plus lisible pour les clients (`WorkflowInput` du [contrat](../../src/server/api/openapi.yaml)) : `{ name, enabled, trigger, steps[], condition: { node, then[], else[] } | null }`. Le serveur la convertit en lignes et inversement.
- **Identifiant local** : chaque nœud a un `id` choisi par le client (`^[a-z][a-z0-9_]{0,31}$`), unique dans le workflow. C'est lui que citent les key paths. Migration à ajouter avec M-A2 : colonne `workflow_nodes.key`, unique par workflow, et colonne `run_steps.node_key`, pour que l'historique reste lisible après une modification du workflow.
- **Limites** : 20 nœuds par liste, dans le contrat seulement. Le schéma de la base n'en fixe aucune.

### 2. Validation à la sauvegarde

Un workflow invalide est refusé par 400 `INVALID_WORKFLOW`, avec le chemin du nœud fautif dans `details[].path` (par exemple `condition.else` ou `steps[1].params.body`) :

- le trigger est de kind `action` ; `steps`, `then` et `else` ne contiennent que des `reaction` ; le nœud de la condition est de kind `condition` ;
- le workflow compte au moins une réaction, toutes listes confondues ;
- **une seule des deux branches peut être vide**, pas les deux : une condition sans aucune réaction ne sert à rien ;
- les `id` sont uniques ; les paramètres requis sont présents et du bon type ; un paramètre sans key paths n'en contient pas ;
- chaque référence vise un nœud **exécuté avant** et une clé que ce nœud **publie**. Depuis une branche, on peut citer le trigger, les `steps`, la condition et les nœuds précédents de la même branche, jamais l'autre branche.

Activer un workflow exige un abonnement actif à chaque service utilisé, sinon 409 `SUBSCRIPTION_REQUIRED`.

### 3. Key paths

- Syntaxe : `{{idNoeud.cle}}`, espaces permis entre les accolades. Une valeur peut mêler texte et références : `Issue urgente : {{issue.title}}`.
- Résolution à l'exécution, juste avant le nœud. Une valeur non textuelle est convertie en texte.
- **Une clé déclarée mais absente de la sortie est remplacée par une chaîne vide**, et le run continue. Le cas est rare (la validation garantit que la clé est déclarée) ; échouer pour un champ vide d'une issue serait plus gênant que de l'envoyer vide. Afficher cette substitution à l'utilisateur est reporté (M-A9).

### 4. Exécution

- Un événement détecté par un hook crée un run `pending` (voir l'[ADR-0003](0003-evenements-des-hooks.md)). L'exécuteur le passe à `running`, puis parcourt les nœuds dans l'ordre.
- **Chaque nœud écrit son étape** dans `run_steps` : `running` avant, puis `succeeded` avec ses clés publiées dans `output`, ou `failed` avec une cause lisible dans `error`. La sortie du trigger est le `payload` de l'événement.
- La condition compare `left` et `right` après résolution, sans tenir compte de la casse (`contains`, `not_contains`, `equals`, `not_equals`), publie `result`, et l'exécuteur poursuit sur `then` ou `else`. Seuls les nœuds atteints ont une étape.
- **Un nœud en échec arrête le run** : le run passe à `failed`, les nœuds suivants ne s'exécutent pas, **et il n'y a pas de relance automatique**. Une relance pourrait exécuter deux fois une réaction déjà partiellement faite chez le service (deux messages, deux commentaires).
- Au démarrage du serveur, un run resté `running` dont la dernière étape est `running` est marqué `failed` (« interrompu par un redémarrage »), pour la même raison ; les runs `pending` sont repris.

### 5. Registre de nœuds

Chaque type de nœud est un fichier qui exporte une définition et s'enregistre au démarrage, par un import statique, sans que l'exécuteur ne connaisse aucun type :

```ts
interface NodeBase {
  type: string;                       // 'github.comment_issue'
  name: LocalizedText;
  description: LocalizedText;
  params: ParamSpec[];                // vérifiés à la sauvegarde
  publishes: PublishedKey[];          // clés citables par les nœuds suivants
  validate?(params): ParamIssue[];    // vérifications propres au nœud
}
interface ActionDefinition extends NodeBase { kind: 'action'; poll(ctx): Promise<Occurrence[]> }
interface ReactionDefinition extends NodeBase { kind: 'reaction'; execute(ctx): Promise<NodeOutput> }
interface ConditionDefinition extends NodeBase { kind: 'condition'; execute(ctx): Promise<NodeOutput> }
```

Une Action ne s'exécute pas : elle est interrogée par les hooks (`poll`, ADR-0003), et sa sortie est le `payload` de l'événement. `GET /about.json` est généré depuis ce registre : un nouveau nœud apparaît dans le catalogue et dans le builder des deux clients sans autre modification. Les nœuds logiques sans service, comme `core.condition`, sont publiés dans `logic`. Le registre refuse au démarrage un enregistrement qui ne respecte pas l'interface. Détail et procédure d'ajout dans la [documentation des nœuds](../architecture/noeuds.md).

## Options rejetées, pour ce projet

| Option | Pourquoi elle est rejetée ici | Ce que serait le produit avec elle |
|---|---|---|
| Graphe générique | Le sujet demande une condition à deux branches, pas des workflows arbitraires. Le graphe imposerait de détecter les cycles et les nœuds orphelins, et un builder en canvas, plus difficile à rendre accessible | Des branches qui se rejoignent et plusieurs conditions, pour une validation et un builder deux fois plus longs à écrire, et un ADR d'Arthur à revoir |
| Document JSON unique | L'historique d'un run doit pointer chaque nœud exécuté, et le schéma de M-A1 l'a déjà en lignes | Un workflow lu et écrit en une opération, mais des étapes de run reliées au nœud par un chemin JSON fragile |
| Parcours en mémoire | La pause d'AI-REVIEW doit survivre à un redémarrage, et l'historique étape par étape est montré à la défense | Un moteur plus court, sans historique détaillé, et des runs perdus à chaque redémarrage |
| Relance automatique d'un nœud en échec | Les services ne garantissent pas l'idempotence de leurs réactions | Plus de runs aboutis quand un service a un incident passager, et des messages en double quand l'échec survient après l'envoi |
| Échec du run sur une clé absente | Une issue sans description ferait échouer tout le workflow | Des runs plus stricts, et des échecs que l'utilisateur ne peut pas corriger |

## Conséquences acceptées

- La condition reste un cas particulier du modèle : une seule par workflow, branches terminales. Plusieurs conditions demanderaient un nouvel ADR qui remplace celui-ci.
- Une écriture en base par nœud exécuté.
- Une pause (AI-REVIEW) ajoutera un statut `waiting` aux runs et aux étapes, par migration ; ce n'est pas dans le MVP.
- Les nœuds IA (AI-NODE) seront des types `ai.*` de kind `reaction` qui publient leurs résultats comme les autres : rien à changer dans l'exécuteur.
- Le schéma de `about.json` (`version: 1`) devient un contrat avec les deux clients : un changement incompatible incrémente `version`.

## Vérification

- Tests du moteur (M-A3) : un workflow à six réactions est accepté ; deux branches vides et une référence vers l'autre branche sont refusées avec leur chemin ; un échec arrête le run sans étape pour la suite.
- Démonstration MVP : l'AREA 2 de la [liste des AREA](../planning/liste-areas.md#3-liste-des-area-planifiées), exemple complet dans le contrat (`GET /workflows/{workflowId}`).
- ENG-EXT : ajouter `telegram.send_message` ne modifie aucun fichier de l'exécuteur (`git show --stat` du commit).
