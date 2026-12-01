# AREA — client web

Application cliente pure (React + TypeScript, Vite). Aucune logique métier : tout passe par l'API du serveur.

État au 01/12/2026 : exploration de code (tâche M-C1) — deux écrans, deux langues, règles d'accessibilité contrôlées.

## Commandes

Depuis `web/` :

| Commande | Effet |
|---|---|
| `npm ci` | Installe les dépendances |
| `npm run dev` | Serveur de développement sur http://localhost:5173 |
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

## Règles à respecter

- **Aucun texte en dur** dans les composants : tout passe par `src/i18n/locales/{fr,en}.json`. Les deux fichiers doivent avoir les mêmes clés (vérifié par un test).
- **Aucun catalogue en dur** : services, Actions et REActions viennent de `about.json`.
- Pas de `dangerouslySetInnerHTML` (interdit par le linter).
- Chaque nouvel écran reçoit un test d'audit axe-core et un passage au clavier.
