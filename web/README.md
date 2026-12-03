# AREA — client web

Application cliente pure (React + TypeScript, Vite). Aucune logique métier : tout passe par l'API du serveur.

État au 03/12/2026 : exploration de code (M-C1), puis écran d'inscription branché sur le contrat (M-C2, en partie : la connexion et la confirmation attendent leurs endpoints dans le contrat).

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
