# ADR-0001 — Node.js et TypeScript avec Fastify, React, Kotlin avec Jetpack Compose, PostgreSQL

| | |
|---|---|
| **Statut** | Accepté |
| **Date** | 30/11/2026 (décision P-08) ; enregistrement rédigé le 08/12/2026 |
| **Auteur** | Équipe ; rédaction Gabin, à partir des documents de sélection de Thomas, Arthur, Léo et Gabin |
| **Relu par** | À relire par Thomas, Arthur et Léo à l'atelier M-T3 du 09/12/2026 |
| **Remplace** | Rien |

## Pourquoi cet enregistrement

La stack conditionne tout le reste : qui peut relire quel code, comment le contrat OpenAPI est tenu, ce que coûte chaque connecteur. La changer après le MVP reviendrait à réécrire le produit. Le détail des comparaisons est dans les trois documents de sélection ; cet ADR en garde la décision et les raisons.

## Contexte

- Quatre membres, environ 21 jours de travail chacun, et tous écrivent du code serveur (le rôle C y écrit AI-EVAL et AI-PROMPT, le rôle D SYS-HEALTH et un connecteur).
- Le sujet exige un contrat OpenAPI vérifié contre l'implémentation, OIDC et OAuth2, des hooks sans client ouvert, un client web et un client mobile Android dans un framework différent, l'APK produit par Docker Compose, et le niveau AA du WCAG sur les deux clients.
- L'équipe a choisi d'écrire le contrat avant le code (M-T1), pour que les clients avancent sans attendre le serveur.

## Options envisagées

| Partie | Options | Document |
|---|---|---|
| Serveur | Node.js et TypeScript ; Python avec FastAPI ; Go | [back-end.md](../tech-selection/back-end.md) |
| Client web | React ; Angular ; Vue | [front-end.md](../tech-selection/front-end.md) |
| Client mobile | Kotlin avec Jetpack Compose ; Flutter ; React Native | [front-end.md, section 7](../tech-selection/front-end.md#7-client-mobile) |
| Base de données | PostgreSQL ; MariaDB ou MySQL ; MongoDB | [persistance.md](../tech-selection/persistance.md) |

## Décision

- **Serveur : Node.js et TypeScript, avec Fastify et `fastify-openapi-glue`.** Les routes et la validation des requêtes sont générées depuis `src/server/api/openapi.yaml` : une route absente du contrat n'existe pas.
- **Client web : React en application cliente pure**, avec Vite, React Router et react-i18next. Le client HTTP est typé depuis le contrat (`npm run api:generate`).
- **Client mobile : Kotlin natif avec Jetpack Compose.** Le web étant en React, la consigne « framework différent du web » écarte React Native.
- **Base : PostgreSQL**, avec des migrations SQL transactionnelles et deux rôles (propriétaire du schéma, application).

## Options rejetées, pour ce projet

| Option | Pourquoi elle est rejetée ici | Ce que serait le produit avec elle |
|---|---|---|
| Python avec FastAPI | Son atout, l'écosystème IA, pèse peu : les features IA se démontrent sur une implémentation déterministe. Second langage, et la description OpenAPI y suit le code alors que l'équipe veut l'inverse | Un contrat toujours à jour sans effort, mais des clients qui attendent le serveur pour le connaître |
| Go | Meilleure concurrence et image minuscule, mais moins de SDK de services : plus de connecteurs à écrire à la main, dans un langage que personne ne pratique | Des hooks très robustes, pour plus de code de connecteurs à écrire et tester |
| Angular, Vue | Angular : coût d'apprentissage et internationalisation par version compilée. Vue : moins de composants accessibles prêts pour le builder | Plus de cadre (Angular) ou plus de composants à écrire soi-même (Vue) |
| Flutter, React Native | Flutter : chaîne de build supplémentaire dans le conteneur et arbre d'accessibilité reconstruit. React Native : même framework que le web | Un client iOS en prime, contre un build plus long et une accessibilité à vérifier écran par écran |
| MariaDB, MongoDB | MariaDB : migrations non transactionnelles, pas d'index partiel. MongoDB : le produit est fait de relations et d'invariants | MongoDB : un workflow en un seul document, mais l'intégrité entre comptes, abonnements et workflows vérifiée dans le code |

## Conséquences acceptées

- Valider toute entrée à l'exécution par schéma : les types TypeScript disparaissent à la compilation.
- Une large surface de dépendances npm, surveillée par le scan bloquant de SEC-DEPS.
- Deux langages au total (TypeScript, Kotlin) : le client mobile ne réutilise pas les types du contrat, il les écrit à la main.
- Aucun calcul lourd dans le processus serveur (AI-MULTIMODAL passe par un appel externe).

## Vérification

- `docker compose up --build` depuis un clone neuf : `http://localhost:8080/docs` sert le contrat, `http://localhost:8081` le client web, `http://localhost:8081/client.apk` l'APK.
- `npm test` : le test « détecte une réponse qui s'écarte du contrat » échoue si une réponse sort du schéma.
