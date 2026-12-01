# AREA — Document de référence du projet

> Référence unique de l'équipe pour toute la durée du projet AREA (Epitech).
> Source de vérité : le sujet officiel (`AREA — Area of a circle`, `AREA — Additional features` v6.4.0, `AREA — Security evidence` v6.3.2). En cas de divergence entre ce document et le sujet, le sujet l'emporte et ce document est corrigé.

| | |
|---|---|
| **Équipe** | Gabin, Léo, Thomas, Arthur (M = 4) |
| **Dernière mise à jour** | 30/11/2026 |
| **Statut du document** | Sélection de features et attribution des rôles validées par l'équipe le 30/11/2026 ; les autres propositions [P] restent à valider |

**Légende des origines**, utilisée dans tout le document :

- **[S]** : exigence ou information issue du sujet.
- **[E]** : décision prise par l'équipe.
- **[P]** : proposition, à valider par l'équipe avant d'être appliquée.
- **À confirmer** : information absente du sujet et non encore fournie par l'équipe. Tous ces points sont regroupés en [section 9.2](#92-points-ouverts).

---

## Sommaire

1. [Présentation](#1-présentation)
2. [Objectifs et périmètre](#2-objectifs-et-périmètre)
3. [Contraintes et spécificités du sujet](#3-contraintes-et-spécificités-du-sujet)
4. [Technologies](#4-technologies)
5. [Features : catalogue complet](#5-features--catalogue-complet)
6. [Features retenues : comportement attendu et critères d'acceptation](#6-features-retenues--comportement-attendu-et-critères-dacceptation)
7. [Jalons et deadlines](#7-jalons-et-deadlines)
8. [Organisation](#8-organisation)
9. [Risques et points ouverts](#9-risques-et-points-ouverts)

---

## 1. Présentation

### 1.1 But du projet

**[S]** Construire une suite logicielle d'automatisation inspirée d'IFTTT et de Zapier : l'utilisateur relie entre eux des services tiers sur lesquels il possède un compte, afin qu'un événement survenu dans l'un déclenche automatiquement des tâches dans d'autres.

**[S]** AREA est un projet « parapluie » : tout ce qui a été expérimenté auparavant doit s'assembler en un seul produit cohérent. Le sujet précise que la difficulté n'est pas d'interconnecter deux API, mais d'assembler de nombreuses pièces en un produit qui tourne seul, survit à ses propres pannes et peut être transmis à quelqu'un d'autre.

### 1.2 Problème résolu

**[S]** Faire gagner un temps ou un effort réel à l'utilisateur final. Chaque workflow proposé doit répondre à un besoin concret : chaîner des services « parce que c'est possible » n'apporte aucune valeur, et la valeur d'un connecteur est le cas d'usage réel qu'il permet, pas sa présence dans un décompte.

### 1.3 Posture attendue

**[S]** L'équipe agit en **architecte logiciel** : comprendre un besoin, explorer des alternatives, prendre des décisions techniques, intégrer des composants existants, vérifier ces décisions en pratique et en défendre les conséquences. Le code écrit se concentre sur la logique métier, la « glu » entre les composants choisis. Deux pratiques guident le projet :

- **État de l'art** : explorer plusieurs options et choisir selon les exigences.
- **Proof of Concept** : construire une démo rapide pour vérifier qu'un composant ou un algorithme fonctionne comme prévu.

### 1.4 Vocabulaire

| Terme | Définition | Origine |
|---|---|---|
| **Service** | Plateforme tierce sur laquelle l'utilisateur a un compte et à laquelle il s'abonne dans le produit. | [S] |
| **Action** | Événement survenant dans un service et que le produit doit détecter (message posté, fichier ajouté, échéance qui approche…). | [S] |
| **REAction** | Tâche que le produit exécute dans un service lorsqu'un hook a détecté quelque chose. | [S] |
| **AREA** | Interconnexion d'une Action à une REAction. C'est le plus petit workflow possible. | [S] |
| **Workflow** | Chaîne de nœuds que le serveur parcourt dans l'ordre une fois l'Action détectée : une seule Action, plusieurs REActions, une condition optionnelle. | [S] |
| **Nœud** | Élément d'un workflow. Trois sortes dans le socle : *trigger* (l'Action), *reaction* (une REAction), *condition* (optionnelle, envoie l'exécution dans l'une de deux branches). | [S] |
| **Hook** | Mécanisme qui détecte les Actions et lance le workflow correspondant sans qu'un client soit ouvert. | [S] |
| **Key path** | Référence à une valeur publiée par un nœud précédent, par exemple `{{ trigger.subject }}` ou `{{ node_2.file_id }}`. | [S] |
| **Builder** | Partie de l'interface web où l'utilisateur assemble ses workflows. | [S] |
| **Serveur applicatif** | Composant qui implémente toutes les fonctionnalités et porte la logique métier. | [S] |
| **OIDC** | OpenID Connect : répond à « qui est l'utilisateur ». | [S] |
| **OAuth 2.0** | Répond à « ce que l'application est autorisée à faire au nom de l'utilisateur ». Un même fournisseur peut participer aux deux flux, qui résolvent des problèmes différents. | [S] |
| **Socle commun** | Partie du travail que tous les groupes livrent. | [S] |
| **Feature additionnelle** | Exigence choisie dans le catalogue du sujet, identifiée par un domaine (AI, ENG, SEC, SYS) et une catégorie de difficulté (1 = petite, 2 = moyenne, 3 = grande). | [S] |
| **Run** | Une exécution d'un workflow. | Terme du catalogue [S] |

---

## 2. Objectifs et périmètre

### 2.1 Ce qui est dans le projet

**[S]** Trois composants :

1. un **serveur applicatif** qui implémente toutes les fonctionnalités ;
2. un **client web** qui utilise l'application depuis un navigateur en interrogeant le serveur ;
3. un **client mobile** (Android) qui utilise l'application depuis un téléphone en interrogeant le serveur.

**[S]** Deux volets de travail :

1. le **socle commun**, obligatoire ([section 5.1](#51-socle-commun-obligatoire)) ;
2. une **sélection de features additionnelles** choisies dans le catalogue ([section 5.2](#52-catalogue-des-features-additionnelles)).

**[E]** Sélection validée par l'équipe le 30/11/2026 : 12 features additionnelles pour 20 points de difficulté ([section 5.3](#53-synthèse-de-la-sélection)).

### 2.2 Ce qui n'est pas dans le projet

| Hors périmètre | Origine |
|---|---|
| Construction ou édition de workflows depuis le mobile : le builder est **web uniquement**. Le mobile liste les workflows, les active et les désactive, et montre ce qu'ils ont fait. | [S] |
| iOS : autorisé, mais à considérer comme une quête annexe bonus. | [S] |
| Plusieurs conditions dans un workflow, conditions imbriquées, branches qui se rejoignent. | [S] |
| Évaluation de code fourni par l'utilisateur dans les substitutions de données. | [S] |
| Réécriture de composants existants : le sujet demande d'intégrer, pas de réinventer. | [S] |
| Les 12 features additionnelles non retenues ([section 5.2](#52-catalogue-des-features-additionnelles)). | [E] |

---

## 3. Contraintes et spécificités du sujet

### 3.1 Architecture exigée

- **[S]** Les clients gèrent la présentation et l'interaction. La logique et les règles métier appartiennent au serveur applicatif.
- **[S]** Le serveur sert une description **OpenAPI** de son API HTTP, accompagnée d'une interface navigable. Cette description est le **contrat** entre clients et serveur, construits en parallèle par des membres différents. Elle couvre tous les endpoints appelés par les clients, réponses d'erreur comprises. **Un test échoue lorsque l'implémentation et la description divergent.**
- **[S]** Les **frameworks full-stack sont fortement déconseillés** : une base de code unique brouille la frontière exigée entre clients et serveur et complique la répartition du travail.
- **[S]** Le client web et le client mobile **n'utilisent pas le même framework** (précision pédagogique reçue sur Teams avant la défense du jalon Plan). Le choix React pour le web et React Native pour le mobile est à faire confirmer par un examinateur le 02/12/2026 ; l'argumentaire est en [section 7 de front-end.md](../docs/tech-selection/front-end.md#consigne--un-framework-différent-pour-le-web-et-le-mobile).
- **[S]** Le client web supporte les navigateurs courants. Le client mobile cible Android et permet de **configurer l'adresse réseau du serveur**.
- **[S]** **Découverte des services** : pendant que la stack tourne, le serveur expose une description lisible par machine des Services, Actions et REActions disponibles. Elle donne assez d'informations pour que les clients découvrent identifiants, descriptions et paramètres **sans coder le catalogue en dur**. Le schéma exact relève de la modélisation du groupe : il doit être documenté, versionnable et cohérent avec ce que les clients proposent réellement.
- **[S]** Les hooks tournent de façon autonome et la logique métier est isolée derrière des abstractions (attendu du jalon final).

### 3.2 Modèle de workflow imposé

**[S]** Le socle borne le problème sans prescrire l'implémentation :

- la chaîne normale est linéaire ;
- une condition a deux successeurs ;
- il y a au plus une condition, et les conditions ne sont pas imbriquées ;
- les branches terminent le workflow et ne se rejoignent pas ;
- les workflows sans condition et les workflows à une seule réaction restent valides ;
- le moteur doit démontrer un workflow pertinent d'**au moins quatre nœuds de réaction**, sans que le modèle de données n'encode quatre comme maximum structurel ;
- la validité structurelle est vérifiée **à la sauvegarde** du workflow.

**[S]** Les décisions non spécifiées (par exemple : une branche vide est-elle valide ?) appartiennent au groupe, doivent être documentées et appliquées de manière cohérente.

### 3.3 Données entre nœuds

**[S]** Propriétés exigées, sans implémentation imposée :

- chaque type de nœud déclare les clés qu'il peut publier ;
- les références hors de cette déclaration sont rejetées à la sauvegarde ;
- les valeurs manquantes à l'exécution sont traitées de façon déterministe, selon le modèle documenté du groupe ;
- la substitution remplace des données uniquement et n'évalue jamais de code fourni par l'utilisateur.

### 3.4 Hooks

**[S]** Les hooks détectent les Actions et lancent le workflow sans client ouvert. Ils ne doivent pas traiter indéfiniment la même occurrence comme un nouvel événement. La manière d'identifier, planifier et persister les événements est une décision d'architecture à documenter et à défendre.

### 3.5 Authentification et accès délégué

- **[S]** Authentification locale par identifiant et mot de passe.
- **[S]** Authentification via un fournisseur d'identité externe en **OpenID Connect**.
- **[S]** Quand un service doit agir plus tard au nom d'un utilisateur, l'application utilise le mécanisme d'autorisation de ce service, généralement **OAuth 2.0**, et stocke les identifiants délégués nécessaires aux hooks non supervisés.
- **[S]** La liaison des identités externes aux utilisateurs locaux et le cycle de vie des identifiants délégués relèvent de la conception données et sécurité du groupe et doivent être documentés.

### 3.6 Accessibilité et internationalisation

- **[S]** Les deux clients atteignent le niveau **AA du standard WCAG**.
- **[S]** Un **rapport d'audit d'accessibilité** est commité : ce qui a été mesuré, avec quel outil, sur quels écrans, ce qui a été corrigé, ce qui ne l'a pas été et pourquoi.
- **[S]** Les deux clients sont utilisables dans **au moins deux langues** sur tout le parcours principal, de l'inscription à la création d'une AREA.

### 3.7 Construction et déploiement

- **[S]** Le produit complet se construit et se lance de façon reproductible avec **Docker Compose**. Le découpage en conteneurs est une décision du groupe : le sujet n'impose pas de reproduire l'ancien schéma à trois conteneurs.
- **[S]** La stack livrée rend le serveur et le client web joignables en local et **produit une application Android installable**. La documentation indique les commandes ainsi que les endpoints et artefacts obtenus.
- **[S]** Jalon MVP : un produit déployable de façon reproductible.
- **[S]** Jalon final : les automatisations déploient le produit **sans étape manuelle**.
- **[E]** Cible de déploiement décidée le 30/11/2026 : un VPS exécutant le même Docker Compose qu'en local, derrière un proxy HTTPS. Le fournisseur du VPS reste **à confirmer**.

### 3.8 Quotas de livraison

**[S]** La quantité est mesurée en plus de la qualité. Avec M membres, S services disponibles sur les deux clients, A Actions, R REActions et D la difficulté cumulée des features additionnelles :

| Condition du sujet | Valeur pour M = 4 |
|---|---|
| S ≥ 1 + M | **au moins 5 services** |
| Au moins la moitié des services exige un accès accordé par OAuth2 | **au moins 3 services OAuth2** pour S = 5 (la moitié de S, arrondie au supérieur) |
| A + R ≥ 2 × M + 2 | **au moins 10 Actions + REActions** |
| D ≥ 2 × M | **au moins 8 points de difficulté** |

Règles associées **[S]** :

- **Qualité avant quantité** : les Services, Actions et REActions choisis seulement pour atteindre le compte, sans usage concret, ne sont pas valorisés.
- **Le calcul se fait sur le client le moins complet** : si le web ou le mobile offre moins de fonctionnalités que l'autre, c'est lui qui sert de base.
- **Une feature inachevée ne compte pour rien**, mais ce qu'elle a appris alimente le post-mortem et la soutenance.
- **Répartir équitablement** : concentrer l'effort sur quelques membres met ces personnes et le projet en danger.

### 3.9 Documentation exigée

**[S]** Le dépôt contient :

- `README.md` : installation, exploitation et API publique ;
- `HOWTOCONTRIBUTE.md` : comment étendre les Services, Actions, REActions et nœuds de workflow.

**[S]** La documentation technique couvre aussi :

- le modèle de workflow et la sémantique des échecs ;
- le modèle de persistance et les structures de données importantes ;
- les features additionnelles retenues et **l'endroit où chaque critère d'acceptation peut être observé** ;
- les décisions d'architecture importantes : alternatives envisagées, conséquences et révisions ultérieures.

**[S]** **Défense individuelle d'architecture** : chaque membre laisse des preuves. Au jalon Plan, chacun identifie au moins une question technique significative à investiguer. Au jalon final, chacun explique une décision d'architecture à laquelle il a matériellement contribué : besoin, alternatives, preuves, décision, compromis et résultat observé. L'historique du dépôt est une preuve d'appui ; ce qui compte est de comprendre et défendre les décisions.

### 3.10 Tests et automatisation

| Exigence | Jalon | Origine |
|---|---|---|
| Des tests couvrent les comportements importants. | MVP | [S] |
| À chaque contribution, des automatisations lancent le linter, les tests et le build ; un échec est visible sur la contribution. | MVP | [S] |
| La description OpenAPI est servie et couvre les endpoints du MVP. | MVP | [S] |
| Des tests prouvent que la description OpenAPI correspond à l'implémentation. | Final | [S] |
| Des tests unitaires et fonctionnels couvrent les chemins de succès et d'échec importants. | Final | [S] |
| Les automatisations déploient le produit sans étape manuelle. | Final | [S] |

### 3.11 Règles sur les features additionnelles

- **[S]** La sélection est décidée **et justifiée** au jalon 1, peut être révisée **une seule fois** au jalon 2, puis est gelée et évaluée au jalon 3.
- **[S]** Le sujet recommande de choisir contre les faiblesses du groupe plutôt que par confort, et sur plusieurs domaines.
- **[S]** Une feature est **livrée** seulement quand **tous** ses critères d'acceptation sont observables. Une feature ambitieuse non terminée peut produire des preuves utiles pour la soutenance, mais n'apporte pas ses points.
- **[S]** Si une feature s'avère nettement plus difficile que prévu : prévenir le responsable local au plus tôt, tant que la sélection peut changer, et le mentionner dans le post-mortem.
- **[S]** Certains critères sont satisfaits par un document. Ce document doit contenir des affirmations démontrables en live : une affirmation non démontrable ne satisfait pas le critère, et un document que personne dans le groupe ne sait défendre n'est pas un livrable.
- **[S]** Les entrées du catalogue sont formulées comme des besoins client, parfois imprécis : reformuler le besoin, choisir une solution et défendre les compromis fait partie du travail.

### 3.12 Preuves de sécurité

**[S]** Pour chaque feature SEC retenue, une note de preuve courte suit la structure du sujet :

| Rubrique | Contenu attendu |
|---|---|
| **Feature** | Identifiant `SEC-…` et affirmation de sécurité démontrée. |
| **Scénario d'attaque** | Ce que l'attaquant peut faire et d'où il part, la cible ou l'actif en danger, l'action réalisée, l'impact attendu sans protection. Reproductible sans mise en place manuelle non documentée. |
| **Reproduction** | La procédure reproductible la plus courte : commande, requête, script, cas de test ou suite d'actions. Aucun identifiant, token ou donnée personnelle réels. |
| **Preuve observée** | Ce qui prouve que le scénario a été joué : réponse, résultat de test, log nettoyé, capture, trace. Une simple affirmation n'est pas une preuve. |
| **Protection** | Le mécanisme qui empêche, limite ou détecte l'attaque, et où il est implémenté. |
| **Vérification** | Le scénario rejoué contre le produit protégé, avec un résultat observable qui distingue une attaque tentée d'un scénario jamais exécuté. |
| **Limites** | Ce que la protection ne couvre pas : hypothèses et risques résiduels connus. |

**[S]** L'évaluateur peut choisir une affirmation et demander de la reproduire en live. Le raisonnement attendu est : scénario d'attaque, observation, protection, vérification, et non une liste de protections déclarées.

### 3.13 Critères d'évaluation

**[S]** Le sujet ne fournit pas de barème chiffré. Ce qu'il indique :

- la qualité **et** la quantité sont prises en compte (quotas de la [section 3.8](#38-quotas-de-livraison)) ;
- les évaluateurs peuvent vérifier **n'importe quelle affirmation en live** et demander de démontrer n'importe quelle fonctionnalité ;
- la soutenance porte sur les décisions d'architecture, les compromis, les preuves, les limites et la **compréhension individuelle** ;
- le soin visuel soutient la communication mais ne remplace pas la preuve technique ;
- un jalon est une preuve de progression, pas un contrat qui interdit le changement : une décision peut changer quand une preuve l'invalide, à condition de documenter le changement, sa raison et ses conséquences. Un plan inchangé n'est pas meilleur en soi qu'un plan révisé.

Les attendus détaillés de chaque jalon sont en [section 7](#7-jalons-et-deadlines). **À confirmer** : barème et pondération.

---

## 4. Technologies

### 4.1 Technologies et standards imposés par le sujet

| Élément | Exigence | Origine |
|---|---|---|
| Docker Compose | Construction et lancement reproductibles du produit complet. | [S] imposé |
| OpenAPI | Description de l'API HTTP servie par le serveur, avec interface navigable et test de conformité. | [S] imposé |
| API HTTP | Mode de communication entre clients et serveur. | [S] imposé |
| OpenID Connect | Authentification via un fournisseur d'identité externe. | [S] imposé |
| OAuth 2.0 | Accès délégué aux services (« généralement OAuth 2.0 ») ; au moins la moitié des services doit l'exiger. | [S] imposé |
| Android | Plateforme cible du client mobile, avec production d'une application installable. | [S] imposé |
| WCAG niveau AA | Sur les deux clients, avec rapport d'audit. | [S] imposé |
| Internationalisation | Au moins deux langues sur le parcours principal des deux clients. | [S] imposé |
| Architecture séparée clients / serveur | Frameworks full-stack fortement déconseillés. | [S] fortement recommandé |
| Intégration continue | Linter, tests et build à chaque contribution, puis déploiement automatisé. | [S] imposé (outil libre) |
| `about.json` | Nom donné par le critère ENG-EXT à la description des Actions et REActions. Le socle exige l'endpoint de découverte sans en imposer le nom. | [S] via ENG-EXT |
| `.env.example` | Exigé par SYS-SECRETS. | [S] via SYS-SECRETS |

### 4.2 Choix déjà arrêtés par l'équipe

**[E]** Décisions prises par l'équipe le 30/11/2026. Le détail des services, de leurs Actions et REActions et des AREA planifiées est dans [liste-areas.md](../docs/planning/liste-areas.md).

| Sujet | Décision |
|---|---|
| Services | GitHub, Telegram, Gmail, Notion, Discord |
| Services exigeant OAuth2 | GitHub, Gmail, Notion (3 sur 5) |
| Fournisseur OIDC | Google |
| Langues | Français et anglais |
| Cible de déploiement | VPS exécutant le même Docker Compose qu'en local, derrière un proxy HTTPS. Fournisseur **à confirmer** |
| Gestion de projet | Kanban sur GitHub Project, en itérations d'une semaine |
| Hébergement du dépôt | GitHub. Outil d'intégration continue **à confirmer** |
| Back-end | Node.js avec TypeScript. Framework **à confirmer** après l'exploration du 01/12/2026 ([document de sélection](../docs/tech-selection/back-end.md)) |
| Client web | React, en application cliente pure ([document de sélection](../docs/tech-selection/front-end.md)) |
| Client mobile | **À confirmer le 02/12/2026** au regard de la consigne « framework différent du web ». Deux versions prêtes : React Native (branche `feat/m-d1-compose-mobile`, retenu le 01/12/2026) et Kotlin natif avec Jetpack Compose (branche `feat/m-d1-kotlin-mobile`, repli, fusionnée seulement si l'examinateur refuse React + React Native) ; voir le [document de sélection](../docs/tech-selection/front-end.md#7-client-mobile) |
| Persistance | PostgreSQL ([document de sélection](../docs/tech-selection/persistance.md)) |

### 4.3 Choix libres encore ouverts

Les options ci-dessous sont des **propositions de départ [P]**, sans décision. Le jalon 1 exige trois **documents de sélection technologique** (front-end, back-end, persistance) : plusieurs technologies évaluées sur des critères pertinents **dont la sécurité**, comparaison documentée, choix final concis et justifié, appuyé par des **preuves pratiques** comme du code exploratoire. Ces tableaux ne remplacent donc pas ce travail.

#### Back-end (document de sélection exigé)

| Option | Avantages | Inconvénients |
|---|---|---|
| Node.js + TypeScript (NestJS, Fastify…) | Même langage que le web, écosystème large pour OAuth2, OIDC et les SDK de services, génération OpenAPI outillée. | Typage non garanti à l'exécution sans validation explicite, surface de dépendances importante à surveiller (SEC-DEPS). |
| Python (FastAPI…) | OpenAPI généré nativement, écosystème IA très riche pour les features AI, prototypage rapide. | Concurrence et tâches de fond à cadrer pour les hooks, performances brutes moindres. |
| Go | Binaire unique et images légères, concurrence native adaptée aux hooks, peu de dépendances. | Moins de SDK de services prêts à l'emploi, plus de code à écrire, courbe d'apprentissage si l'équipe ne le pratique pas. |

#### Front-end web (document de sélection exigé)

| Option | Avantages | Inconvénients |
|---|---|---|
| React | Écosystème très large, bibliothèques de canvas et de formulaires pour le builder, outillage d'accessibilité et d'i18n mature. | Beaucoup de choix à faire soi-même (routage, état), qualité inégale des bibliothèques tierces. |
| Vue | Prise en main rapide, structure plus guidée, i18n et routage officiels. | Écosystème plus réduit pour les composants de type éditeur de graphe. |
| Angular | Cadre complet et homogène, i18n et formulaires intégrés, TypeScript natif. | Plus lourd à apprendre et à mettre en place pour un projet de cette durée. |

À utiliser en application cliente pure : un usage full-stack de ces écosystèmes irait contre la recommandation du sujet.

#### Client mobile

| Option | Avantages | Inconvénients |
|---|---|---|
| Kotlin natif (Jetpack Compose) | Accès direct aux API d'accessibilité Android, APK simple à produire, pas de couche intermédiaire. | Aucun partage de code avec le web, compétence spécifique à acquérir. |
| Flutter | Un seul code pour Android et iOS (bonus), interface homogène, build APK scriptable. | Langage Dart à apprendre, accessibilité à vérifier écran par écran. |
| React Native | Compétences et une partie de la logique partagées avec un web React. | Chaîne de build plus fragile, dépendance à des modules natifs tiers. |

Point à vérifier dans tous les cas : la production de l'APK **depuis Docker Compose**, exigée par le sujet.

#### Persistance (document de sélection exigé)

| Option | Avantages | Inconvénients |
|---|---|---|
| PostgreSQL | Relationnel et transactionnel, contraintes d'intégrité utiles pour utilisateurs, abonnements et workflows, colonnes JSON pour les paramètres de nœuds. | Schéma et migrations à maintenir. |
| MySQL / MariaDB | Relationnel, très répandu, simple à opérer. | Support JSON et types avancés moins riches. |
| MongoDB | Documents souples adaptés à des définitions de workflows variables. | Intégrité référentielle et transactions à gérer côté application, cohérence plus difficile à défendre. |

#### Autres choix ouverts

| Sujet | Options | Remarques |
|---|---|---|
| Détection des Actions (hooks) | Interrogation périodique (polling), webhooks fournis par les services, ou combinaison des deux. | Décision d'architecture à documenter [S]. Le polling fonctionne partout mais impose de gérer la déduplication et les quotas d'API ; les webhooks sont immédiats mais exigent un serveur joignable depuis l'extérieur. |
| Intégration continue | Dépend de l'hébergeur du dépôt. | Dépôt hébergé sur GitHub **[E]**. Outil **à confirmer**. |
| Hébergement du déploiement | VPS avec Docker Compose, plateforme gérée, machine de l'école. | **[E]** VPS avec Docker Compose, décidé le 30/11/2026 ; fournisseur à confirmer. Le déploiement doit être automatisé au jalon final [S]. |
| Fournisseur de modèle (AI-NODE) | API hébergée d'un fournisseur, ou modèle local (par exemple via Ollama). | L'API hébergée est plus simple et plus performante mais payante et envoie des données à l'extérieur ; le modèle local est gratuit et privé mais exige des ressources machine. L'abstraction exigée par AI-NODE permet de changer. |
| Transcription et lecture d'image (AI-MULTIMODAL) | Modèle de transcription (type Whisper), OCR (type Tesseract), ou modèle multimodal hébergé. | Le sujet demande un son **ou** une image. Limites de taille et de durée à fixer. |
| Scan des dépendances (SEC-DEPS) | Outil natif du gestionnaire de paquets, scanner dédié (type Trivy, OWASP Dependency-Check), service de l'hébergeur du dépôt. | Doit couvrir le serveur et les deux clients. |
| Scan des secrets (SYS-SECRETS) | Scanner dédié (type Gitleaks, TruffleHog). | Doit couvrir le contenu courant **et l'historique**. |
| Audit d'accessibilité | Web : axe, Lighthouse, test au clavier et au lecteur d'écran. Android : Accessibility Scanner, TalkBack. | Le rapport doit nommer l'outil et les écrans mesurés [S]. |
| Langues | Deux langues au minimum. | **[E]** Français et anglais, décidé le 30/11/2026. |
| Gestion de projet | Méthode et outils à présenter au jalon 1 [S]. | **[E]** Kanban sur GitHub Project, en itérations d'une semaine, décidé le 30/11/2026. |

---

## 5. Features : catalogue complet

### 5.1 Socle commun (obligatoire)

Les identifiants `BASE-xx` sont une **numérotation interne [P]** pour le suivi : le sujet ne numérote pas le socle. Toutes ces features sont **obligatoires [S]** et **retenues**.

#### Comptes et authentification

| Id | Feature | Description | Type | Statut |
|---|---|---|---|---|
| BASE-01 | Création de compte | L'utilisateur crée un compte et le **confirme**. | Obligatoire | Retenue |
| BASE-02 | Authentification locale | Connexion par identifiant et mot de passe. | Obligatoire | Retenue |
| BASE-03 | Authentification OIDC | Connexion via un fournisseur d'identité externe en OpenID Connect. | Obligatoire | Retenue |
| BASE-04 | Liaison des identités | Rattachement des identités externes aux utilisateurs locaux, conçu et documenté. | Obligatoire | Retenue |

#### Services

| Id | Feature | Description | Type | Statut |
|---|---|---|---|---|
| BASE-05 | Abonnement aux services | L'utilisateur authentifié sélectionne les services sur lesquels il a un compte et s'y abonne. | Obligatoire | Retenue |
| BASE-06 | Accès délégué | Autorisation via le mécanisme du service (généralement OAuth 2.0) et stockage des identifiants délégués pour les hooks non supervisés ; cycle de vie documenté. | Obligatoire | Retenue |
| BASE-07 | Catalogue de services | Au moins 5 services, dont au moins la moitié en OAuth2, et au moins 10 Actions + REActions, disponibles sur les deux clients. Chaque service propose au moins deux composants. | Obligatoire | Retenue |
| BASE-08 | Découverte des services | Endpoint lisible par machine décrivant Services, Actions et REActions (identifiants, descriptions, paramètres), sans catalogue codé en dur côté clients. | Obligatoire | Retenue |

#### Workflows

| Id | Feature | Description | Type | Statut |
|---|---|---|---|---|
| BASE-09 | AREA | Interconnexion d'une Action à une REAction. | Obligatoire | Retenue |
| BASE-10 | Workflows | Une Action, plusieurs REActions et une condition optionnelle à deux branches, selon les règles de la [section 3.2](#32-modèle-de-workflow-imposé). | Obligatoire | Retenue |
| BASE-11 | Validation à la sauvegarde | Validité structurelle et références de key paths vérifiées à l'enregistrement. | Obligatoire | Retenue |
| BASE-12 | Données entre nœuds | Clés publiées déclarées par type de nœud, substitution par key paths, valeurs manquantes traitées de façon déterministe, aucune évaluation de code. | Obligatoire | Retenue |
| BASE-13 | Exécution automatique | Le serveur parcourt les nœuds dans l'ordre dès que l'Action est détectée. | Obligatoire | Retenue |
| BASE-14 | Hooks | Détection des Actions sans client ouvert, sans retraiter indéfiniment la même occurrence. | Obligatoire | Retenue |

#### Clients

| Id | Feature | Description | Type | Statut |
|---|---|---|---|---|
| BASE-15 | Client web | Utilisation complète de l'application depuis les navigateurs courants. | Obligatoire | Retenue |
| BASE-16 | Builder web | Interface d'assemblage des workflows (nœuds et correspondance des données), de forme libre mais justifiée : canvas, liste d'étapes, assistant par formulaires… | Obligatoire | Retenue |
| BASE-17 | Client mobile Android | Liste des workflows, activation et désactivation, affichage de ce qu'ils ont fait. | Obligatoire | Retenue |
| BASE-18 | Adresse du serveur configurable | Le client mobile permet de configurer l'adresse réseau du serveur. | Obligatoire | Retenue |
| BASE-19 | Accessibilité WCAG AA | Sur les deux clients, avec rapport d'audit commité. | Obligatoire | Retenue |
| BASE-20 | Internationalisation | Deux langues au minimum, de l'inscription à la création d'une AREA, sur les deux clients. | Obligatoire | Retenue |

#### API, construction et qualité

| Id | Feature | Description | Type | Statut |
|---|---|---|---|---|
| BASE-21 | Contrat OpenAPI | Description servie avec interface navigable, couvrant tous les endpoints appelés par les clients et leurs erreurs, avec test de conformité. | Obligatoire | Retenue |
| BASE-22 | Docker Compose | Construction et lancement reproductibles ; serveur et web joignables en local ; APK Android produit. | Obligatoire | Retenue |
| BASE-23 | Intégration et déploiement continus | Linter, tests et build à chaque contribution ; déploiement sans étape manuelle au jalon final. | Obligatoire | Retenue |
| BASE-24 | Tests | Tests unitaires et fonctionnels sur les chemins de succès et d'échec importants. | Obligatoire | Retenue |
| BASE-25 | Documentation | `README.md`, `HOWTOCONTRIBUTE.md` et documentation technique ([section 3.9](#39-documentation-exigée)). | Obligatoire | Retenue |

### 5.2 Catalogue des features additionnelles

Les 24 features du catalogue **[S]**. Catégorie : 1 = petite, 2 = moyenne, 3 = grande. Toutes sont de type **additionnelle**. La colonne Statut reflète la **sélection validée par l'équipe le 30/11/2026 [E]**.

#### Intelligence artificielle (AI)

| Id | Sujet | Cat. | Description | Statut |
|---|---|---|---|---|
| AI-NODE | Nœud IA autonome | 3 | Un modèle de langage utilisable comme nœud de workflow, sans rendre le moteur dépendant d'un fournisseur. | **Retenue** |
| AI-EVAL | Évaluation de modèle | 2 | Mesurer le comportement annoncé plutôt que de le qualifier d'intelligent. Requiert AI-NODE. | **Retenue** |
| AI-GUARD | Défense contre l'injection de prompt | 2 | Un texte externe ne doit pas piloter le modèle, et les données personnelles ne doivent pas atteindre le fournisseur. | **Retenue** |
| AI-MULTIMODAL | Entrées multimodales | 2 | Transformer des notes vocales ou des photos en texte exploitable par l'automatisation. | **Retenue** |
| AI-REVIEW | Validation humaine | 2 | Le produit prépare une réponse, une personne l'approuve, et le cas où personne ne répond est géré. | **Retenue** |
| AI-PROMPT | Versionnage des prompts | 1 | Revenir à un ancien prompt le soir même et comparer deux versions. | **Retenue** |

#### Ingénierie logicielle (ENG)

| Id | Sujet | Cat. | Description | Statut |
|---|---|---|---|---|
| ENG-ADR | Architecture decision records | 1 | Conserver les raisons des choix d'architecture importants, de façon concise. | **Retenue** |
| ENG-EXT | Connecteurs extensibles | 2 | Une nouvelle intégration ne doit pas imposer de réécrire le moteur. | **Retenue** |
| ENG-ADMIN | Espace d'administration | 2 | Administrer le produit sans ouvrir la base ni accéder aux identifiants des utilisateurs. | Non retenue |
| ENG-RETRY | Retries et idempotence | 2 | Récupérer des erreurs transitoires sans exécuter plusieurs fois le même effet de bord. | Non retenue |
| ENG-ASYNC | Exécution asynchrone | 3 | Un partenaire lent ne doit ni bloquer le produit ni faire perdre du travail (broker ou file, worker séparé). | Non retenue |
| ENG-TEMPLATES | Templates partageables | 3 | Partager une automatisation sans partager ses identifiants (export et import d'AREA). | Non retenue |

#### Sécurité (SEC)

| Id | Sujet | Cat. | Description | Statut |
|---|---|---|---|---|
| SEC-DEPS | Scan des dépendances | 1 | Rendre les dépendances vulnérables visibles et actionnables. | **Retenue** |
| SEC-CRYPTO | Chiffrement au repos | 2 | Limiter ce que révèle un dump de la base obtenu par un attaquant. | **Retenue** |
| SEC-AUTH | Durcissement de l'authentification | 2 | Empêcher l'abus du callback de connexion et les essais de mots de passe en masse. | Non retenue |
| SEC-GDPR | Conformité données personnelles | 2 | Permettre à l'utilisateur de connaître, exporter et faire supprimer ses données sans développeur. | Non retenue |
| SEC-SSRF | Protection SSRF | 2 | Empêcher les requêtes sortantes contrôlées par l'utilisateur d'atteindre des cibles internes. | Non retenue |
| SEC-THREAT | Modélisation des menaces | 3 | Expliquer une chaîne d'attaque crédible, ce qu'on observerait et ce qui l'arrête. | Non retenue |

#### Systèmes (SYS)

| Id | Sujet | Cat. | Description | Statut |
|---|---|---|---|---|
| SYS-HEALTH | Health checks | 1 | Indiquer quelle dépendance est en panne. | **Retenue** |
| SYS-SECRETS | Gestion des secrets | 1 | Prouver que les secrets ne fuient ni par le code, ni par les images, ni par les logs. | **Retenue** |
| SYS-BACKUP | Sauvegarde et restauration | 2 | Restaurer réellement une sauvegarde, pas seulement affirmer qu'elle existe. | Non retenue |
| SYS-RELEASE | Automatisation des releases | 2 | Savoir quelle version tourne et revenir à la précédente en quelques minutes. | Non retenue |
| SYS-K8S | Orchestration de conteneurs | 3 | Faire tourner le produit sur un cluster et survivre à la perte d'une instance. | Non retenue |
| SYS-OBS | Observabilité | 3 | Comprendre une exécution après coup et suivre le comportement du produit dans le temps. | Non retenue |

Dépendances signalées par le sujet **[S]** : AI-EVAL requiert AI-NODE (les deux comptent dans la sélection). ENG-RETRY ne requiert jamais ENG-ASYNC. SYS-K8S ne requiert ni SYS-HEALTH ni SYS-SECRETS. SYS-RELEASE ne requiert pas SYS-HEALTH. ENG-ADMIN renvoie vers les enregistrements d'exécution de SYS-OBS si les deux sont retenues.

### 5.3 Synthèse de la sélection

**[E]** Sélection validée par l'équipe le 30/11/2026. Règle appliquée : toutes les features IA, plus une ou deux dans chaque autre domaine, choisies pour leur rapport valeur / effort.

| Domaine | Features retenues | Points |
|---|---|---|
| AI | AI-NODE (3), AI-EVAL (2), AI-GUARD (2), AI-MULTIMODAL (2), AI-REVIEW (2), AI-PROMPT (1) | 12 |
| ENG | ENG-ADR (1), ENG-EXT (2) | 3 |
| SEC | SEC-DEPS (1), SEC-CRYPTO (2) | 3 |
| SYS | SYS-HEALTH (1), SYS-SECRETS (1) | 2 |
| **Total** | **12 features** | **D = 20** (minimum exigé : 8) |

Justification des choix hors IA **[P]** :

| Feature | Justification |
|---|---|
| ENG-ADR | Le socle exige déjà de documenter les décisions d'architecture et une défense individuelle : le surcoût est faible. |
| ENG-EXT | Six types de nœuds IA et au moins cinq services sont à ajouter : une interface de nœud commune est rentabilisée immédiatement, et `HOWTOCONTRIBUTE.md` est déjà exigé. |
| SEC-DEPS | L'intégration continue est obligatoire : ajouter un scan bloquant y coûte peu. |
| SEC-CRYPTO | Les tokens OAuth des utilisateurs sont l'actif le plus sensible que le produit stocke, et la protection se démontre simplement. |
| SYS-HEALTH | Un seul endpoint à écrire, utile au déploiement et au diagnostic pendant les démonstrations. |
| SYS-SECRETS | Presque gratuit s'il est appliqué dès le premier commit, coûteux à rattraper ensuite. |

Cette sélection représente 2,5 fois le minimum exigé : voir le risque R1 en [section 9.1](#91-risques).

---

## 6. Features retenues : comportement attendu et critères d'acceptation

### 6.1 Socle commun

Le sujet ne formule pas de critères d'acceptation numérotés pour le socle. Les critères ci-dessous **reprennent les exigences du sujet [S]** sous forme vérifiable, sans en ajouter.

#### Comptes et authentification (BASE-01 à BASE-04)

**Comportement attendu.** Un visiteur crée un compte, le confirme, puis se connecte soit par identifiant et mot de passe, soit via un fournisseur d'identité externe en OIDC.

**Critères d'acceptation.**
- Un compte peut être créé puis confirmé.
- La connexion locale par identifiant et mot de passe fonctionne.
- La connexion via un fournisseur OIDC fonctionne.
- La liaison entre identités externes et utilisateurs locaux est documentée dans la conception données et sécurité.
- Le parcours est disponible sur les deux clients et dans deux langues.

Le mécanisme de confirmation du compte n'est pas précisé par le sujet : **à confirmer** par l'équipe.

#### Services et accès délégué (BASE-05 à BASE-08)

**Comportement attendu.** L'utilisateur authentifié choisit les services sur lesquels il a un compte et s'y abonne. Pour les services qui l'exigent, il accorde l'accès via le mécanisme du service ; le produit conserve les identifiants délégués pour agir plus tard sans lui.

**Critères d'acceptation.**
- Au moins 5 services sont disponibles **sur les deux clients**, dont au moins la moitié exigent un accès accordé par OAuth2.
- Au moins 10 Actions + REActions au total, chacune adossée à un cas d'usage réel.
- Chaque service propose au moins deux composants.
- Les Services, Actions et REActions sont déclarés par le serveur et exposés aux clients.
- L'endpoint de découverte fournit identifiants, descriptions et paramètres ; son schéma est documenté, versionnable et cohérent avec ce que les clients proposent.
- Aucun client ne code le catalogue en dur.
- Le cycle de vie des identifiants délégués est documenté.

#### Workflows (BASE-09 à BASE-13)

**Comportement attendu.** L'utilisateur compose une AREA ou un workflow dans le builder web. À la sauvegarde, le serveur valide la structure et les références. Quand l'Action est détectée, le serveur parcourt les nœuds dans l'ordre ; une condition éventuelle oriente l'exécution vers l'une de deux branches.

**Critères d'acceptation.**
- Une AREA (une Action, une REAction) peut être créée et s'exécute.
- Un workflow avec une Action, plusieurs REActions et une condition peut être créé et s'exécute.
- La chaîne est linéaire ; une condition a exactement deux successeurs ; au plus une condition, jamais imbriquée ; les branches terminent le workflow sans se rejoindre.
- Les workflows sans condition et à une seule réaction sont valides.
- Un workflow pertinent d'au moins quatre nœuds de réaction est démontré, et le modèle de données n'encode pas quatre comme maximum.
- Un workflow structurellement invalide est refusé à la sauvegarde.
- Les décisions laissées au groupe (dont la validité d'une branche vide) sont documentées et appliquées de façon cohérente.
- Jalon MVP : un workflow tourne de bout en bout avec un trigger, au moins deux réactions et une condition.

#### Données entre nœuds (BASE-12)

**Comportement attendu.** Chaque nœud publie un ensemble déclaré de valeurs, que les nœuds suivants référencent par key paths.

**Critères d'acceptation.**
- Chaque type de nœud déclare les clés qu'il peut publier.
- Une référence à une clé non déclarée est rejetée à la sauvegarde.
- Une valeur manquante à l'exécution est traitée de façon déterministe, selon le modèle documenté.
- La substitution ne fait que remplacer des données et n'évalue jamais de code utilisateur.

#### Hooks (BASE-14)

**Comportement attendu.** Les hooks surveillent les services et déclenchent les workflows en l'absence de tout client.

**Critères d'acceptation.**
- Un workflow se déclenche alors qu'aucun client n'est ouvert.
- Une même occurrence n'est pas traitée indéfiniment comme un nouvel événement.
- L'identification, la planification et la persistance des événements sont documentées et défendues comme décision d'architecture.

#### Clients (BASE-15 à BASE-20)

**Comportement attendu.** Le web offre le parcours complet, builder compris. Le mobile consomme et surveille les workflows.

**Critères d'acceptation.**
- Le client web fonctionne sur les navigateurs courants.
- Le builder, de forme libre mais justifiée, permet d'éditer les nœuds et la correspondance des données entre eux.
- Le client mobile liste les workflows, les active et les désactive, et montre ce qu'ils ont fait.
- Le client mobile permet de configurer l'adresse du serveur.
- Les deux clients atteignent WCAG AA ; le rapport d'audit commité indique ce qui a été mesuré, l'outil, les écrans, les corrections faites et ce qui reste non corrigé avec la raison.
- Les deux clients sont utilisables en deux langues de l'inscription à la création d'une AREA.
- Les deux clients sont responsive, visuellement cohérents et intuitifs (attendu du jalon final).

#### API, construction et qualité (BASE-21 à BASE-25)

**Critères d'acceptation.**
- La description OpenAPI est servie avec une interface navigable et couvre tous les endpoints appelés par les clients, erreurs comprises.
- Un test échoue quand l'implémentation et la description divergent.
- `docker compose` construit et lance le produit de façon reproductible ; serveur et web sont joignables en local ; un APK installable est produit.
- La documentation indique les commandes, les endpoints et les artefacts obtenus ; la suivre permet à n'importe qui de construire et lancer le projet.
- Linter, tests et build tournent à chaque contribution et un échec est visible sur la contribution.
- Le déploiement se fait sans étape manuelle au jalon final.
- `README.md` et `HOWTOCONTRIBUTE.md` sont à jour, ainsi que la documentation technique de la [section 3.9](#39-documentation-exigée).

### 6.2 Features IA

Les critères d'acceptation sont ceux du catalogue **[S]**, traduits. Remarque de conception **[P]** : AI-REVIEW, AI-MULTIMODAL, AI-GUARD et AI-NODE ajoutent de nouvelles sortes de nœuds au-delà des trois du socle ; le modèle de workflow doit le prévoir dès le départ (lien avec ENG-EXT).

#### AI-NODE — Nœud IA autonome (cat. 3)

**Besoin client.** Utiliser un modèle de langage comme capacité de workflow sans faire dépendre tout le moteur d'un seul fournisseur.

**Comportement attendu.** Un nœud IA s'insère dans un workflow comme n'importe quel autre nœud. Il appelle un modèle à travers une abstraction qui possède deux implémentations, une réelle et une déterministe, sélectionnées par configuration.

**Critères d'acceptation.**
1. Un nœud IA participe au workflow ordinaire et au mécanisme de key paths.
2. L'accès au modèle passe par une abstraction dotée d'une implémentation réelle et d'une implémentation déterministe ; le basculement est de la configuration.
3. Les exécutions déterministes sont reproductibles sans que rien ne quitte la machine : l'évaluateur lance deux fois le même workflow et compare.
4. Le coût est borné par des contrôles documentés (quota, timeout, limites de taille), chacun démontré avec ce que voit l'utilisateur quand il est atteint.
5. Un travail identique répété est servi sans second appel sortant.
6. Un dry run expose ce qui serait demandé sans l'envoyer.
7. Au moins deux cas d'usage ont des formes d'entrée et de sortie déclarées et des user stories crédibles.
8. Les clés publiées sont déclarées par instance, et un key path vers une clé non déclarée est refusé à la sauvegarde du workflow.

#### AI-EVAL — Évaluation de modèle (cat. 2)

**Besoin client.** Mesurer le comportement annoncé au lieu de le qualifier d'intelligent.

**Comportement attendu.** Une commande calcule une métrique sur un jeu d'exemples labellisés, et des mesures datées montrent l'effet d'un changement.

**Dépendance.** Requiert AI-NODE.

**Critères d'acceptation.**
1. Un jeu labellisé commité contient au moins quinze exemples et documente comment, et par qui, les labels ont été produits.
2. Une commande reproductible calcule une métrique adaptée au cas d'usage évalué, et l'évaluateur la lance.
3. La mesure tourne contre l'implémentation déterministe, qui sert de contrôle stable.
4. Au moins deux mesures datées rendent un changement visible et identifient le modèle évalué.
5. La documentation relie le besoin client, l'implémentation, la métrique et ses limites, y compris les faiblesses du jeu labellisé.

#### AI-GUARD — Défense contre l'injection de prompt (cat. 2)

**Besoin client.** Un texte écrit hors de l'entreprise ne doit pas piloter le robot, et les noms des employés ne doivent pas atteindre le fournisseur de modèle.

**Comportement attendu.** Le nœud sépare les instructions du contenu tiers, retire des catégories définies de données personnelles avant l'envoi, puis les restaure dans la sortie. Les tentatives bloquées sont journalisées.

**Critères d'acceptation.**
1. Un corpus commité d'au moins vingt payloads d'attaque indique l'effet tenté par chacun. Une commande le fait passer dans le nœud et rapporte, par payload, que les clés déclarées sont inchangées et que l'effet ne s'est pas produit.
2. Le contenu tiers n'est jamais traité comme une instruction. L'évaluateur suit un payload jusqu'au côté de la frontière où il atterrit.
3. Les catégories de données personnelles retirées par le nœud forment une liste fixe et documentée, tenue dans la configuration du nœud.
4. Trois identifiants plantés appartenant à ces catégories sont absents de la requête sortante, que l'évaluateur lit avant son départ.
5. La sortie du nœud restaure les trois identifiants octet pour octet.
6. Les tentatives bloquées sont enregistrées avec leur date et l'AREA d'origine.
7. Tout est démontré sur une implémentation qui renvoie son entrée inchangée, sans appel de modèle. AI-NODE n'est pas requis, et une implémentation déterministe partagée avec lui compte une fois.

#### AI-MULTIMODAL — Entrées multimodales (cat. 2)

**Besoin client.** Transformer les notes vocales et les photos de l'équipe de terrain en quelque chose que l'automatisation peut lire.

**Comportement attendu.** Un nœud reçoit un son ou une image produit par un nœud précédent et publie le texte correspondant.

**Critères d'acceptation.**
1. Un nœud transforme un enregistrement sonore ou une image produit par un nœud précédent en texte publié par le mécanisme ordinaire de key paths, et un nœud ultérieur le consomme.
2. La représentation documentée des payloads non textuels correspond au modèle de données.
3. Une implémentation déterministe renvoie deux fois le même texte pour la même entrée, sans appel de modèle. AI-NODE n'est pas requis, et une implémentation déterministe partagée avec lui compte une fois.
4. Des limites de taille et de durée déclarées refusent un payload trop volumineux, avec un motif qui nomme la limite.
5. Un format non supporté est refusé au niveau du nœud et termine le run dans l'état documenté, sans faire tomber la chaîne.
6. La rétention et la localisation des payloads sont déclarées, et vérifiables quand le payload est conservé.

#### AI-REVIEW — Validation humaine (cat. 2)

**Besoin client.** Le produit peut rédiger la réponse, mais une personne l'approuve, et le client veut savoir ce qui se passe quand personne ne le fait.

**Comportement attendu.** Un nœud de revue met le run en pause jusqu'à une approbation, un rejet ou l'expiration d'un délai configurable.

**Critères d'acceptation.**
1. Un nœud de revue suspend le run, et rien de ce qui est placé après lui ne s'exécute.
2. Un run suspendu survit à un redémarrage du serveur applicatif.
3. Le client web liste les revues en attente avec la valeur produite avant elles, et une approbation reprend la chaîne.
4. Une valeur modifiée avant l'approbation est celle que reçoivent les nœuds suivants par le mécanisme ordinaire de key paths.
5. Une revue rejetée termine le run dans un état « rejeté », distinguable de « échoué ».
6. Une revue sans réponse atteint l'état terminal configuré après le délai configuré, que l'évaluateur fixe à une minute.
7. Le client mobile liste les revues en attente ; agir dessus se fait uniquement sur le web.
8. Le nœud ne fait aucun appel de modèle et se démontre sur une chaîne produisant une valeur constante. AI-NODE n'est pas requis.

#### AI-PROMPT — Versionnage des prompts (cat. 1)

**Besoin client.** Quand un changement de prompt casse le tri, retrouver l'ancien le soir même et comparer les deux.

**Comportement attendu.** Les prompts vivent hors du code, sont versionnés, sélectionnés par configuration et comparables par une commande.

**Critères d'acceptation.**
1. Chaque instruction envoyée à un modèle vit dans un artefact versionné hors du code source, avec un identifiant de version et une date.
2. La version utilisée par un nœud est de la configuration, et un rollback prend effet au run suivant sans toucher au code source.
3. Une commande exécute deux versions sur un jeu commité d'au moins dix entrées et affiche la même mesure nommée pour chacune, côte à côte.
4. La commande tourne sans modèle disponible, sur une implémentation déterministe que cette exigence porte elle-même. Ni AI-NODE ni AI-EVAL ne sont requis, et une implémentation déterministe partagée avec eux compte une fois.
5. Au moins deux comparaisons datées sont commitées avec les identifiants des versions comparées.

### 6.3 Features d'ingénierie logicielle

#### ENG-ADR — Architecture decision records (cat. 1)

**Besoin client.** Laisser les raisons des choix d'architecture importants, pas un roman.

**Comportement attendu.** Des enregistrements courts et datés, commités dans le dépôt, que tout membre sait défendre.

**Critères d'acceptation.**
1. Au moins trois ADR significatifs sont commités, dont un sur le moteur de workflows, chacun expliquant pourquoi il méritait un enregistrement.
2. Chacun donne le contexte, des alternatives réelles, la décision et les conséquences acceptées.
3. Les alternatives rejetées le sont pour ce projet, et non déclarées universellement mauvaises.
4. Les enregistrements sont datés et portent un statut ; les décisions remplacées pointent vers leur remplaçante.
5. N'importe quel membre du groupe peut dire à quoi ressemblerait le produit avec une option rejetée choisie par l'évaluateur.

#### ENG-EXT — Connecteurs extensibles (cat. 2)

**Besoin client.** Une nouvelle intégration ne doit pas imposer de réécrire le moteur.

**Comportement attendu.** Tous les nœuds respectent une interface commune et s'enregistrent au démarrage ; ajouter un nœud n'affecte que ce nœud et son enregistrement.

**Critères d'acceptation.**
1. Les implémentations de nœuds respectent une interface commune et documentée, qui couvre la validation et l'exécution.
2. Les types de nœuds s'enregistrent au démarrage, isolés de la logique d'exécution des workflows, sans chargement dynamique de code tiers.
3. L'ajout du dernier type de nœud n'a pas modifié le moteur : son commit ne touche que le nouveau nœud et son enregistrement.
4. `HOWTOCONTRIBUTE.md` contient une procédure reproductible, et un type de nœud trivial est ajouté à partir d'elle **pendant la soutenance**.
5. Une nouvelle Action ou REAction apparaît dans `about.json` sans second catalogue codé en dur ni changement de la forme du payload.

### 6.4 Features de sécurité

Chaque feature SEC s'accompagne d'une note de preuve au format de la [section 3.12](#312-preuves-de-sécurité).

#### SEC-DEPS — Scan des dépendances (cat. 1)

**Besoin client.** Montrer que les dépendances vulnérables deviennent visibles et actionnables.

**Comportement attendu.** Un scan automatique analyse les dépendances du serveur et des deux clients et bloque les contributions au-delà d'un seuil de sévérité.

**Critères d'acceptation.**
1. Le scan de vulnérabilités des dépendances tourne automatiquement à chaque contribution, sur le serveur et les deux clients, via un pipeline, un hook de commit ou une tâche planifiée.
2. Un seuil de sévérité déclaré bloque les contributions, ce qui est montré dans l'historique des automatisations ou provoqué en live avec une dépendance connue comme vulnérable.
3. Le rapport courant est consultable, et le groupe explique sa vulnérabilité ouverte la plus grave.
4. Les vulnérabilités acceptées consignent leur justification et les mesures compensatoires.
5. Le groupe explique comment une vulnérabilité nouvellement divulguée parvient à son attention.

#### SEC-CRYPTO — Chiffrement au repos (cat. 2)

**Besoin client.** Supposer qu'un attaquant obtient la base de données et limiter ce que le dump révèle.

**Comportement attendu.** Les tokens tiers sont chiffrés en base avec un chiffrement authentifié ; la clé vit ailleurs ; toute altération est détectée.

**Critères d'acceptation.**
1. Le groupe montre ce qu'un dump de la base exposait avant le chiffrement et identifie les données sensibles.
2. Les tokens tiers sont chiffrés au repos avec un chiffrement authentifié, et l'évaluateur lit du texte chiffré dans la base.
3. La clé vit hors du code source, du dépôt et de la base de données, et son provisionnement est documenté.
4. Aucun token, en clair ou chiffré, n'apparaît dans les logs d'un run complet d'AREA.
5. La rotation de clé est documentée, y compris le sort des données chiffrées avec la clé précédente.
6. Un token altéré est détecté et refusé quand l'évaluateur modifie un octet.

### 6.5 Features systèmes

#### SYS-HEALTH — Health checks (cat. 1)

**Besoin client.** Savoir quelle dépendance est en panne.

**Comportement attendu.** Un endpoint HTTP de santé rapporte l'état de chaque dépendance séparément et répond vite même en cas de panne.

**Critères d'acceptation.**
1. Un endpoint HTTP de santé, lisible par machine, rapporte chaque dépendance séparément : au minimum la base de données, les fournisseurs d'authentification tiers et ce qui exécute les hooks.
2. La défaillance d'une dépendance requise fait passer la réponse en statut d'échec.
3. L'évaluateur arrête le conteneur de base de données et la voit identifiée.
4. Les vérifications sont bornées : l'endpoint répond en moins d'une seconde même quand une dépendance est injoignable.
5. Aucun secret, chaîne de connexion ou stack trace n'est exposé.

#### SYS-SECRETS — Gestion des secrets (cat. 1)

**Besoin client.** Prouver que les secrets ne fuient ni par le code source, ni par les images, ni par les logs.

**Comportement attendu.** Aucun secret n'est commité, les conteneurs reçoivent leurs secrets par l'environnement, et un clone neuf démarre à partir du seul fichier d'exemple.

**Critères d'acceptation.**
1. Le scan de secrets sur le contenu courant et sur l'historique est propre, ou chaque secret historique est documenté comme révoqué, preuve à l'appui.
2. Un `.env.example` complet documente chaque variable requise avec une description et une valeur fictive inoffensive.
3. Un clone neuf configuré à partir du fichier d'exemple démarre un produit fonctionnel, et l'évaluateur le fait.
4. Les secrets parviennent aux conteneurs par l'environnement ou par un mécanisme de secrets d'orchestrateur, jamais par des fichiers commités ou des images construites.
5. Aucun secret n'apparaît dans les logs d'un service, et l'évaluateur fait un grep sur un run complet.

---

## 7. Jalons et deadlines

### 7.1 Dates du sujet

Le sujet exprime les échéances **relativement au début du projet (J0)** et ne donne pas de date pour le jalon final. **À confirmer** : la date de J0, donc toutes les dates calendaires ci-dessous.

| Jalon | Échéance [S] | Date calendaire |
|---|---|---|
| 1 — Plan | Une semaine après le début du projet (J0 + 7 jours) | À confirmer |
| 2 — Minimum Viable Product | Quatre semaines après le début du projet (J0 + 28 jours) | À confirmer |
| 3 — Final Product | Non précisée par le sujet | À confirmer |
| Soutenances et points de suivi | Non précisés par le sujet | À confirmer |

### 7.2 Jalon 1 — Plan

**Objectif [S].** Transformer l'incertitude en décisions investiguées, sans chercher à tout prédire. Prouver que l'équipe sait ce qu'elle va construire, comment, quand et qui. Expérimenter plusieurs stacks et discuter de plusieurs méthodes de gestion de projet avant de choisir.

**Livrables [S].**
- Trois **documents de sélection technologique** : front-end, back-end, persistance (exigences en [section 4.3](#43-choix-libres-encore-ouverts)).
- La **sélection des features additionnelles**, avec sa justification d'apprentissage et le responsable de chaque feature.
- La **question d'architecture significative** identifiée par chaque membre.
- Un **découpage en tâches** de tout le projet : chaque tâche est actionnable, planifiée, assignée, avec ses dépendances.
- La **méthode de gestion de projet** et les **outils** choisis.

**Attendus [S].**
- Les grandes lignes du projet sont comprises.
- Chaque membre a participé à l'exploration.
- Les choix (stack, méthodes, outils, features) sont justifiés de façon professionnelle.
- Le plan couvre le socle commun, les features retenues, la documentation, la vérification et l'échéance du MVP.

### 7.3 Jalon 2 — Minimum Viable Product

**Objectif [S].** Construire et déployer un MVP fonctionnel : périmètre minimal, mais utilisable de bout en bout. Il n'a pas besoin d'être beau.

**Livrables [S].**
- Un produit **déployable de façon reproductible**.
- Un **workflow de bout en bout** : un trigger, au moins deux réactions et une condition.
- Une première **documentation technique** de l'architecture centrale.
- Un **plan mis à jour** et une analyse écrite des changements significatifs.
- Une **progression observable sur au moins un tiers des points de catalogue retenus** : avec D = 20, au moins **7 points**.
- En option, une **sélection de features mise à jour** : c'est la dernière occasion de la modifier.

**Attendus [S].**
- Des tests couvrent les comportements importants.
- À chaque contribution, linter, tests et build tournent, et un échec est visible sur la contribution.
- La description OpenAPI est servie et couvre les endpoints du MVP.
- Chaque membre explique sa propre contribution ; l'historique du dépôt appuie l'explication sans la remplacer.
- Les changements de plan sont attendus : en expliquer la preuve déclenchante et le coût.
- Plusieurs features retenues sont assez avancées pour être observées et démontrées, et non simplement commencées.

### 7.4 Jalon 3 — Final Product

**Objectif [S].** Clore le projet : un produit fini, la documentation qui permet à quelqu'un d'autre de le reprendre, et un regard honnête sur le travail accompli.

**Livrables [S].**
- Un **produit complet et fonctionnel**, incluant **toutes** les features additionnelles retenues.
- Une **documentation à jour**, dont `README.md` et `HOWTOCONTRIBUTE.md`.
- Un **rapport d'audit d'accessibilité** honnête pour les deux clients : méthode, outils et constats.
- Les **artefacts de planification finaux**, qui reflètent ce qui s'est réellement passé.
- Un **post-mortem** : ce qui a réussi, échoué, changé, quelles preuves ont fait changer d'avis, ce qui serait fait différemment, leçons des expériences ratées comprises.
- Une **présentation** avec démonstration en live et défense technique.

**Attendus [S].**
- Suivre la documentation permet à n'importe qui de construire et lancer le projet.
- Les choix d'architecture, de persistance et de structures de données sont justifiés.
- Les hooks tournent de façon autonome et la logique métier est isolée derrière des abstractions.
- Les deux clients sont responsive, visuellement cohérents et intuitifs.
- Les deux clients respectent WCAG AA et les exigences d'internationalisation.
- Chaque critère d'acceptation des features additionnelles est observable.
- Les preuves des features de sécurité suivent le modèle fourni.
- Des tests prouvent que la description OpenAPI correspond à l'implémentation.
- Les tests unitaires et fonctionnels couvrent les chemins de succès et d'échec importants.
- Les automatisations lancent linter, tests et build à chaque contribution et déploient sans étape manuelle.
- La présentation communique clairement le produit et son contexte.
- Un workflow pertinent d'au moins quatre nœuds de réaction est démontré et expliqué.
- Le soin visuel soutient la communication sans remplacer la preuve technique.
- La défense porte sur les décisions d'architecture, les compromis, les preuves, les limites et la compréhension individuelle.

**Conseil du sujet [S].** Conserver un enregistrement de secours pour les démonstrations qui dépendent de services tiers peu fiables.

### 7.5 Planning indicatif

**[P]** Planning relatif à J0, à convertir en dates dès que J0 et la date du jalon final sont confirmés. La durée de la phase 3 est inconnue : elle est donc présentée en blocs ordonnés.

| Période | Objectifs | Sortie |
|---|---|---|
| **Semaine 1** (J0 → J0+7) | Lecture commune du sujet ; POC back-end, front-end et persistance ; validation de la sélection et des responsables ; question d'architecture par membre ; découpage en tâches ; méthode et outils. Dépôt initialisé avec scan de secrets, `.env.example` et CI minimale. | **Jalon 1** |
| **Semaine 2** | Squelette Docker Compose ; modèle de données ; authentification locale ; contrat OpenAPI des premiers endpoints ; interface de nœud commune (ENG-EXT) ; premiers écrans web et mobile ; SYS-HEALTH ; SEC-DEPS dans la CI ; premiers ADR. | Stack qui démarre de bout en bout |
| **Semaine 3** | Moteur de workflows (chaîne linéaire, condition, key paths, validation) ; OIDC ; premier service OAuth2 ; hooks avec déduplication ; builder web ; liste des workflows sur mobile ; abstraction modèle et implémentation déterministe d'AI-NODE. | Première AREA exécutée |
| **Semaine 4** (→ J0+28) | Workflow trigger + 2 réactions + condition de bout en bout ; déploiement reproductible ; tests des comportements importants ; documentation de l'architecture centrale ; plan mis à jour ; décision sur la révision de la sélection. | **Jalon 2** |
| **Phase 3, bloc A** | Services restants jusqu'aux quotas ; AI-NODE complet (quotas, cache, dry run) ; SEC-CRYPTO ; AI-PROMPT. | Quotas atteints sur les deux clients |
| **Phase 3, bloc B** | AI-GUARD, AI-MULTIMODAL, AI-REVIEW (web et mobile) ; AI-EVAL avec ses deux mesures datées ; tests de conformité OpenAPI. | Toutes les features observables |
| **Phase 3, bloc C** | Audit d'accessibilité et corrections ; internationalisation complète ; déploiement automatisé ; notes de preuve SEC ; documentation finale. | Produit gelé |
| **Phase 3, bloc D** | Répétition de la démonstration et de l'ajout d'un nœud en live ; enregistrement de secours ; post-mortem ; présentation. | **Jalon 3** |

**[P]** Cible de progression observable au jalon 2 (7 points requis) : AI-NODE partiel (3), ENG-EXT (2), SYS-HEALTH (1), SYS-SECRETS (1), SEC-DEPS (1), ENG-ADR (1), soit 9 points engagés. Les mesures datées d'AI-EVAL et les comparaisons datées d'AI-PROMPT sont à étaler dans le temps : elles ne peuvent pas être produites la veille du rendu.

---

## 8. Organisation

### 8.1 Répartition des rôles

**[E] Attribution décidée par l'équipe le 30/11/2026.** Le responsable de chaque feature est détaillé dans [selection-features.md](../docs/planning/selection-features.md). Le découpage suit la frontière exigée par le sujet entre serveur et clients, avec le contrat OpenAPI comme interface entre les périmètres.

| Rôle | Membre | Périmètre socle | Features additionnelles pilotées | Points |
|---|---|---|---|---|
| **A — Moteur de workflows** | Gabin | Modèle de données des workflows, validation à la sauvegarde, key paths, exécution, états des runs, persistance. | AI-NODE (3), ENG-EXT (2) | 5 |
| **B — Authentification, services et hooks** | Thomas | Comptes, authentification locale et OIDC, OAuth2, stockage des identifiants délégués, connecteurs de services, hooks et déduplication, endpoint de découverte. | AI-GUARD (2), SEC-CRYPTO (2), référent ENG-ADR (1) | 5 |
| **C — Client web** | Arthur | Application web, builder, parcours d'inscription et d'abonnement, internationalisation et accessibilité web. | AI-REVIEW (2), AI-EVAL (2), AI-PROMPT (1) | 5 |
| **D — Client mobile et plateforme** | Léo | Application Android, internationalisation et accessibilité mobile, Docker Compose, CI/CD, déploiement, production de l'APK. | AI-MULTIMODAL (2), SEC-DEPS (1), SYS-HEALTH (1), SYS-SECRETS (1) | 5 |

**[P]** Deux ajustements de périmètre sont proposés par la planification, pour équilibrer la charge : l'endpoint de découverte passe au rôle A et le cinquième connecteur au rôle D. Voir [PLANNING.md, section 2.6](PLANNING.md#26-écarts-avec-projectmd).

Principes associés **[P]** :

- **Piloter n'est pas tout faire.** Le pilote d'une feature répond de ses critères d'acceptation et de l'endroit où ils s'observent, mais plusieurs features traversent les périmètres : AI-REVIEW touche le moteur, le web et le mobile.
- **Contrat OpenAPI partagé.** Toute modification d'endpoint passe par la description, relue par un membre côté serveur et un membre côté client.
- **Responsabilités transverses.** La documentation, les tests et la préparation de la soutenance concernent les quatre membres. ENG-ADR exige que chacun sache défendre les décisions, et le sujet exige une défense d'architecture individuelle.
- **Charge à réévaluer au jalon 2**, en même temps que la sélection.

### 8.2 Conventions de travail

**[P] Propositions à valider.**

**Branches**
- `main` est protégée et toujours déployable ; aucun push direct.
- Une branche courte par tâche : `feat/<id>-<sujet>`, `fix/<sujet>`, `docs/<sujet>`, `chore/<sujet>`, où `<id>` est l'identifiant de la feature (`base-14`, `ai-node`…).

**Commits**
- Format Conventional Commits : `type(périmètre): description` avec `feat`, `fix`, `docs`, `test`, `refactor`, `chore`, `ci`.
- Un commit correspond à un changement cohérent. ENG-EXT exige que le commit d'un nouveau nœud ne touche que ce nœud et son enregistrement : le découpage des commits est donc un critère d'acceptation.
- Aucun secret dans un commit (SYS-SECRETS porte aussi sur l'historique).

**Revues**
- Toute modification passe par une pull request reliée à une tâche.
- Au moins une approbation d'un autre membre, et une CI verte (linter, tests, build, scan de dépendances) avant fusion.
- La description de la PR indique quels critères d'acceptation elle fait avancer et comment les observer.

**Définition de « terminé »**
- Le code est fusionné et testé.
- La description OpenAPI est à jour si un endpoint change.
- La documentation concernée est à jour.
- Pour une feature additionnelle : chaque critère est observable et son emplacement est noté dans la documentation technique.
- Pour une feature SEC : la note de preuve est rédigée et rejouée.

**Arborescence documentaire suggérée**

```
README.md
HOWTOCONTRIBUTE.md
PROJECT.md
.env.example
docs/
  tech-selection/      # front-end, back-end, persistance (jalon 1)
  adr/                 # ENG-ADR
  architecture/        # modèle de workflow, persistance, sémantique des échecs
  features/            # où observer chaque critère d'acceptation
  security-evidence/   # SEC-DEPS, SEC-CRYPTO
  accessibility/       # rapport d'audit
  ai/                  # jeux labellisés, corpus d'attaques, mesures datées
  planning/            # plans successifs, post-mortem
```

### 8.3 Outils de suivi

| Besoin | Outil | Statut |
|---|---|---|
| Hébergement du dépôt et CI | GitHub ; outil de CI à confirmer | [E] pour le dépôt |
| Suivi des tâches (tableau, assignation, dépendances, échéances) | GitHub Project | [E] décidé le 30/11/2026 |
| Méthode de gestion de projet | Kanban, en itérations d'une semaine | [E] décidé le 30/11/2026 |
| Communication d'équipe | À confirmer | À confirmer |
| Rythme des points d'équipe | Proposition : un point hebdomadaire et une revue avant chaque jalon | [P] |

---

## 9. Risques et points ouverts

### 9.1 Risques

| Id | Risque | Impact | Parade proposée [P] |
|---|---|---|---|
| R1 | **Sélection très au-dessus du minimum** : D = 20 pour 8 exigés, alors qu'une feature dont un seul critère manque ne rapporte rien et que le jalon final exige toutes les features retenues. | Élevé | Suivre l'avancement critère par critère ; décider au jalon 2, seule occasion de révision, ce qui est conservé. Une réduction toucherait probablement des features IA et remettrait en cause la règle « toutes les IA » : décision d'équipe à préparer. |
| R2 | **AI-NODE (cat. 3) est le socle d'AI-EVAL** et sert de référence aux autres nœuds IA. Un retard se propage. | Élevé | Livrer l'abstraction et l'implémentation déterministe dès la semaine 3 ; les autres features IA sont démontrables sans modèle réel. |
| R3 | **Preuves datées** : AI-EVAL et AI-PROMPT exigent au moins deux mesures ou comparaisons datées. | Moyen | Produire la première mesure tôt et la seconde après un changement réel. |
| R4 | **Dépendance aux services tiers** : quotas d'API, indisponibilités, démarches de création et de validation des applications OAuth chez certains fournisseurs. | Élevé | Choisir des services réellement utilisés par l'équipe, créer les applications OAuth dès la semaine 1, garder un enregistrement de secours des démonstrations [S]. |
| R5 | **Client le moins complet** : les quotas se calculent sur lui, et le mobile risque de prendre du retard. | Moyen | Vérifier à chaque ajout de service qu'il est disponible sur les deux clients grâce à l'endpoint de découverte. |
| R6 | **Dérive du contrat OpenAPI** entre serveur et clients développés en parallèle. | Moyen | Mettre en place le test de conformité avant le jalon 2 plutôt qu'au jalon final. |
| R7 | **Production de l'APK via Docker Compose** : build long et fragile. | Moyen | En faire un POC dès la semaine 1. |
| R8 | **Accessibilité et internationalisation traitées en fin de projet**, donc coûteuses à corriger. | Moyen | Intégrer i18n et règles d'accessibilité dès les premiers écrans ; auditer à mi-parcours. |
| R9 | **Hooks** : déclenchements en double ou manqués. | Élevé | Trancher tôt l'identification des événements et la tester avec des occurrences rejouées. |
| R10 | **Secrets dans l'historique** : un seul commit fautif oblige à révoquer et documenter. | Moyen | Scan de secrets en pre-commit et en CI dès le premier jour. |
| R11 | **Coût et confidentialité du modèle de langage**. | Moyen | Quotas d'AI-NODE, implémentation déterministe pour les tests, choix du fournisseur documenté. |
| R12 | **Document non défendable** : un livrable documentaire que personne ne sait démontrer ne compte pas. | Moyen | Faire relire et rejouer chaque document par un membre qui ne l'a pas écrit. |
| R13 | **Charge concentrée sur quelques membres**, signalée par le sujet comme un danger. | Moyen | Suivre la répartition à chaque point hebdomadaire. |
| R14 | **Disponibilité des membres** sur la durée du projet. | À confirmer | À confirmer. |

### 9.2 Points ouverts

**Informations à confirmer**

| # | Point | Qui peut répondre |
|---|---|---|
| 1 | Date de début du projet (J0), donc dates des jalons 1 et 2. | Équipe / pédagogie |
| 2 | Date du jalon 3 et format de la soutenance. | Pédagogie |
| 3 | Dates des soutenances et points de suivi hors sujet. | Pédagogie |
| 4 | Barème et pondération de l'évaluation. | Pédagogie |
| 5 | ~~Choix techniques déjà arrêtés : stack, hébergement, outils.~~ Voir la [section 4.2](#42-choix-déjà-arrêtés-par-léquipe). Restent : framework back-end, technologie mobile, outil de CI, fournisseur du VPS. | Équipe |
| 6 | ~~Hébergeur du dépôt~~ : GitHub. Outil de CI : encore à confirmer. | Équipe |
| 7 | ~~Cible de déploiement.~~ VPS avec Docker Compose, décidé le 30/11/2026. Fournisseur encore à confirmer. | Équipe |
| 8 | ~~Méthode de gestion de projet et outil de suivi.~~ Kanban sur GitHub Project, décidé le 30/11/2026. | Équipe |
| 9 | ~~Attribution des rôles et des responsables de features.~~ Fait le 30/11/2026 ([section 8.1](#81-répartition-des-rôles)). | Équipe |
| 10 | Disponibilité de chaque membre. | Équipe |
| 11 | Version du sujet principal (illisible sur le PDF fourni). | Pédagogie |

**Décisions que le sujet laisse au groupe**

| # | Décision | Échéance conseillée [P] |
|---|---|---|
| 12 | ~~Validation de la sélection de features ([section 5.3](#53-synthèse-de-la-sélection)).~~ Fait le 30/11/2026. Sa justification d'apprentissage est en brouillon, à relire par chaque membre. | Jalon 1 |
| 13 | ~~Stack back-end, front-end, persistance et client mobile.~~ Décidé le 30/11/2026 : Node.js avec TypeScript, React, PostgreSQL ; mobile en React Native, à confirmer le 01/12/2026. | Jalon 1 |
| 14 | ~~Liste des services, Actions et REActions, avec le cas d'usage réel de chacun.~~ Fait le 30/11/2026 : [liste-areas.md](../docs/planning/liste-areas.md). | Jalon 1 |
| 15 | ~~Fournisseur d'identité OIDC.~~ Google, décidé le 30/11/2026. | Jalon 1 |
| 16 | ~~Les deux langues supportées.~~ Français et anglais, décidé le 30/11/2026. | Jalon 1 |
| 17 | Question d'architecture de chaque membre. | Jalon 1 |
| 18 | Forme du builder (canvas, liste d'étapes, assistant) et sa justification. | Semaine 2 |
| 19 | Découpage en conteneurs. | Semaine 2 |
| 20 | Mécanisme de confirmation de compte. | Semaine 2 |
| 21 | Liaison des identités externes aux comptes locaux et cycle de vie des identifiants délégués. | Semaine 2 |
| 22 | Schéma de l'endpoint de découverte (`about.json`). | Semaine 2 |
| 23 | Validité d'une branche vide et autres cas non spécifiés du modèle de workflow. | Semaine 3 |
| 24 | Traitement des valeurs manquantes à l'exécution. | Semaine 3 |
| 25 | Sémantique des échecs : que devient un run quand un nœud échoue. | Semaine 3 |
| 26 | Identification, planification et persistance des événements des hooks. | Semaine 3 |
| 27 | Intégration des nœuds de revue, multimodal, garde et IA dans le modèle de workflow. | Semaine 3 |
| 28 | Fournisseur de modèle de langage et modalité retenue pour AI-MULTIMODAL (son ou image). | Avant le jalon 2 |
| 29 | Cas d'usage d'AI-NODE (deux au minimum) et métrique d'AI-EVAL. | Avant le jalon 2 |
| 30 | Maintien ou révision de la sélection. | Jalon 2 |

**Questions à poser au responsable local**

| # | Question |
|---|---|
| 31 | Une feature retenue mais non livrée au jalon final est-elle pénalisée au-delà de la perte de ses points ? |
| 32 | Que signifie exactement « une implémentation déterministe partagée compte une fois » dans AI-GUARD, AI-MULTIMODAL et AI-PROMPT ? |
| 33 | « Chaque service offre au moins deux composants » : faut-il au moins une Action **et** une REAction par service, ou deux composants quelconques ? |
| 34 | Le nom `about.json` est-il imposé pour l'endpoint de découverte, ou seulement cité par ENG-EXT ? |
| 35 | Comment se compte « la moitié des services en OAuth2 » lorsque S est impair ? |
