# AREA — client mobile

Application cliente Android pure (React Native + TypeScript). Aucune logique métier : tout passe par l'API du serveur.

État au 01/12/2026 : tâche M-D1 — un écran, deux langues, règles d'accessibilité contrôlées.

## Commandes

Depuis `mobile/` :

| Commande | Effet |
|---|---|
| `npm ci` | Installe les dépendances |
| `npm run lint` | Linter, règles d'accessibilité `react-native-a11y` en erreur |
| `npm run lint:a11y-demo` | **Doit échouer** : montre que le linter détecte des erreurs d'accessibilité volontaires (`a11y-demo/`) |
| `npm run typecheck` | Vérification des types TypeScript |
| `npm test` | Tests : langues, rôles et libellés d'accessibilité |

## Docker et Compose

À compléter (tâche suivante).

## Règles à respecter

- **Aucun texte en dur** dans les composants : tout passe par `src/i18n/locales/{fr,en}.json`.
- **Mêmes clés fr/en** : les deux fichiers doivent avoir les mêmes clés (vérifié par un test).
- **Chaque élément interactif a un rôle et un libellé** (`accessibilityRole`, `accessibilityLabel`), contrôlé par le linter.
- **Cibles tactiles ≥ 48 dp** (voir `src/theme.ts`).
