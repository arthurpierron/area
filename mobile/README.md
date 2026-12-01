# AREA — client mobile

Application cliente Android pure (Kotlin + Jetpack Compose). Aucune logique métier : tout passera par l'API du serveur.

État au 01/12/2026 : tâche M-D1 — un écran, deux langues, règles d'accessibilité contrôlées. Le mobile est en Kotlin parce que le web et le mobile ne doivent pas utiliser le même framework ([détail](../docs/tech-selection/front-end.md#7-client-mobile)) : tout nouveau code mobile s'écrit en Kotlin avec Jetpack Compose.

## Commandes

Depuis `mobile/`, avec un JDK 17 et le SDK Android (`ANDROID_HOME`, plateforme 37, build-tools 37.0.0). Sans cela, passez par Docker (section suivante).

| Commande | Effet |
|---|---|
| `./gradlew lint` | Android Lint ; `abortOnError` activé, `ContentDescription`, `ClickableViewAccessibility`, `LabelFor` et `MissingTranslation` en erreur |
| `./gradlew lint -Pa11yDemo` | **Doit échouer** : ajoute `app/src/a11yDemo/res/layout/a11y_demo.xml` (image sans description) pour montrer que Lint détecte l'erreur |
| `./gradlew testDebugUnitTest` | Tests unitaires JVM : détection de la langue, parité des clés de `strings.xml` fr et en |
| `./gradlew assembleRelease` | APK dans `app/build/outputs/apk/release/app-release.apk` |

Le build Docker enchaîne `lint testDebugUnitTest assembleRelease` et échoue si l'un d'eux échoue.

## Docker et Compose

Depuis la racine du dépôt :

```sh
docker compose up --build
```

Le service `mobile` construit l'APK, le copie dans le volume partagé puis s'arrête avec le code 0 ; les autres services continuent de tourner. Durées et tailles mesurées : [section 7 de front-end.md](../docs/tech-selection/front-end.md#preuve-pratique-pour-le-mobile).

Pour récupérer l'APK :

- `make apk` le copie dans `./client.apk` depuis le conteneur `mobile` : il fonctionne après `make up` et jusqu'à `make down`, qui supprime les conteneurs ;
- ou depuis un téléphone sur le même réseau : `http://<IP du poste>:8081/client.apk`. Sous Windows, autorisez le port 8081 dans le pare-feu ; sous Android, autorisez l'installation depuis des sources inconnues.

Image seule, sans Compose (à lancer depuis `mobile/`) :

```sh
docker build -t area-mobile .
docker run --rm -v "$PWD/out:/apk" area-mobile
```

## Installer sur un téléphone

1. `docker compose up -d --build`
2. `docker compose cp mobile:/out/client.apk ./client.apk`
3. Envoyez `client.apk` au téléphone, ouvrez-le, autorisez l'installation depuis cette source.
4. Ouvrez l'application « AREA » : titre, texte, boutons Français / English.

## Limites

- Un seul écran ; pas encore de lien avec le serveur.
- L'APK est signé avec la clé de debug Android publique (`app/debug.keystore`, mots de passe `android`) : démonstration uniquement, pas de publication sur un store. Ce ne sont pas des secrets.
- Pas de test d'interface Compose : il exige un émulateur ou Robolectric, non ajouté ici. L'affichage et TalkBack restent à vérifier sur un téléphone.
- L'image de build n'existe qu'en amd64 : sur un poste arm64 (Apple Silicon), elle tourne émulée, plus lentement.

## Règles à respecter

- **Aucun texte en dur** dans les composables : tout passe par `app/src/main/res/values/strings.xml` (anglais) et `values-fr/strings.xml` (français).
- **Mêmes noms fr/en** : vérifié par `StringsParityTest`.
- **Chaque élément interactif a un libellé et un état** exposés à TalkBack ; Lint contrôle les vues XML.
- **Cibles tactiles ≥ 48 dp** et **valeurs de style** dans `ui/AreaTheme.kt` (`AreaTokens`), jamais en littéral dans un composable.
