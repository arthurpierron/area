# AREA — client web

Application cliente pure (React + TypeScript, Vite). Aucune logique métier : tout passe par l'API du serveur.

État au 09/12/2026 : inscription, confirmation, connexion et session (M-C2), services (M-C3), liste des workflows et builder complet : étapes, key paths et condition à deux branches (M-C4 à M-C6), historique des runs (M-C7, en partie). Architecture : [`docs/architecture/web.md`](../docs/architecture/web.md). Audit : [`docs/accessibility/web-audit-intermediaire.md`](../docs/accessibility/web-audit-intermediaire.md).

## Commandes

Depuis `web/` :

| Commande | Effet |
|---|---|
| `npm ci` | Installe les dépendances |
| `npm run dev` | Serveur de développement sur http://localhost:5173, `/api` transmis au serveur sur http://localhost:8080 |
| `npm run mock` | Serveur simulé sur http://localhost:4010, généré depuis le contrat (`src/server/api/openapi.yaml`) par Prism |
| `npm run dev:mock` | Serveur de développement branché sur le serveur simulé : à lancer avec `npm run mock` dans un autre terminal |
| `npm run api:generate` | Régénère les types du client d'API (`src/api/schema.d.ts`) depuis le contrat. **À relancer après chaque modification du contrat**, et à commiter |
| `npm run lint` | Linter, règles d'accessibilité `jsx-a11y` en erreur |
| `npm run lint:a11y-demo` | **Doit échouer** : montre que le linter détecte des erreurs d'accessibilité volontaires (`a11y-demo/`) |
| `npm test` | Tests : langues, clavier, focus, audit axe-core WCAG A/AA |
| `npm run build` | Vérification des types et build de production dans `dist/` |

Avec Docker, la stack complète (base, serveur, web, build de l'APK) se lance depuis la racine du dépôt avec `docker compose up` : le web est sur http://localhost:8081 et l'APK sur http://localhost:8081/client.apk.

L'image web seule se construit et se lance aussi (`/client.apk` renvoie alors 404, car l'APK vient du service `mobile` de Compose) :

```sh
docker build -t area-web .
docker run --rm -p 8081:80 area-web   # http://localhost:8081
```

Le build de l'image lance le linter et les tests : une erreur bloque l'image.

## Écrans

| Adresse | Écran | Accès |
|---|---|---|
| `/register` | Inscription | Public |
| `/confirm?token=…` | Confirmation de l'adresse, ouverte depuis l'e-mail ; le jeton n'est envoyé qu'une fois | Public |
| `/login?next=…` | Connexion, puis retour à la page demandée | Public |
| `/services` | Catalogue lu depuis `about.json`, abonnement OAuth2, désabonnement ; affiche le résultat du retour du service (`?service=…&status=…`) | Connecté |
| `/workflows` | Liste, activation, désactivation, suppression | Connecté |
| `/workflows/new`, `/workflows/:id` | Builder | Connecté |
| `/workflows/:id/runs` | Historique des runs d'un workflow, 20 par page | Connecté |
| `/runs/:id` | Détail d'un run : étapes, données publiées, branche prise, cause d'un échec | Connecté |

## Session

`POST /auth/login` renvoie un jeton de session (7 jours). Le client le garde dans `localStorage`, pour qu'il survive à un rechargement, et l'envoie en `Authorization: Bearer` sur chaque appel (`src/api/client.ts`). Un 401 sur un appel authentifié efface la session et renvoie vers `/login`. Une connexion ou une déconnexion dans un autre onglet est suivie. Le risque XSS de ce stockage est limité par les règles ci-dessous : pas de `dangerouslySetInnerHTML`, pas de script tiers.

## Builder

Forme retenue : **une liste d'étapes**, dans l'ordre d'exécution (question d'architecture d'Arthur, voir `docs/planning/questions-architecture.md`) : le trigger, les REActions communes, puis au plus une condition et ses deux branches (« si vrai », « si faux »), chacune une liste. Chaque nœud est un `fieldset` dont les champs sont générés depuis `params` dans `about.json` (`string`, `text`, `integer`, `boolean`, `enum`).

- **Ordre** : boutons Monter et Descendre, sans glisser-déposer ; le focus suit l'étape déplacée et une zone `role="status"` annonce le changement.
- **Key paths** : sous chaque paramètre qui les accepte, une liste des clés publiées par les nœuds **exécutés avant** (dans une branche : le trigger, les étapes communes, la condition, puis les étapes précédentes de la branche). Le bouton « Insérer » place `{{noeud.cle}}` à la position du curseur. Une référence inconnue est refusée avant l'envoi.
- **Identifiants** : `trigger`, `condition` et `step_N`, attribués une fois et jamais réutilisés, pour qu'une référence reste juste quand l'ordre change.
- **Erreurs du serveur** : les chemins d'`INVALID_WORKFLOW` (`steps[1].params.body`, `condition.then[0].type`, `condition.else`…) sont affichés sur le champ concerné.

## Appels à l'API

- Le client appelle l'API sur **sa propre origine, sous `/api`** : Vite en développement et nginx dans Docker transmettent `/api/...` au serveur, sans le préfixe. Aucune configuration CORS n'est donc nécessaire côté serveur. `VITE_API_URL` permet de viser une autre adresse au build.
- Dans Compose, nginx joint le service `server`. L'image web lancée seule démarre quand même : `/api` répond alors 502.
- Le client (`src/api/client.ts`) est typé par les types générés depuis le contrat : un appel qui ne respecte pas le contrat ne compile pas.
- Les erreurs du serveur arrivent au format commun : leur `code` sert de clé de traduction (`errors.<CODE>` dans les fichiers de langue). Une erreur de validation sur `body/<champ>` est rattachée au champ concerné.
- Les limites du contrat (longueur de l'adresse et du mot de passe) sont reprises dans `src/api/limits.ts`, pour un message traduit avant l'envoi. Le serveur reste juge : à modifier avec le contrat.

## Règles à respecter

- **Aucun texte en dur** dans les composants : tout passe par `src/i18n/locales/{fr,en}.json`. Les deux fichiers doivent avoir les mêmes clés (vérifié par un test).
- **Aucun catalogue en dur** : services, Actions et REActions viennent de `about.json`.
- Pas de `dangerouslySetInnerHTML` (interdit par le linter).
- Chaque nouvel écran reçoit un test d'audit axe-core et un passage au clavier.
- Un formulaire suit le même modèle que l'inscription : libellés visibles, aide et erreur reliées au champ par `aria-describedby`, résumé des erreurs qui prend le focus après un envoi refusé, avec un lien vers chaque champ.
