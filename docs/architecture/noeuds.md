# AREA — Interface de nœud, registre et `about.json`

> Documentation d'architecture (tâche M-A2 de [PLANNING.md](../../ressources/PLANNING.md)). Les raisons de ces choix sont dans l'[ADR-0002](../adr/0002-moteur-de-workflows.md) ; ce document décrit ce qui est construit et comment s'en servir.

| | |
|---|---|
| **Responsable** | Gabin (rôle A, moteur de workflows) |
| **Date** | 08/12/2026 |
| **Features** | ENG-EXT (critères 1, 2 et 5), BASE-08 (découverte), BASE-12 (clés publiées) |
| **Code** | [`src/server/engine/`](../../src/server/engine/) (interface, registre, `about.json`), [`src/server/nodes/`](../../src/server/nodes/) (nœuds et enregistrement) |
| **Tests** | [`tests/unit/engine/registry.test.ts`](../../tests/unit/engine/registry.test.ts), [`tests/unit/api/about.test.ts`](../../tests/unit/api/about.test.ts), [`tests/unit/nodes/`](../../tests/unit/nodes/) |

---

## 1. En bref

- **Un type de nœud est un fichier** qui exporte une valeur conforme à `NodeDefinition` : sa description, ses paramètres, les clés qu'il publie et sa fonction.
- **Il s'enregistre en une ligne** dans [`src/server/nodes/index.ts`](../../src/server/nodes/index.ts). Les imports sont statiques : aucun code n'est chargé dynamiquement.
- **Le registre est construit au démarrage** et vérifie chaque enregistrement. S'il en refuse un, le serveur ne démarre pas et liste tous les problèmes.
- **`GET /about.json` est généré depuis le registre.** Il n'existe aucun autre catalogue : un nœud enregistré apparaît dans l'API et dans les deux clients sans modifier leur code.
- Le moteur ne connaît aucun type de nœud. Il ne manipule que l'interface.

---

## 2. Les trois sortes de nœuds

| Sorte (`kind`) | Rôle | Fonction à écrire | Appelée par |
|---|---|---|---|
| `action` | Déclenche un workflow | `poll(ctx)` : renvoie les occurrences récentes | Les hooks ([ADR-0003](../adr/0003-evenements-des-hooks.md)) |
| `reaction` | Agit dans un service | `execute(ctx)` : renvoie les valeurs publiées | L'exécuteur |
| `condition` | Choisit une branche | `execute(ctx)` : renvoie `{ result: true \| false }` | L'exécuteur |

Tous partagent la même base, définie dans [`src/server/engine/node.ts`](../../src/server/engine/node.ts) :

| Champ | Contenu |
|---|---|
| `type` | Identifiant, sous la forme `service.nom` (`github.new_issue`). Un nœud logique sans service s'appelle `core.nom` |
| `name`, `description` | Textes affichés, en anglais et en français |
| `params` | Les paramètres à saisir, dans l'ordre d'affichage du formulaire |
| `publishes` | Les clés que le nœud publie, citables par les nœuds suivants avec `{{idNoeud.cle}}` |
| `validate(params)` | Facultatif : vérifications propres au nœud, à la sauvegarde du workflow |

### Paramètres

| Champ | Contenu |
|---|---|
| `key` | Nom du paramètre : minuscules, chiffres et `_` |
| `type` | `string`, `text` (plusieurs lignes), `integer`, `boolean` ou `enum` (une valeur parmi `options`) |
| `required` | Le workflow est refusé à la sauvegarde si la valeur est absente ou vide |
| `keyPaths` | Le paramètre accepte des références `{{idNoeud.cle}}`. Interdit sur un `enum` |
| `label`, `help` | Libellé du champ et aide facultative, dans les deux langues |
| `default` | Valeur proposée par le builder. Le nœud doit l'appliquer lui-même si le paramètre est absent |

### Contexte reçu par `execute` et `poll`

| Champ | Contenu |
|---|---|
| `params` | Les paramètres validés. Pour `execute`, les références sont déjà remplacées par leur valeur |
| `userId` | Le propriétaire du workflow : les accès délégués utilisés sont les siens |
| `deps` | La base, les requêtes sortantes (`deps.fetch`) et les applications OAuth2 |
| `log` | `info` et `warn`. Ne jamais y écrire un token ou un secret |
| `now` | L'heure courante, fournie par l'appelant pour que le nœud soit testable |

### Ce que `poll` renvoie

Une liste d'occurrences `{ dedupKey, occurredAt, payload }`. `dedupKey` est stable chez le service : deux lectures de la même occurrence donnent la même clé. `poll` renvoie les occurrences récentes sans se soucier de celles déjà vues : la déduplication et l'heure d'activation sont gérées par les hooks. `payload` contient les clés déclarées dans `publishes`.

### Échec

Une erreur levée par `execute` fait échouer le run, sans relance. Son message est enregistré comme cause de l'échec et montré à l'utilisateur : il doit être lisible et ne contenir aucun secret.

---

## 3. Ajouter un nœud

1. **Écrire le fichier du nœud** dans le dossier de son service, par exemple `src/server/nodes/demo/shout.ts` :

   ```ts
   import type { ReactionDefinition } from '../../engine/node.js';

   export const shout: ReactionDefinition = {
     type: 'demo.shout',
     kind: 'reaction',
     name: { en: 'Shout', fr: 'Crier' },
     description: { en: 'Writes the message in capitals', fr: 'Écrit le message en majuscules' },
     params: [
       { key: 'message', type: 'string', required: true, keyPaths: true, label: { en: 'Message', fr: 'Message' } },
     ],
     publishes: [{ key: 'shouted', type: 'string', label: { en: 'Result', fr: 'Résultat' } }],
     async execute({ params }) {
       return { shouted: String(params.message).toUpperCase() };
     },
   };
   ```

2. **L'enregistrer** dans [`src/server/nodes/index.ts`](../../src/server/nodes/index.ts) : un import, et son nom dans `NODES`.
3. **Vérifier** : `npm test`, puis `GET /about.json` contient `demo.shout`.

Rien d'autre n'est à modifier. Pour un nouveau service, écrire aussi sa définition (`id`, `name`, `description`, `auth`) et l'ajouter à `SERVICES`. Pour un service OAuth2, son `id` est celui de la table `subscriptions` et de `oauth-providers.ts`.

---

## 4. Ce que le registre refuse au démarrage

[`createRegistry`](../../src/server/engine/registry.ts) lève `RegistryError`, avec la liste complète des problèmes :

- deux nœuds du même type, deux services du même identifiant, un service nommé `core` ;
- un type qui n'a pas la forme `service.nom`, ou dont le service n'est pas enregistré ;
- une Action sans `poll`, une REAction ou une condition sans `execute` ;
- une condition hors du préfixe `core`, ou qui ne publie pas un booléen `result` ;
- un paramètre ou une clé publiée déclaré deux fois, ou mal nommé ;
- un `enum` sans `options`, des `options` sur un autre type, un `enum` qui accepte les key paths ;
- une valeur par défaut qui ne correspond pas au type ;
- un texte vide dans l'une des deux langues.

Le registre ne peut plus être modifié après sa construction.

---

## 5. Validation des paramètres à la sauvegarde

[`validateParams(node, params)`](../../src/server/engine/registry.ts) renvoie une liste de problèmes `{ path, message }`, vide si tout est valide. Le chemin est relatif au nœud (`params.message`) ; l'API des workflows (M-A3) le préfixe par la place du nœud (`steps[1].params.message`) dans l'erreur 400 `INVALID_WORKFLOW`.

| Vérification | Message |
|---|---|
| Clé qui n'est pas un paramètre du nœud | `is not a parameter of <type>` |
| Paramètre requis absent ou vide | `is required` |
| Référence dans un paramètre qui ne les accepte pas | `does not accept key paths` |
| Valeur du mauvais type | `must be a string`, `an integer`, `a boolean`, `one of …` |
| Vérifications propres au nœud (`validate`) | Message du nœud |

Les vérifications du nœud ne tournent que si les vérifications communes passent. Une valeur qui contient une référence n'est pas vérifiée en type : sa valeur finale n'est connue qu'à l'exécution.

**Ce que cette fonction ne vérifie pas** : la cible des références (`{{idNoeud.cle}}` désigne-t-il un nœud exécuté avant, et une clé qu'il publie ?). Seul le moteur connaît le workflow entier ; c'est l'objet de M-A3 et M-A4.

---

## 6. `about.json`

`GET /about.json` est public et décrit dans le [contrat](../../src/server/api/openapi.yaml) (schéma `About`). [`buildAbout`](../../src/server/engine/about.ts) le génère à chaque requête :

- `version` : version du schéma, `1`. Elle change à chaque modification incompatible ;
- `currentTime` : heure du serveur, en secondes Unix ;
- `services` : chaque service, avec ses `actions` et ses `reactions` ;
- `logic` : les nœuds `core.*`, comme la condition.

Seule la description d'un nœud est publiée (`type`, `kind`, `name`, `description`, `params`, `publishes`), jamais son code. Un test vérifie que la réponse respecte le contrat et que chaque nœud enregistré y figure une fois.

---

## 7. Nœuds livrés avec M-A2

| Type | Sorte | Ce qu'il fait | Pourquoi il existe |
|---|---|---|---|
| `demo.tick` | Action | Une occurrence par minute ; publie `time` et `label` | Exemple d'Action. Permet d'essayer les hooks sans compte ni réseau |
| `demo.log` | REAction | Écrit un message dans les logs du serveur ; publie `message` et `logged_at` | Exemple de REAction, avec un paramètre à key paths, un `enum` et une vérification propre |
| `core.condition` | Condition | Compare deux textes sans tenir compte de la casse (`contains`, `not_contains`, `equals`, `not_equals`) ; publie `result` | La condition du workflow du MVP |

Le service `demo` a l'authentification `none` : aucun abonnement n'est nécessaire.

---

## 8. Limites

- **Aucun moteur n'appelle encore ces fonctions.** `execute` et `poll` ne sont exercées que par les tests ; l'exécuteur arrive avec M-A5, les hooks avec M-B4.
- **Le type des valeurs publiées n'est pas contrôlé à l'exécution** : un nœud qui déclare un `integer` et renvoie un texte n'est pas détecté. Les tests de chaque nœud comparent les clés renvoyées aux clés déclarées.
- **Le service `demo` est visible dans le catalogue.** Le retirer du produit livré se fait en deux lignes dans `src/server/nodes/index.ts` ; la décision est à prendre avant le rendu.
- **`default` n'est pas appliqué par le registre** : chaque nœud gère l'absence de ses paramètres facultatifs.
