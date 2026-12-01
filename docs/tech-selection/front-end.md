# AREA — Sélection du front-end

> Livrable du jalon Plan (tâche P-05 de [PLANNING.md](../../ressources/PLANNING.md)), présenté à la défense du 02/12/2026 à 14 h.

| | |
|---|---|
| **Responsables** | Arthur (rôle C, client web) ; Léo pour la partie mobile (rôle D) |
| **Date** | 30/11/2026 |
| **Choix web** | **React, en application cliente pure** |
| **Choix mobile** | **React Native en premier essai, Kotlin natif en repli** ; confirmé après l'exploration du 01/12/2026 ([section 7](#7-client-mobile)) |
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
| **Expérience de l'équipe** | *À compléter* | *À compléter* | *À compléter* |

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
| L'application se construit dans Docker et affiche un écran | `docker build -t area-web web/` puis `docker run -p 8081:80 area-web`, ouvrir http://localhost:8081 | **Vérifié le 01/12/2026** : l'image se construit et l'écran d'accueil s'affiche. Le build de l'image lance aussi le linter et les tests, et échoue si l'un d'eux échoue. Le branchement dans `docker compose` se fait avec M-D1 |
| L'écran change de langue à la volée | Cliquer sur « Français » ou « English » | **Vérifié** : la traduction est immédiate, sans rechargement de la page. `<html lang>` suit la langue et le choix est mémorisé. Test automatique dans `web/src/App.test.tsx` |
| Le linter signale une erreur d'accessibilité | `npm run lint:a11y-demo` dans `web/` | **Vérifié** : la commande échoue sur les 4 erreurs volontaires de `web/a11y-demo/` (bouton sans libellé, image sans alternative, `div` cliquable inaccessible au clavier). `npm run lint`, sur le vrai code, passe |
| Un bouton s'atteint et s'active au clavier, avec un focus visible | Naviguer à la touche de tabulation, valider avec Entrée | **Vérifié** dans le navigateur : le lien d'évitement apparaît en premier, puis chaque élément reçoit un contour orange de 3 px. Le message de confirmation est annoncé par une zone `role="status"`. Après un changement de page, le focus passe au titre |
| Aucune violation WCAG A/AA détectée automatiquement | `npm test` dans `web/` | **Vérifié** : axe-core ne remonte aucune violation sur les deux écrans. Limite : jsdom ne calcule pas les couleurs, donc les contrastes ont été calculés à part : texte 17,4:1, texte secondaire 8,9:1, liens et boutons 6,7:1, focus 5,0:1, tous au-dessus des seuils AA |
| *Pas encore fait* | Client d'API et serveur simulé générés depuis le contrat | Attendent le contrat OpenAPI v0 (M-T1) |

---

## 7. Client mobile

> Partie à compléter par Léo avec son exploration du 01/12/2026 (M-D1). Le tableau ci-dessous est un point de départ.

Le client mobile a un périmètre réduit : connexion, liste des workflows, activation et désactivation, historique, revues en attente. Deux exigences pèsent : produire l'APK depuis Docker Compose, et atteindre le niveau AA sur Android.

| Critère | Kotlin natif | Flutter | React Native |
|---|---|---|---|
| **Accessibilité Android** | Accès direct aux mécanismes d'accessibilité du système | Arbre d'accessibilité reconstruit par le framework, à vérifier écran par écran | Composants natifs, propriétés d'accessibilité à renseigner |
| **Build de l'APK dans un conteneur** | Chaîne la plus courte | Chaîne supplémentaire à installer dans l'image | Deux chaînes à assembler |
| **Langage partagé avec le reste** | Non | Non | Oui, si le web et le serveur sont en TypeScript |
| **iOS, en bonus** | Non | Oui | Oui |
| **Internationalisation** | Mécanisme du système | Mécanisme du framework | Bibliothèque partageable avec le web |
| **Expérience de l'équipe** | *À compléter* | *À compléter* | *À compléter* |

**Décision du 30/11/2026 (P-08).** React Native est exploré en premier, parce qu'il garde le même langage que le serveur et le web : Léo écrit aussi du code serveur. Kotlin natif est l'option de repli, pour sa chaîne de build plus courte.

**Critère de décision.** La question d'architecture de Léo porte sur ce point : celle des trois options qui produit un APK installable depuis un clone neuf, de façon fiable et en un temps acceptable, l'emporte. À temps de build comparable, le langage partagé départage.

---

## 8. Limites de cette étude

- La comparaison repose sur les caractéristiques des options, pas sur un essai des trois : seule l'option retenue est explorée en code.
- L'expérience de l'équipe reste à renseigner, et peut inverser le choix.
- Le choix mobile est provisoire : il dépend de l'exploration du 01/12/2026.
