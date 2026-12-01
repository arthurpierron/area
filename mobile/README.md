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

Depuis la racine du dépôt :

```sh
docker compose up --build
```

Le service `mobile` construit l'APK, le copie dans le volume partagé puis s'arrête avec le code 0 ; les autres services continuent de tourner.

Durées mesurées :

- premier build : environ 4 min 30 s avec les caches vides, plus environ 1 min 30 s pour télécharger la première fois l'image de build (6,5 Go) ;
- après un changement d'une ligne : environ 2 min 40 s.

L'APK pèse 19 Mo. Pour le récupérer :

- `make apk` le copie dans `./client.apk` depuis le conteneur `mobile` : il fonctionne après `make up` et jusqu'à `make down`, qui supprime les conteneurs ;
- ou depuis un téléphone sur le même réseau : `http://<IP du poste>:8081/client.apk`. Sous Windows, autorisez le port 8081 dans le pare-feu ; sous Android, autorisez l'installation depuis des sources inconnues.

Pour un émulateur x86_64, mettez `MOBILE_ABIS=arm64-v8a,x86_64` dans `.env` (par défaut : `arm64-v8a` seul).

Image seule, sans Compose (à lancer depuis `mobile/`) :

```sh
docker build -t area-mobile .
docker run --rm -v "$PWD/out:/apk" area-mobile
```

Limites :

- le dossier `ios/`, le `Gemfile` et `.bundle/` viennent du modèle React Native : ils ne sont ni pris en charge ni construits (Android uniquement) ;
- l'image de build n'existe qu'en amd64 : sur un poste arm64 (Apple Silicon), elle tourne émulée, bien plus lentement ;
- l'APK est signé avec la clé de debug publique : démonstration uniquement, pas de publication sur un store.

## Règles à respecter

- **Aucun texte en dur** dans les composants : tout passe par `src/i18n/locales/{fr,en}.json`.
- **Mêmes clés fr/en** : les deux fichiers doivent avoir les mêmes clés (vérifié par un test).
- **Chaque élément interactif a un rôle et un libellé** (`accessibilityRole`, `accessibilityLabel`), contrôlé par le linter.
- **Cibles tactiles ≥ 48 dp** (voir `src/theme.ts`).
