# AREA — Sélection du back-end

> Livrable du jalon Plan (tâche P-04 de [PLANNING.md](../../ressources/PLANNING.md)), présenté à la défense du 02/12/2026 à 14 h.

| | |
|---|---|
| **Responsable** | Thomas (rôle B, authentification, services et hooks) |
| **Date** | 30/11/2026 |
| **Choix** | **Node.js avec TypeScript** |
| **Statut** | Choix **validé par l'équipe le 30/11/2026** (P-08). Texte relu et validé par Thomas |
| **Preuve pratique** | Exploration de code du 01/12/2026 (M-B1) : voir la [section 6](#6-preuve-pratique) |
| **À compléter** | L'expérience de Thomas et d'Arthur sur chaque option |

---

## 1. Ce que le serveur doit faire

| Besoin | Ce qu'il exige du back-end | Origine |
|---|---|---|
| Servir une description OpenAPI et prouver par un test qu'elle correspond à l'implémentation | Un outillage OpenAPI mûr, dans les deux sens : décrire et vérifier | Socle, contrat |
| Connexion OIDC et accès délégué OAuth2 à GitHub, Gmail et Notion | Des bibliothèques éprouvées pour ces deux protocoles | Socle, authentification |
| Détecter les Actions sans client ouvert | Des tâches de fond planifiées, surtout des appels réseau en attente | Socle, hooks |
| Cinq connecteurs et quatre types de nœuds IA derrière une interface commune | Un typage qui documente l'interface, et des SDK pour les services | ENG-EXT, features IA |
| Chiffrer les tokens au repos | Un chiffrement authentifié fiable, sans l'écrire soi-même | SEC-CRYPTO |
| Être écrit et relu par quatre personnes | Un langage que toute l'équipe peut lire | Organisation |

Le dernier point pèse lourd : les quatre rôles écrivent du code serveur. Le rôle C y écrit les commandes d'AI-EVAL et d'AI-PROMPT, le rôle D y écrit SYS-HEALTH, un connecteur et une partie d'AI-MULTIMODAL (limites et rétention des payloads).

---

## 2. Options étudiées

| Option | Pourquoi elle est candidate |
|---|---|
| **Node.js avec TypeScript** | Même langage que le client web, écosystème très large |
| **Python avec FastAPI** | Description OpenAPI produite nativement, écosystème IA le plus riche |
| **Go** | Concurrence native, binaire unique, peu de dépendances |

---

## 3. Comparaison

| Critère | Node.js + TypeScript | Python + FastAPI | Go |
|---|---|---|---|
| **Contrat OpenAPI** | Description générée depuis le code ou vérifiée contre un contrat écrit à la main, selon la bibliothèque | Description générée depuis le code : le contrat suit l'implémentation, pas l'inverse | Générateurs de code à partir d'un contrat écrit à la main |
| **OIDC et OAuth2** | Bibliothèques mûres | Bibliothèques mûres | Bibliothèques mûres |
| **Tâches de fond pour les hooks** | Entrées-sorties non bloquantes, adaptées aux appels réseau. Un calcul lourd bloque tout le serveur | Asynchrone possible ; un appel bloquant mal placé fige les autres tâches | Concurrence native, la plus solide des trois |
| **Typage** | Vérifié à la compilation seulement : les données entrantes doivent être validées par un schéma | Annotations validées à l'exécution par la bibliothèque du framework | Statique et compilé |
| **SDK des services retenus** | SDK officiels ou très répandus pour GitHub, Google, Notion, Telegram et Discord | Bonne couverture | Couverture plus mince : davantage d'appels HTTP à écrire à la main |
| **SDK des fournisseurs de modèles** | SDK officiels | SDK officiels, écosystème le plus riche | Couverture partielle |
| **Chiffrement authentifié** | Module standard du langage | Bibliothèque tierce de référence | Bibliothèque standard du langage |
| **Langage partagé avec le client web** | Oui : types issus du contrat réutilisés des deux côtés | Non | Non |
| **Image Docker** | Taille moyenne | Taille moyenne | Très petite, binaire unique |
| **Sécurité** | Voir ci-dessous | Voir ci-dessous | Voir ci-dessous |
| **Accessibilité** | Sans objet | Sans objet | Sans objet |
| **Expérience de l'équipe** | Léo : Node.js et Express (Epytodo, Horde.io), TypeScript (RogueDex) ; Gabin : en projet ; Thomas, Arthur : *à compléter* | Léo : Python sur plusieurs projets (SENSAI, MyTorch), pas FastAPI ; Gabin : Python en projet ; Thomas, Arthur : *à compléter* | Léo : aucune ; Gabin : aucune ; Thomas, Arthur : *à compléter* |

**Accessibilité.** Le serveur n'affiche rien. Son seul lien avec l'accessibilité est de renvoyer des codes d'erreur stables plutôt que des phrases, pour que les clients les traduisent et les annoncent correctement. Les trois options le permettent : ce critère ne les départage pas.

### Sécurité

| Point | Node.js + TypeScript | Python + FastAPI | Go |
|---|---|---|---|
| **Surface de dépendances** | La plus large : beaucoup de dépendances transitives, à surveiller | Intermédiaire | La plus réduite : bibliothèque standard très complète |
| **Validation des entrées** | À ajouter explicitement, par schéma | Intégrée au framework | À écrire ou à générer depuis le contrat |
| **Injection SQL** | Requêtes paramétrées | Requêtes paramétrées | Requêtes paramétrées |
| **Sûreté mémoire** | Langage à mémoire gérée | Langage à mémoire gérée | Langage à mémoire gérée |

La surface de dépendances est le point faible de Node.js. Elle est traitée par SEC-DEPS : scan bloquant à chaque contribution, dès le 02/12/2026.

---

## 4. Choix

**Node.js avec TypeScript.**

1. **Un seul langage pour le serveur et le web.** Les quatre membres écrivent du code serveur. Chaque tâche peut être relue, et reprise si besoin, par n'importe lequel d'entre eux.
2. **Des SDK pour les cinq services et pour les fournisseurs de modèles.** Le travail porte sur la logique du produit, pas sur des appels HTTP écrits à la main. C'est la posture que le sujet demande : intégrer plutôt que réécrire.
3. **Les types issus du contrat OpenAPI servent des deux côtés.** Une divergence entre le serveur et le client web se voit à la compilation.
4. **Les hooks sont des appels réseau en attente**, ce que les entrées-sorties non bloquantes gèrent bien.

**Framework : Fastify, avec `fastify-openapi-glue`**, retenu pendant l'exploration du 01/12/2026 (M-B1).

Le planning écrit le contrat avant le code (M-T1). Deux candidats ont été considérés :

| Candidat | Rapport au contrat | Conséquence |
|---|---|---|
| Framework structuré (NestJS + `@nestjs/swagger`) | La description est **générée depuis le code** : le contrat suit l'implémentation | Les clients attendent le code serveur pour connaître le contrat, ce qui va contre M-T1 |
| **Fastify + `fastify-openapi-glue`** | Les routes et leur validation sont **générées depuis `openapi.yaml`** : le code suit le contrat | Une route absente du contrat n'existe pas ; une requête hors contrat est refusée avant le code métier |

Constat de l'exploration : Fastify ne valide pas un corps de requête **absent**, même quand le contrat le déclare obligatoire. Le test l'a révélé ; un garde-fou global corrige ce cas (`src/server/app.ts`).

### Alternatives écartées, pour ce projet

| Option | Pourquoi elle est écartée ici | Ce que serait le produit avec elle |
|---|---|---|
| **Python + FastAPI** | Son principal atout, l'écosystème IA, pèse peu ici : les features IA se démontrent sur une implémentation déterministe, sans modèle. Elle ajoute un second langage, et la description OpenAPI y suit le code alors que l'équipe veut l'inverse | Une description OpenAPI toujours à jour sans effort, mais des clients qui attendent le code serveur pour connaître le contrat |
| **Go** | La meilleure option pour la concurrence et le déploiement. Écartée parce qu'elle demande d'écrire à la main plusieurs intégrations de services, et ajoute un second langage | Une image minuscule et des hooks très robustes, pour plus de code de connecteurs à écrire et à tester |

---

## 5. Conséquences acceptées

- **Valider les données à l'exécution.** Le typage de TypeScript disparaît à la compilation : chaque entrée du serveur passe par un schéma.
- **Surveiller les dépendances.** Seuil de blocage déclaré dans l'intégration continue (SEC-DEPS).
- **Ne jamais faire de calcul lourd dans le serveur.** La transcription d'un son ou la lecture d'une image (AI-MULTIMODAL) passe par un appel externe ou un processus séparé.
- **Fixer la version de Node.js** dans l'image Docker, sur une version à support long.

---

## 6. Preuve pratique

L'exploration de code du 01/12/2026 (M-B1) démontre ces affirmations ; chaque résultat a été constaté ce jour-là.

| Affirmation | Comment la vérifier | Résultat |
|---|---|---|
| Le serveur démarre dans Docker Compose et sert la description OpenAPI avec une interface navigable | `docker compose up --build`, puis ouvrir `http://localhost:8080/docs` | Vérifié le 01/12/2026 : `/health` renvoie `{"status":"ok"}`, `/docs` affiche l'interface, `/docs/json` sert la description |
| Une réponse qui s'écarte du contrat est détectée | `npm test` à la racine du dépôt : test « détecte une réponse qui s'écarte du contrat » | Vérifié le 01/12/2026 : une réponse `{"status":"up","uptime":12}` est rejetée par la vérification contre `openapi.yaml` |
| Une entrée invalide est refusée avec le format d'erreur commun | `POST /auth/register` avec un e-mail invalide, un mot de passe court et un champ inconnu | Vérifié le 01/12/2026 : réponse 400, code `VALIDATION_ERROR`, un détail par champ fautif. Un corps absent est aussi refusé, après correction |
| Aucun secret n'apparaît dans les logs | Test « n'écrit ni mot de passe, ni code OAuth, ni en-tête Authorization dans les logs » | Vérifié le 01/12/2026 : le paramètre `code` d'une URL de retour OAuth, le mot de passe et l'en-tête `Authorization` sont absents des logs |

---

## 7. Limites de cette étude

- La comparaison repose sur les caractéristiques des trois options, pas sur une mesure de performance : la charge attendue d'AREA ne la justifie pas.
- L'expérience de Thomas et d'Arthur reste à renseigner. Léo et Gabin ont déjà utilisé Node.js et Python en projet, et aucun des deux Go : pour eux, l'expérience ne départage pas les deux premières options.
