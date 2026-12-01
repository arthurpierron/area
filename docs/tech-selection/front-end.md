# AREA — Sélection du front-end

> Livrable du jalon Plan (tâche P-05 de [PLANNING.md](../../ressources/PLANNING.md)), présenté à la défense du 02/12/2026 à 14 h.

| | |
|---|---|
| **Responsables** | Arthur (rôle C, client web) ; Léo pour la partie mobile (rôle D) |
| **Date** | 30/11/2026 |
| **Choix web** | **React, en application cliente pure** |
| **Choix mobile** | **Kotlin natif avec Jetpack Compose**, bascule du 01/12/2026 : la consigne « framework différent du web » exclut React Native à côté de React. Cette branche porte la version Kotlin ; la version React Native est conservée sur la branche `feat/m-d1-compose-mobile` et ses mesures restent en [section 7](#7-client-mobile) à titre d'historique |
| **Statut** | Choix **validés par l'équipe le 30/11/2026** (P-08). Texte préparé pour Arthur et Léo, **à relire et à corriger par eux** |
| **Preuve pratique** | Explorations de code du 01/12/2026 (M-C1, M-D1) |
| **À compléter** | L'expérience de l'équipe sur chaque option |

---

## 1. Ce que le client web doit faire

| Besoin | Ce qu'il exige du front-end | Origine |
|---|---|---|
| Atteindre le niveau AA du standard WCAG, avec un rapport d'audit | Des composants accessibles, un contrôle automatique dès le premier écran | Socle, accessibilité |
| Être utilisable en deux langues, de l'inscription à la création d'une AREA | Une internationalisation en place avant le premier écran | Socle, i18n |
| Offrir un builder de workflows | Des composants complexes : listes ordonnées, choix d'une clé parmi celles déclarées, formulaires générés | Socle, builder |
| Ne coder aucun catalogue en dur | Des formulaires construits à partir de `about.json` | Socle, découverte |
| Rester un client pur, séparé du serveur | Aucun framework full-stack, que le sujet déconseille fortement | Sujet |
| Parler au serveur par le contrat OpenAPI | Un client d'API généré depuis le contrat | Socle, contrat |

---

## 2. Options étudiées

| Option | Pourquoi elle est candidate |
|---|---|
| **React** | Écosystème le plus large, notamment en composants accessibles |
| **Vue** | Prise en main rapide, routage et internationalisation maintenus par l'équipe du framework |
| **Angular** | Cadre complet : formulaires, internationalisation et outils d'accessibilité intégrés |

Les trois sont utilisées ici en application cliente, sans leur surcouche full-stack.

---

## 3. Accessibilité

Le constat de départ : **les trois frameworks produisent du HTML standard, et aucun n'empêche d'atteindre le niveau AA**. L'accessibilité dépend du balisage que l'équipe écrit. Ce qui les distingue, c'est l'aide qu'ils apportent.

| Point | React | Vue | Angular |
|---|---|---|---|
| **Contrôle automatique dans le linter** | Extension dédiée, très utilisée | Extension dédiée | Règles d'accessibilité dans l'outil de lint du framework |
| **Composants accessibles prêts à l'emploi** (listes de choix, boîtes de dialogue, menus) | Offre la plus large : plusieurs bibliothèques de primitives suivant les modèles WAI-ARIA | Offre plus réduite | Boîte à outils d'accessibilité fournie par l'équipe du framework |
| **Gestion du focus au changement de page** | À écrire | À écrire | Aidée par la boîte à outils du framework |
| **Annonces aux lecteurs d'écran** | À écrire ou par bibliothèque | À écrire ou par bibliothèque | Service fourni |
| **Audit automatisé** | Outils d'audit indépendants du framework | Idem | Idem |
| **Glisser-déposer au clavier**, utile au builder | Bibliothèques avec prise en charge du clavier | Offre plus réduite | Module fourni |

**Conclusion sur ce critère.** Angular est le plus équipé d'origine. React compense par le choix de composants accessibles déjà testés avec des lecteurs d'écran, ce qui compte pour le builder. Vue est en retrait sur l'offre, pas sur le résultat possible.

Dans les trois cas, l'outillage ne suffit pas : le plan prévoit un contrôle dans le linter dès le 01/12/2026, un audit intermédiaire le 15/12/2026 et un audit complet le 06/01/2027, avec des essais au clavier et au lecteur d'écran.

---

## 4. Comparaison générale

| Critère | React | Vue | Angular |
|---|---|---|---|
| **Accessibilité** | Outillage riche, à assembler | Outillage correct | Outillage intégré |
| **Internationalisation** | Bibliothèque tierce, changement de langue à la volée | Bibliothèque de référence, changement de langue à la volée | Intégrée, mais pensée pour une version compilée par langue ; le changement à la volée demande une bibliothèque tierce |
| **Builder** | Bibliothèques disponibles pour une liste d'étapes comme pour un canvas | Offre plus réduite pour un canvas | Glisser-déposer fourni, peu d'éditeurs de graphe |
| **Formulaires générés depuis `about.json`** | Bibliothèques tierces | Bibliothèques tierces | Formulaires dynamiques intégrés |
| **Client d'API depuis OpenAPI** | Générateurs TypeScript, indépendants du framework | Idem | Idem |
| **Cadre imposé** | Faible : routage, état et i18n sont à choisir | Moyen : routage et état de référence | Fort : tout est fourni |
| **Risque de dériver vers du full-stack** | Réel : l'écosystème y pousse | Réel | Faible : client pur par défaut |
| **Langage partagé avec le serveur** | TypeScript | TypeScript | TypeScript |
| **Sécurité** | Voir ci-dessous | Voir ci-dessous | Voir ci-dessous |
| **Expérience de l'équipe** | Léo : aucune ; autres membres : *à compléter* | Léo : aucune ; autres membres : *à compléter* | Léo : aucune ; autres membres : *à compléter* |

### Sécurité

| Point | React | Vue | Angular |
|---|---|---|---|
| **Injection de script (XSS)** | Échappement par défaut ; une porte de sortie explicite à interdire dans le linter | Échappement par défaut ; une directive à interdire dans le linter | Échappement et assainissement intégrés |
| **Surface de dépendances** | La plus large : beaucoup de bibliothèques tierces | Intermédiaire | La plus réduite : l'essentiel vient du framework |
| **Stockage du jeton de session** | Même problème pour les trois : décision à prendre avec le serveur | Idem | Idem |

---

## 5. Choix pour le web

**React, en application cliente pure, sans framework full-stack.**

1. **Le builder est l'écran le plus difficile à rendre accessible**, et c'est pour lui que l'offre de composants accessibles déjà éprouvés est la plus utile : choisir une clé parmi celles déclarées, réordonner des étapes au clavier, ouvrir une boîte de dialogue.
2. **La forme du builder n'est pas encore décidée.** React dispose de bibliothèques pour une liste d'étapes comme pour un canvas : la question d'architecture d'Arthur se tranche par un essai, sans changer de framework.
3. **Le changement de langue se fait à la volée**, ce que demande un produit utilisable en deux langues sur tout le parcours.
4. **Même langage et mêmes outils que le serveur**, si le choix du back-end est confirmé.

### Alternatives écartées, pour ce projet

| Option | Pourquoi elle est écartée ici | Ce que serait le produit avec elle |
|---|---|---|
| **Angular** | L'option la plus complète, et la plus sûre par défaut. Écartée pour son coût d'apprentissage sur un projet de 21 jours par personne, et pour son internationalisation pensée par version compilée | Moins de bibliothèques à choisir, des formulaires dynamiques natifs, un cadre plus long à maîtriser |
| **Vue** | Proche de React sur l'essentiel. Écartée sur l'offre plus réduite en composants accessibles et en éditeurs de graphe | Une application équivalente, avec plus de composants du builder à écrire et à tester soi-même |

Cet arbitrage dépend de l'expérience de l'équipe.

---

## 6. Conséquences acceptées

- **Des choix à figer dès le 01/12/2026** : routage, gestion d'état, bibliothèque d'internationalisation, bibliothèque de composants accessibles.
- **Une surface de dépendances large**, surveillée par le scan bloquant de SEC-DEPS.
- **Rester en client pur** : aucune surcouche full-stack, même si l'écosystème la propose.
- **L'accessibilité ne vient pas seule** : contrôle dans le linter, audits, essais au clavier et au lecteur d'écran.

### Preuve pratique pour le web

Exploration de code du 01/12/2026 (M-C1), dans [`web/`](../../web/) : Vite, React, TypeScript, React Router, react-i18next ; lint par oxlint avec ses règles `jsx-a11y` en erreur ; tests Vitest, Testing Library et axe-core ; image Docker servie par nginx.

| Affirmation | Comment la vérifier | Résultat |
|---|---|---|
| L'application se construit dans Docker et affiche un écran | `docker build -t area-web web/` puis `docker run -p 8081:80 area-web`, ouvrir http://localhost:8081 | **Vérifié le 01/12/2026** : l'image se construit et l'écran d'accueil s'affiche. Le build de l'image lance aussi le linter et les tests, et échoue si l'un d'eux échoue. Depuis M-D1, le web tourne aussi dans la stack Compose : `docker compose up` le sert sur le port 8081, avec l'APK |
| L'écran change de langue à la volée | Cliquer sur « Français » ou « English » | **Vérifié** : la traduction est immédiate, sans rechargement de la page. `<html lang>` suit la langue et le choix est mémorisé. Test automatique dans `web/src/App.test.tsx` |
| Le linter signale une erreur d'accessibilité | `npm run lint:a11y-demo` dans `web/` | **Vérifié** : la commande échoue sur les 4 erreurs volontaires de `web/a11y-demo/` (bouton sans libellé, image sans alternative, `div` cliquable inaccessible au clavier). `npm run lint`, sur le vrai code, passe |
| Un bouton s'atteint et s'active au clavier, avec un focus visible | Naviguer à la touche de tabulation, valider avec Entrée | **Vérifié** dans le navigateur : le lien d'évitement apparaît en premier, puis chaque élément reçoit un contour orange de 3 px. Le message de confirmation est annoncé par une zone `role="status"`. Après un changement de page, le focus passe au titre |
| Aucune violation WCAG A/AA détectée automatiquement | `npm test` dans `web/` | **Vérifié** : axe-core ne remonte aucune violation sur les deux écrans. Limite : jsdom ne calcule pas les couleurs, donc les contrastes ont été calculés à part : texte 17,4:1, texte secondaire 8,9:1, liens et boutons 6,7:1, focus 5,0:1, tous au-dessus des seuils AA |
| *Pas encore fait* | Client d'API et serveur simulé générés depuis le contrat | Attendent le contrat OpenAPI v0 (M-T1) |

---

## 7. Client mobile

Le client mobile a un périmètre réduit : connexion, liste des workflows, activation et désactivation, historique, revues en attente. Deux exigences pèsent : produire l'APK depuis Docker Compose, et atteindre le niveau AA sur Android.

| Critère | Kotlin natif | Flutter | React Native |
|---|---|---|---|
| **Build de l'APK dans un conteneur** | Chaîne la plus courte | Chaîne supplémentaire à installer dans l'image | Deux chaînes à assembler |
| **Langage partagé avec le reste** | Non | Non | Oui, si le web et le serveur sont en TypeScript |
| **iOS, en bonus** | Non | Oui | Oui |
| **Internationalisation** | Mécanisme du système | Mécanisme du framework | Bibliothèque partageable avec le web |
| **Accessibilité : interfaces du système** | Accès direct aux mécanismes d'accessibilité du système | Arbre d'accessibilité reconstruit par le framework, à vérifier écran par écran | Composants natifs, propriétés d'accessibilité à renseigner |
| **Accessibilité : contrôle dans le linter** | Android Lint | Analyseur Flutter et `flutter_lints` | `eslint-plugin-react-native-a11y` |
| **Accessibilité : tests** | Tests d'interface Compose, Espresso | `flutter_test`, avec les sémantiques | Testing Library, par rôle et par libellé |
| **Accessibilité : lecteur d'écran** | Comportement natif de TalkBack | Dépend des sémantiques déclarées par le framework | Dépend des propriétés renseignées sur chaque composant |
| **Sécurité : surface de dépendances** | La plus réduite | Intermédiaire | La plus large : surface npm, verrouillée par le fichier de verrouillage |
| **Sécurité : signature de l'APK** | Gradle et keystore | Idem | Idem : aujourd'hui la clé de debug publique |
| **Expérience de l'équipe** | Léo : aucune ; autres membres : *à compléter* | Léo : aucune ; autres membres : *à compléter* | Léo : aucune avant l'exploration M-D1 ; autres membres : *à compléter* |

### Preuve pratique pour le mobile (React Native, historique)

Exploration de code du 01/12/2026 (M-D1), dans [`mobile/`](../../mobile/) : React Native 0.88.1 (modèle de la ligne de commande communautaire, sans Expo), React 19.3, Hermes, nouvelle architecture, TypeScript ; i18next et react-i18next, comme le web ; règles `eslint-plugin-react-native-a11y` en erreur ; tests `@testing-library/react-native` par rôle et par libellé. Mesures faites sous Windows 11, Docker Desktop avec 16 Go de mémoire et 12 processeurs.

| Affirmation | Comment la vérifier | Résultat |
|---|---|---|
| L'APK se construit dans Docker, sans outil Android installé | `docker build -t area-mobile mobile/` | **Vérifié le 01/12/2026** : premier essai réussi, donc pas de bascule vers Kotlin. Le build lance le linter, la vérification des types et les tests, et échoue si l'un d'eux échoue. Android : compileSdk 37, targetSdk 36, minSdk 24, NDK 27.1.12297006, Gradle 9.4.1 |
| Le premier build est acceptable | `docker build` avec les caches npm et Gradle vides | **Vérifié** : 4 min 27 s, plus 1 min 25 s pour télécharger l'image de build la première fois |
| Une reconstruction est plus rapide | `docker build` après un changement d'une ligne dans `fr.json`, puis sans changement | **Vérifié** : 2 min 40 s après la modification, 2 s sans changement (toutes les couches en cache) |
| L'APK est léger et autonome | Taille du fichier ; contenu de l'archive | **Vérifié** : 19 Mo (19 055 366 octets lors de la mesure ; la taille bouge de quelques octets quand le code JavaScript change), uniquement `lib/arm64-v8a`, avec `assets/index.android.bundle` : le JavaScript est embarqué, aucun serveur Metro n'est nécessaire. Paquet `com.area.mobile`, minSdk 24, targetSdk 36 |
| L'APK est signé | `apksigner verify --print-certs` | **Vérifié** : signature valide, certificat `CN=Android Debug`. Limite : c'est la clé de debug publique du modèle, acceptable pour une démonstration, pas pour un store |
| Les images restent de taille raisonnable | `docker image ls` | **Vérifié** : image de build 6,53 Go sur disque (1,85 Go de contenu compressé) ; image finale `mobile` 35,8 Mo, avec le seul fichier `/out/client.apk` ; pour comparaison, `postgres:18-alpine` 433 Mo, `server` 277 Mo, `web` 74,1 Mo |
| Le linter signale une erreur d'accessibilité | `npm run lint:a11y-demo` dans `mobile/` | **Vérifié** : la commande échoue sur 2 erreurs volontaires de `mobile/a11y-demo/` (`react-native-a11y/has-valid-accessibility-descriptors` et `react-native-a11y/has-valid-accessibility-ignores-invert-colors`). `npm run lint`, sur le vrai code, passe |
| Le code passe les contrôles | `npm run typecheck` et `npm test` dans `mobile/` | **Vérifié** : les types passent ; 4 tests passent (langues, parité des clés fr et en, rôles et libellés). Chaque bouton a un rôle, un libellé, une aide, `accessibilityState.selected` et une cible d'au moins 48 dp ; le titre a le rôle `header` |
| Aucun secret n'entre dans les images ni dans les journaux | `docker compose config`, `docker history` des quatre images, inspection des conteneurs, journaux | **Vérifié** : aucune variable OAuth, OIDC ou de bot et aucun `env_file` dans la configuration ; aucun `change-me`, `POSTGRES_PASSWORD` ni `secret` dans l'historique des images ; aucun fichier `.env*` dans les conteneurs `server` et `web` ; aucun `change-me` dans les journaux ; l'image `mobile` ne contient que l'APK, sans `.env` ni keystore |
| La stack démarre depuis un clone neuf | Clone de la branche, `cp .env.example .env`, `docker compose build --no-cache`, `docker compose up -d`, puis `curl` | **Vérifié** : build en 3 min 52 s (caches npm et Gradle chauds, cache de couches désactivé), démarrage en 6,5 s ; `db` sain, `server` sain, `web` démarré, `mobile` terminé avec le code 0 ; `/health` répond, `/` renvoie 200, `/client.apk` renvoie 200 avec le type `application/vnd.android.package-archive` ; APK de même taille à l'octet près |
| L'APK s'installe et TalkBack le lit | Installer l'APK sur un téléphone, activer TalkBack, parcourir l'écran | **À vérifier par Léo** : ni `adb` ni appareil sur le poste de l'exploration |

**Décision du 01/12/2026 (historique, remplacée par la bascule ci-dessous sur cette branche).** React Native est retenu. Le critère posé le 30/11/2026 (P-08) était : celle des options qui produit un APK installable depuis un clone neuf, de façon fiable et en un temps acceptable, l'emporte ; à temps de build comparable, le langage partagé départage. Le résultat : l'APK se construit depuis un clone neuf avec `docker compose up`, de façon fiable (même taille à l'octet près dans le clone neuf), en 4 min 27 s à froid et environ 2 min 40 s après un changement, ce qui est acceptable. Le web et le mobile partagent le langage et la bibliothèque d'internationalisation. L'étape de repli n'a pas servi : l'exploration a réussi au premier essai, donc Kotlin natif n'a pas été construit. Il reste l'option de repli, pour sa chaîne de build plus courte.

### Preuve pratique pour le mobile (Kotlin)

**Bascule du 01/12/2026.** La consigne « un framework différent pour le web et le mobile » ([plus bas](#consigne--un-framework-différent-pour-le-web-et-le-mobile)) peut faire refuser React + React Native. Le repli prévu par le plan est donc construit : [`mobile/`](../../mobile/) est une application Kotlin + Jetpack Compose, avec le même contrat (APK `/out/client.apk`, service `mobile` de Compose inchangé) et les mêmes fonctions (un écran, titre, texte, boutons Français / English, langue initiale = langue de l'appareil). Les mesures React Native ci-dessus restent comme historique.

Versions : JDK Temurin 17.0.17, Gradle 9.6.0 (somme SHA-256 du wrapper épinglée), Android Gradle Plugin 9.5.3, Kotlin 2.4.21, Compose BOM 2026.11.01, compileSdk 37.1, targetSdk 36, minSdk 24, outils en ligne de commande Android 15859902 (somme SHA-1 vérifiée au build), build-tools 37.0.0. Pas de NDK. Mesures faites le 01/12/2026, mêmes machine et conditions que ci-dessus.

| Affirmation | Comment la vérifier | Résultat |
|---|---|---|
| L'APK se construit dans Docker, sans outil Android installé | `docker build -t area-mobile mobile/` | **Vérifié** : le build lance Android Lint, les tests unitaires et `assembleRelease`, et échoue si l'un d'eux échoue. Trois échecs de réglage ont été corrigés en route : Gradle 9.6.0 minimum pour AGP 9.5, compileSdk 37.1 exigé par Compose, deux règles Lint de Compose |
| Le premier build est acceptable | `docker builder prune -af` (caches de couches et de Gradle vides), puis `docker build` | **Vérifié** : 2 min 27 s (dont 1 min 43 s de Gradle). L'image de base JDK était déjà en local : son téléchargement n'est pas compté |
| Une reconstruction est plus rapide | `docker build` après un changement d'une ligne dans `strings.xml`, puis sans changement | **Vérifié** : 31 s après la modification, 2 s sans changement. Pour mémoire, React Native : 2 min 40 s et 2 s |
| L'APK est léger et autonome | Taille du fichier ; `aapt2 dump badging` | **Vérifié** : 9 204 042 octets (9,2 Mo, contre 19 Mo en React Native). Paquet `com.area.mobile`, versionCode 1, nom `AREA`, minSdk 24, targetSdk 36, activité `com.area.mobile.MainActivity`. Quatre bibliothèques natives (`.so`) viennent de Compose, pour quatre architectures : aucune ne vient du projet |
| L'APK est signé | `apksigner verify --print-certs` dans l'image de build | **Vérifié** : signature V2 valide, certificat `CN=Android Debug`. Limite inchangée : clé de debug publique (`app/debug.keystore`), démonstration uniquement |
| Les images restent de taille raisonnable | `docker image ls` | **Vérifié** : image de build 1,82 Go (6,53 Go en React Native) ; image finale `mobile` 24,7 Mo (35,8 Mo en React Native), avec le seul fichier `/out/client.apk` |
| Android Lint signale une erreur d'accessibilité | `./gradlew lint -Pa11yDemo` dans l'image de build | **Vérifié** : échec (« BUILD FAILED ») sur `app/src/a11yDemo/res/layout/a11y_demo.xml:10`, `Missing contentDescription attribute on image [ContentDescription]`. `./gradlew lint` sans l'option, sur le vrai code, passe |
| Le code passe les contrôles | Rapports de `testDebugUnitTest` | **Vérifié** : 3 tests passent (`LanguageTest` : 2, `StringsParityTest` : 1). Les tests de `testReleaseUnitTest` n'existent pas : AGP 9 ne crée pas cette tâche par défaut, `testDebugUnitTest` couvre les mêmes sources. **Pas de test d'interface Compose** : il demande un émulateur ou Robolectric, non ajouté |
| Aucun secret n'entre dans les images ni dans les journaux | `docker run` sur l'image finale, `docker history`, `docker compose config` | **Vérifié** : l'image finale ne contient que `/out/client.apk` (ni `.env` ni keystore) ; aucun motif `change-me`, `password`, `secret` ou `token` dans l'historique des couches ; `MOBILE_ABIS` n'existe plus |
| La stack démarre | `docker compose up --build -d`, `docker compose ps -a`, `curl -fsSI .../client.apk` | **Vérifié** : `db` sain, `server` sain, `web` démarré, `mobile` terminé avec le code 0 ; `/` renvoie 200 ; `/client.apk` renvoie 200, `application/vnd.android.package-archive`, 9 204 042 octets. Port web 8082 pour la mesure (8081 occupé par une autre pile). `npm test` (24) et `npm run typecheck` à la racine, `npm run lint` et `npm test` (6) dans `web/` passent |
| L'APK s'installe et TalkBack le lit | Installer l'APK sur un téléphone, activer TalkBack, parcourir l'écran | **À vérifier par Léo** : ni appareil ni `adb` sur le poste. Le basculement de langue dans l'application n'a pas non plus été exécuté sur un appareil |

**Décision.** Kotlin natif est retenu **si l'examinateur refuse React + React Native** ; cette branche est fusionnée seulement dans ce cas. Le critère du 30/11/2026 est tenu aussi : APK installable depuis un clone neuf, en 2 min 27 s à froid et 31 s après un changement, plus court et plus léger que React Native. Ce que l'on perd : plus de langage ni de bibliothèque d'internationalisation partagés avec le web.

### Consigne : un framework différent pour le web et le mobile

**Consigne.** Précision pédagogique reçue sur Teams : le client web et le client mobile ne doivent pas utiliser le même framework. Elle ne figure pas dans le sujet. Elle est arrivée après la décision du 01/12/2026 ; nous demandons le 02/12/2026 à un examinateur si React (web) et React Native (mobile) comptent comme deux frameworks différents.

**Pourquoi nous les considérons comme différents.**

| Point | Web : React + React DOM | Mobile : React Native |
|---|---|---|
| Ce qui est rendu | Un arbre DOM dans un navigateur | Des vues Android natives, sans DOM ni HTML |
| Composants de base | `div`, `button`, `img`, formulaires HTML | `View`, `Text`, `Pressable`, `Image` |
| Mise en page et style | CSS | `StyleSheet` et moteur Yoga (flexbox seulement) |
| Accessibilité | ARIA et HTML sémantique, `jsx-a11y` | Propriétés `accessibilityRole` et `accessibilityLabel` reliées à TalkBack, `eslint-plugin-react-native-a11y` |
| Chaîne de build | Vite, sortie HTML et JavaScript | Metro, Hermes, Gradle et NDK, sortie APK |
| Tests | Testing Library DOM, jsdom, axe-core | Testing Library React Native, Jest |
| Code partagé dans le dépôt | Aucun avec `mobile/` : `package.json`, composants et écrans propres | Aucun avec `web/` : `package.json`, composants et écrans propres |

**Ce qui est commun, à dire franchement.** Le modèle de composants et les hooks de la bibliothèque React, le langage TypeScript et la bibliothèque d'internationalisation i18next. Un examinateur peut juger que cela suffit à en faire « le même framework ».

**Si la réponse est non.** Le mobile passe en Kotlin natif (déjà construit sur la branche `feat/m-d1-kotlin-mobile`, voir la preuve pratique Kotlin ci-dessus) avec Jetpack Compose, l'option de repli de cette section. Le contrat avec Docker Compose ne change pas : le service `mobile` produit toujours `/out/client.apk`, servi par le web sur `/client.apk`.

---

## 8. Limites de cette étude

- La comparaison repose sur les caractéristiques des options, pas sur un essai des trois : pour le mobile, React Native et Kotlin ont été construits (mesures ci-dessus), Flutter est comparé sur le papier.
- L'expérience de l'équipe reste à renseigner, et peut inverser le choix.
- L'installation de l'APK sur un téléphone et la lecture avec TalkBack restent à vérifier par Léo.
- L'image de build de l'APK n'existe qu'en amd64 : sur un poste arm64, elle tourne émulée, plus lentement.
