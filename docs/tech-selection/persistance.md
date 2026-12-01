# AREA — Sélection de la persistance

> Livrable du jalon Plan (tâche P-03 de [PLANNING.md](../../ressources/PLANNING.md)), présenté à la défense du 02/12/2026 à 14 h.

| | |
|---|---|
| **Auteur** | Gabin (rôle A, moteur de workflows) |
| **Date** | 30/11/2026 |
| **Choix** | **PostgreSQL** |
| **Statut** | **Validé par l'équipe le 30/11/2026** (P-08) |
| **Preuve pratique** | Exploration de code du 01/12/2026 (M-A1) : voir la [section 6](#6-preuve-pratique) |
| **À compléter** | L'expérience de Thomas et d'Arthur sur chaque option ([section 3](#3-comparaison)) |

---

## 1. Ce que la base doit faire

Le choix se fait sur ce que le produit doit stocker, pas sur la popularité des outils.

| Donnée | Ce qu'elle exige de la base | Origine |
|---|---|---|
| Utilisateurs, identités externes, abonnements aux services | Des relations et des contraintes : une identité Google ne se rattache qu'à un seul compte | Socle, comptes et services |
| Tokens OAuth des utilisateurs | Stocker un texte chiffré par l'application ; ne rien écrire dans les logs | SEC-CRYPTO |
| Workflows et nœuds | Une chaîne ordonnée de nœuds dont les paramètres changent d'un type de nœud à l'autre | Socle, workflows |
| Runs et état de chaque nœud | Écrire l'avancement de façon atomique ; retrouver un run mis en pause après un redémarrage | Socle, AI-REVIEW |
| Événements des hooks | Garantir qu'une même occurrence n'est enregistrée qu'une fois, même si deux vérifications se chevauchent | Socle, hooks |
| Cache des appels au modèle, versions de prompts | Retrouver une entrée par sa clé | AI-NODE, AI-PROMPT |

Deux besoins pèsent plus que les autres :

- **L'unicité garantie par la base.** Le sujet interdit de traiter indéfiniment la même occurrence comme un nouvel événement. Une vérification faite seulement dans le code ne tient pas quand deux exécutions se croisent.
- **Des paramètres de nœuds variables.** Cinq services et quatre types de nœuds IA ont chacun leurs paramètres. Une table par type de nœud obligerait à modifier le schéma à chaque nouveau nœud, ce qui contredit ENG-EXT.

---

## 2. Options étudiées

| Option | Nature | Pourquoi elle est candidate |
|---|---|---|
| **PostgreSQL** | Relationnelle | Contraintes fortes et colonnes JSON dans le même moteur |
| **MariaDB / MySQL** | Relationnelle | Très répandue, simple à exploiter |
| **MongoDB** | Orientée documents | Un workflow est naturellement un document |

---

## 3. Comparaison

| Critère | PostgreSQL | MariaDB / MySQL | MongoDB |
|---|---|---|---|
| **Intégrité et relations** | Clés étrangères, contraintes, transactions | Clés étrangères, contraintes, transactions (moteur InnoDB) | Pas de clés étrangères : l'intégrité entre collections est à la charge du code |
| **Unicité des événements de hook** | Index unique, insertion qui ignore le doublon | Index unique, insertion qui ignore le doublon | Index unique |
| **Transactions sur plusieurs entités** | Oui, sans configuration | Oui, sans configuration | Oui, mais exige un replica set, même à un seul nœud |
| **Paramètres de nœuds variables** | Type `jsonb`, indexable et interrogeable | MySQL : type JSON natif. MariaDB : texte validé comme JSON | Natif : c'est le modèle de données |
| **Unicité conditionnelle** (par exemple une seule revue en attente par nœud) | Index unique partiel | Pas d'index partiel : contournement par colonne calculée | Index unique partiel |
| **Migrations de schéma** | Transactionnelles : une migration qui échoue ne laisse rien | Une migration qui échoue à mi-chemin laisse un schéma partiel | Pas de schéma imposé : l'évolution des documents se gère dans le code |
| **Reprise des runs en pause** | Verrouillage de ligne qui saute les lignes déjà prises | Disponible dans les versions récentes | Mise à jour atomique d'un document |
| **Sécurité** | Voir le tableau ci-dessous | Voir le tableau ci-dessous | Voir le tableau ci-dessous |
| **Dans Docker Compose** | Une image officielle, un conteneur | Une image officielle, un conteneur | Une image officielle, mais un replica set à initialiser pour les transactions |
| **Contrôle de santé (SYS-HEALTH)** | Commande de disponibilité fournie | Commande de disponibilité fournie | Commande de disponibilité fournie |
| **Accessibilité** | Sans objet | Sans objet | Sans objet |
| **Expérience de l'équipe** | Léo : CartePro (avec Prisma), Octopus (déploiement) ; Gabin : en projet ; Thomas, Arthur : *à compléter* | Léo : MySQL (Epytodo) ; Gabin : aucune ; Thomas, Arthur : *à compléter* | Léo : aucune ; Gabin : aucune ; Thomas, Arthur : *à compléter* |

**Accessibilité.** Aucune des trois options n'influe sur l'accessibilité des clients. Le seul lien est de stocker la langue préférée de l'utilisateur, ce que les trois permettent. Ce critère ne départage donc pas les options ; il est traité dans le document de sélection du front-end.

### Sécurité

| Point | PostgreSQL | MariaDB / MySQL | MongoDB |
|---|---|---|---|
| **Injection** | Requêtes paramétrées | Requêtes paramétrées | Pas de SQL, mais injection d'opérateurs possible si une entrée JSON est passée telle quelle dans une requête |
| **Moindre privilège** | Rôles distincts : un rôle pour les migrations, un rôle applicatif sans droit sur le schéma | Comptes et privilèges par base | Rôles par base |
| **Configuration par défaut de l'image Docker** | Refuse de démarrer sans mot de passe | Refuse de démarrer sans mot de passe, sauf option explicite | Démarre sans authentification si aucun compte n'est déclaré |
| **Connexion chiffrée** | TLS | TLS | TLS |
| **Ce que révèle un dump** | Tout ce qui est stocké en clair | Tout ce qui est stocké en clair | Tout ce qui est stocké en clair |

Sur le dernier point, **les trois options sont à égalité** : un dump logique contient les données telles que l'application les a écrites. La protection des tokens OAuth doit donc venir d'un chiffrement authentifié fait par l'application, avec une clé hors de la base. C'est l'objet de SEC-CRYPTO, quel que soit le choix.

---

## 4. Choix

**PostgreSQL.**

1. **Il couvre les deux besoins qui pèsent le plus dans le même moteur** : des contraintes d'unicité pour les hooks et les runs, et une colonne `jsonb` pour les paramètres de nœuds. Ajouter un type de nœud n'impose pas de modifier le schéma.
2. **Ses migrations sont transactionnelles.** Quatre personnes modifient le schéma en parallèle pendant sept semaines : une migration ratée ne doit pas laisser la base dans un état intermédiaire.
3. **Les index uniques partiels** expriment directement des règles comme « une seule revue en attente par nœud », sans contournement.
4. **L'image Docker est sûre par défaut** et tient dans un seul conteneur, sans étape d'initialisation.

### Alternatives écartées, pour ce projet

| Option | Pourquoi elle est écartée ici | Ce que serait le produit avec elle |
|---|---|---|
| **MariaDB / MySQL** | Très proche sur l'essentiel. Écartée sur trois écarts : migrations non transactionnelles, pas d'index partiel, type JSON moins riche côté MariaDB | Le même schéma. Les règles d'unicité conditionnelle passeraient par des colonnes calculées, et une migration ratée demanderait une reprise manuelle |
| **MongoDB** | Les workflows s'y stockeraient très bien, mais le produit est surtout fait de relations et d'invariants : comptes, identités, abonnements, tokens, événements uniques. Les transactions imposent en plus un replica set dans Docker Compose | Un workflow serait un seul document, sans migration à écrire. L'intégrité entre utilisateurs, abonnements et workflows serait vérifiée dans le code, et testée comme telle |

Aucune des deux n'est un mauvais outil. MongoDB serait un meilleur choix si le produit stockait surtout des documents indépendants ; MariaDB serait équivalent si l'équipe l'exploitait déjà.

---

## 5. Conséquences acceptées

- **Un schéma et des migrations à maintenir.** Chaque rôle écrit les migrations de ses propres tables, avec l'outillage commun livré le 01/12/2026 (M-A1).
- **La base ne valide pas le contenu des colonnes `jsonb`.** La validation des paramètres de nœuds reste faite par le moteur à la sauvegarde du workflow, ce que le sujet exige de toute façon.
- **Une seule instance, sans réplication ni sauvegarde testée.** SYS-BACKUP et SYS-K8S ne font pas partie de la sélection.
- **L'outil de migrations dépend du back-end**, tranché le 30/11/2026 (P-08). Retenu le 01/12/2026 : des fichiers SQL et un exécuteur écrit en TypeScript ([justification](../architecture/persistance.md#7-loutillage-de-migrations)).
- **Les fichiers sonores et les images d'AI-MULTIMODAL** ne sont pas couverts par ce choix. Leur stockage, en base ou sur disque, sera décidé avec leur représentation dans le modèle de données (F-D1).

---

## 6. Preuve pratique

Chaque affirmation de ce document doit pouvoir être montrée en live. L'exploration de code du 01/12/2026 (M-A1) les démontre. Les quatre dernières sont aussi des tests automatisés, dans [`tests/integration/db/schema.test.ts`](../../tests/integration/db/schema.test.ts) ; le schéma et les commandes sont décrits dans [la documentation d'architecture](../architecture/persistance.md).

| Affirmation | Comment la vérifier | Résultat |
|---|---|---|
| Les migrations se rejouent sur une base vide | Supprimer le volume, relancer `docker compose up`, constater le schéma | **Constaté le 01/12/2026.** Volume supprimé, puis `docker compose up` : le service `migrate` applique les six migrations et s'arrête avec le code 0, la base contient les neuf tables et le journal, le serveur répond sur `/health`. Un second `up` répond « schema already up to date » |
| Une migration qui échoue ne laisse rien | Introduire une erreur dans la dernière instruction d'une migration, la lancer, constater que la première instruction n'a pas été appliquée | **Constaté le 01/12/2026.** Une migration d'essai crée une table, y insère une ligne, puis lit une table absente : la commande s'arrête avec le code 1 et nomme le fichier, la table créée par la première instruction n'existe pas, le journal s'arrête à la migration précédente. Test : « ne laisse rien d'une migration dont la dernière instruction échoue » |
| Une occurrence de hook ne s'enregistre qu'une fois | Insérer deux fois le même événement, compter une seule ligne | **Constaté le 01/12/2026.** La première insertion écrit une ligne, la seconde zéro, la table en compte une. Test : « n'enregistre qu'une fois la même occurrence d'un hook » |
| Des paramètres de nœuds différents tiennent dans la même table | Enregistrer deux nœuds de types différents, relire leurs paramètres | **Constaté le 01/12/2026.** Un nœud GitHub et un nœud Telegram, aux paramètres sans champ commun, sont relus à l'identique depuis `workflow_nodes`. Test : « range dans la même table des nœuds aux paramètres différents » |
| Le rôle applicatif ne peut pas modifier le schéma | Tenter de supprimer une table avec ce rôle, constater le refus | **Constaté le 01/12/2026.** Connecté en `area_app`, `DROP TABLE users` répond « must be owner of table users » ; `ALTER TABLE`, `CREATE TABLE` et `TRUNCATE` sont refusés aussi, alors que l'insertion et la lecture passent. Test : « ne peut ni supprimer, ni modifier, ni créer une table » |

---

## 7. Limites de cette étude

- La comparaison repose sur les fonctionnalités des trois moteurs, pas sur une mesure de performance : le volume de données d'AREA ne la justifie pas.
- L'expérience de Thomas et d'Arthur reste à renseigner en section 3. Elle peut renforcer le choix, pas le fonder.
- La version de PostgreSQL est fixée dans Docker Compose : `postgres:18-alpine` (M-D1, 01/12/2026). Les preuves de la section 6 ont été constatées sur cette version seulement.
- Le serveur se connecte à la base au démarrage depuis M-A1, mais aucun endpoint ne la lit encore : les preuves portent sur le schéma et l'outillage, pas sur un parcours utilisateur.
