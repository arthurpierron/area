# AREA — Persistance : schéma et migrations

> Documentation d'architecture (tâche M-A1 de [PLANNING.md](../../ressources/PLANNING.md)). Le choix de PostgreSQL est justifié dans le [document de sélection](../tech-selection/persistance.md) ; ce document décrit ce qui est construit dessus.

| | |
|---|---|
| **Responsable** | Gabin (rôle A, moteur de workflows) |
| **Date** | 01/12/2026 |
| **Version du schéma** | v1 : six migrations, neuf tables |
| **Code** | [`src/server/db/`](../../src/server/db/) |
| **Tests** | [`tests/integration/db/schema.test.ts`](../../tests/integration/db/schema.test.ts), [`tests/unit/db/migrations.test.ts`](../../tests/unit/db/migrations.test.ts) |

---

## 1. En bref

- Le schéma est décrit par des **fichiers SQL numérotés**, dans [`src/server/db/migrations/`](../../src/server/db/migrations/). Chaque rôle y ajoute les migrations de ses propres tables.
- Une commande, `migrate`, applique les fichiers qui manquent, dans l'ordre. **Chaque migration s'exécute dans une transaction** : si elle échoue, rien n'en reste.
- Dans Docker Compose, le service ponctuel `migrate` s'exécute avant le serveur. `docker compose up` sur une base vide donne donc le schéma complet.
- **Deux rôles PostgreSQL** : le propriétaire du schéma, utilisé par les migrations seulement, et `area_app`, utilisé par le serveur, qui lit et écrit les données sans pouvoir toucher au schéma.

---

## 2. Schéma v1

```mermaid
erDiagram
    users ||--o{ identities : "se connecte par"
    users ||--o{ subscriptions : "s'abonne"
    subscriptions ||--o| delegated_credentials : "autorise par"
    users ||--o{ workflows : "possède"
    workflows ||--o{ workflow_nodes : "contient"
    workflows ||--o{ hook_events : "est déclenché par"
    workflows ||--o{ runs : "s'exécute en"
    hook_events ||--o{ runs : "lance"
    runs ||--o{ run_steps : "avance par"
    workflow_nodes ||--o{ run_steps : "est exécuté en"
```

| Table | Rôle | Ce qu'elle contient | Migration |
|---|---|---|---|
| `users` | B | Un compte : adresse, hash du mot de passe, date de confirmation | `0002_accounts.sql` |
| `identities` | B | Une identité externe (OIDC) rattachée à un compte : fournisseur et identifiant chez lui | `0002_accounts.sql` |
| `subscriptions` | B | L'abonnement d'un utilisateur à un service | `0003_subscriptions.sql` |
| `delegated_credentials` | B | Les tokens remis par un service OAuth2 pour agir au nom de l'utilisateur | `0003_subscriptions.sql` |
| `workflows` | A | Un workflow : propriétaire, nom, actif ou non | `0004_workflows.sql` |
| `workflow_nodes` | A | Un nœud : type, paramètres, place dans le workflow | `0004_workflows.sql` |
| `hook_events` | B | Une occurrence détectée par un hook, avec sa clé d'unicité | `0005_hook_events.sql` |
| `runs` | A | Une exécution d'un workflow et son état | `0006_runs.sql` |
| `run_steps` | A | L'état et les valeurs publiées de chaque nœud exécuté dans un run | `0006_runs.sql` |

La colonne « Rôle » désigne qui fait évoluer la table. Le rôle A a écrit la v1 de toutes les tables pour livrer un schéma cohérent ; chaque rôle modifie ensuite les siennes par de nouvelles migrations, sans passer par A.

S'y ajoute `schema_migrations`, le journal tenu par l'outillage : nom, empreinte et date de chaque migration appliquée.

Toutes les clés primaires sont des `uuid` générés par la base. Supprimer un compte supprime ses identités, ses abonnements, ses workflows et tout ce qui en dépend (`ON DELETE CASCADE`).

---

## 3. Ce que la base garantit

Ces règles sont des contraintes : elles tiennent même si deux requêtes se croisent, et même si le code oublie de les vérifier.

| Règle | Contrainte |
|---|---|
| Une adresse, un compte, sans tenir compte de la casse | Index unique sur `lower(email)` |
| Une identité externe ne se rattache qu'à un seul compte | `UNIQUE (provider, subject)` sur `identities` |
| Un utilisateur ne s'abonne qu'une fois à un service | `UNIQUE (user_id, service)` sur `subscriptions` |
| Un abonnement a au plus un jeu d'identifiants délégués | `subscription_id` est la clé primaire de `delegated_credentials` |
| **Une occurrence de hook n'est enregistrée qu'une fois** | `UNIQUE (workflow_id, dedup_key)` sur `hook_events` ; le hook insère avec `ON CONFLICT DO NOTHING` |
| Deux nœuds n'occupent pas la même place | `UNIQUE (workflow_id, branch, position)` sur `workflow_nodes` |
| Les paramètres d'un nœud sont un objet JSON | `CHECK (jsonb_typeof(params) = 'object')` |
| Un run ou une étape n'a qu'un état connu | `CHECK (status IN (…))` |
| L'historique d'un run survit à la modification du workflow | `run_steps.node_id` passe à `NULL` quand le nœud est supprimé ; `node_type` reste |

## 4. Ce que la base ne garantit pas

Le sujet demande que ces règles soient vérifiées **à la sauvegarde du workflow**, par le moteur. La base ne les exprime pas, volontairement :

- la structure du workflow : au plus une condition, non imbriquée, branches terminales, trigger en tête (M-A3) ;
- le contenu de `params` pour un type de nœud donné, et les key paths qui y figurent (M-A3, M-A4) ;
- l'existence du type de nœud (`workflow_nodes.type`) et du service (`subscriptions.service`) dans le registre du serveur.

**Le modèle n'encode aucun nombre maximal de nœuds.** `position` est un entier sans borne haute : un workflow à sept réactions s'enregistre comme un workflow à une réaction, ce qu'un test vérifie.

---

## 5. Décisions prises, et décisions provisoires

| Sujet | Décision en v1 | Statut |
|---|---|---|
| **Pas de table des services** | Le catalogue des services et des types de nœuds est déclaré par le code du serveur (registre, `about.json`). `service` et `type` portent l'identifiant du registre, en texte. Une table demanderait une migration à chaque nouveau nœud, ce qui contredit ENG-EXT | **Écart avec l'intitulé de M-A1**, qui cite une table « services ». À valider par l'équipe |
| **Paramètres de nœuds** | Une colonne `jsonb` par nœud, pas une table par type | Retenue ([sélection, section 4](../tech-selection/persistance.md#4-choix)) |
| **Représentation du workflow** | Une ligne par nœud, placée par `branch` (`main`, `then`, `else`) et `position`. La condition n'a pas de table à part : c'est le nœud après lequel `then` et `else` commencent | **Provisoire.** C'est la [question d'architecture de Gabin](../planning/questions-architecture.md#1-gabin--représenter-et-exécuter-un-workflow), tranchée le 07/12/2026 dans l'ADR-0002 (M-T3). Si le graphe générique l'emporte, une migration remplace `branch` et `position` |
| **Identité d'un événement** | Une clé texte par workflow, `dedup_key`, fournie par le hook | **Provisoire.** C'est la question d'architecture de Thomas, tranchée le 07/12/2026 dans l'ADR-0003 |
| **États d'un run** | `pending`, `running`, `succeeded`, `failed` | **Provisoire.** La sémantique des échecs se décide en M-T3 ; l'état « en pause » arrive avec AI-REVIEW (F-A2) |
| **Tokens OAuth** | Stockés en clair | **Provisoire et voulu.** Le dump « avant » sert de preuve à SEC-CRYPTO (M-B8) ; le chiffrement authentifié arrive en F-B1 |
| **Confirmation du compte, sessions** | Absentes du schéma | Le mécanisme n'est pas décidé ; le rôle B ajoute ses tables en M-B2 |

---

## 6. Deux rôles PostgreSQL

| Rôle | Utilisé par | Variable | Droits |
|---|---|---|---|
| Propriétaire du schéma (`POSTGRES_USER`) | Le service `migrate`, et lui seul | `MIGRATIONS_DATABASE_URL` | Tous : crée, modifie et supprime les tables |
| `area_app` | Le serveur | `DATABASE_URL` | `SELECT`, `INSERT`, `UPDATE`, `DELETE` sur les tables du schéma. Aucun droit sur le schéma, ni sur `schema_migrations` |

Une injection SQL dans le serveur ne peut donc ni supprimer une table, ni en créer une, ni réécrire le journal des migrations.

- La migration `0001_privileges.sql` crée `area_app` sans droit de connexion et lui accorde ses droits **par défaut** sur toute table créée ensuite. Les migrations suivantes n'ont aucun `GRANT` à écrire.
- La commande `migrate` lui donne ensuite le droit de se connecter, avec le mot de passe `DB_APP_PASSWORD`. Le mot de passe ne figure dans aucun fichier SQL.

---

## 7. L'outillage de migrations

Le code tient dans [`migrations.ts`](../../src/server/db/migrations.ts) (une centaine de lignes) et son point d'entrée [`migrate.ts`](../../src/server/db/migrate.ts). Il n'a qu'une dépendance : le pilote `pg`.

À chaque exécution, `migrate` :

1. prend un verrou PostgreSQL : deux exécutions simultanées s'attendent au lieu de se croiser ;
2. crée le journal `schema_migrations` s'il n'existe pas ;
3. compare l'empreinte de chaque migration déjà appliquée à celle du fichier, et **s'arrête si un fichier a été modifié après coup** ;
4. applique chaque migration manquante, dans l'ordre des noms, **dans une transaction qui contient aussi son inscription au journal**.

Si une instruction échoue, la transaction est annulée : la base reste dans l'état d'avant cette migration, et la commande s'arrête avec le nom du fichier et l'erreur de PostgreSQL.

### Pourquoi un outil écrit à la main

| Option | Pourquoi elle n'est pas retenue |
|---|---|
| Un ORM avec ses migrations (Prisma, Drizzle) | Impose sa façon d'écrire les requêtes à tout le serveur ; les index partiels et les contraintes `CHECK` passent de toute façon par du SQL écrit à la main |
| Un outil dédié (node-pg-migrate) | Fait la même chose, avec une dépendance de plus à surveiller (SEC-DEPS) et des migrations « retour » dont le projet n'a pas l'usage |
| **Fichiers SQL et un exécuteur d'une centaine de lignes** | Retenu : chaque membre écrit du SQL, le comportement se lit en entier et se montre à la défense |

Limite acceptée : il n'y a **pas de migration « retour »**. Une erreur se corrige par une nouvelle migration ; en développement, on repart d'une base vide.

---

## 8. Ajouter une migration

1. Créer un fichier dans `src/server/db/migrations/`, nommé `NNNN_sujet.sql` : le numéro suivant sur quatre chiffres, puis un nom en minuscules. Par exemple `0007_account_confirmations.sql`.
2. Y écrire du SQL PostgreSQL. Pas de `GRANT` : `area_app` reçoit ses droits automatiquement.
3. Relancer `docker compose up -d --build` : le service `migrate` l'applique.
4. Ajouter un test dans `tests/integration/db/` si la migration porte une règle (unicité, contrainte).

Règles :

- **Une migration fusionnée ne se modifie plus.** L'outillage le refuse. Pour corriger, écrire la migration suivante.
- **Pas de `BEGIN` ni de `COMMIT`** dans le fichier : l'outillage ouvre la transaction.
- **Deux membres qui prennent le même numéro** : les deux fichiers s'appliquent, par ordre alphabétique. Si l'un dépend de l'autre, renuméroter le second **avant** la fusion.
- Une migration appliquée localement depuis une branche abandonnée reste dans la base : repartir d'une base vide ([section 10](#10-rejouer-les-migrations-sur-une-base-vide)).

---

## 9. Commandes

| Besoin | Commande |
|---|---|
| Démarrer la stack, migrations comprises | `make up` |
| Voir ce que `migrate` a appliqué | `docker compose logs migrate` |
| Lister les tables | `docker compose exec db sh -c 'psql -U "$POSTGRES_USER" -d "$POSTGRES_DB" -c "\dt"'` |
| Lister les migrations appliquées | `docker compose exec db sh -c 'psql -U "$POSTGRES_USER" -d "$POSTGRES_DB" -c "TABLE schema_migrations"'` |
| Démarrer un PostgreSQL jetable pour les tests | `make test-db` |
| Lancer les tests de la base | `TEST_DATABASE_URL=postgres://postgres:test@127.0.0.1:54329/postgres npm test` |
| Appliquer les migrations hors de Compose | `MIGRATIONS_DATABASE_URL=… npm run migrate` |

**Sans `TEST_DATABASE_URL`, les tests de la base sont ignorés**, et `npm test` le signale par « skipped ». La CI doit donc fournir un PostgreSQL et cette variable (M-D2), sinon elle ne vérifie rien de ce document.

**Un fichier `.env` créé avant le 01/12/2026 au soir** n'a pas la variable `DB_APP_PASSWORD` : la recopier depuis `.env.example`.

---

## 10. Rejouer les migrations sur une base vide

Deux façons, toutes deux montrables à la défense.

**Par les tests.** Chaque test crée une base vide au nom aléatoire, y applique toutes les migrations, puis la supprime. Lancer les tests de la base rejoue donc les migrations une quinzaine de fois.

**Par Docker Compose.** Supprimer le volume de la base, puis redémarrer :

```sh
docker compose down
docker volume rm area_db-data     # le préfixe est le nom du dossier du dépôt
docker compose up -d
docker compose logs migrate
```

`docker compose down -v` fait la même chose en une commande, mais supprime aussi le volume de l'APK, qui sera reconstruit.

---

## 11. Limites

- Le serveur ouvre une connexion à la base au démarrage et s'arrête si elle est injoignable, mais **aucun endpoint ne lit ni n'écrit encore** : les comptes arrivent en M-B2, les workflows en M-A3.
- Sans `DATABASE_URL`, le serveur démarre sans base et l'écrit dans ses logs. C'est ce qui permet `npm run dev` et les tests unitaires sans PostgreSQL.
- Le mot de passe d'`area_app` est posé par une instruction `ALTER ROLE` : il apparaîtrait dans les logs de PostgreSQL si la journalisation des instructions était activée, ce qui n'est pas le cas par défaut.
- Aucune sauvegarde ni réplication : SYS-BACKUP ne fait pas partie de la sélection.
