# AREA — Audit d'accessibilité intermédiaire du client web

> Partie web de l'audit intermédiaire (tâche M-C7 de [PLANNING.md](../../ressources/PLANNING.md), prévue le 15/12/2026), réalisée en avance le 09/12/2026.
> Cible : niveau **AA du standard WCAG 2.1** (BASE-19). L'audit complet suivra le 06/01/2027 (F-C6).

| | |
|---|---|
| **Auteur** | Arthur (rôle C) |
| **Date** | 09/12/2026 |
| **Version auditée** | Branche `feat/m-c5-to-m-c7-web`, construite sur `feat/m-c2-to-m-c4-web` |
| **Données** | Serveur simulé issu du contrat 0.4.0 (Prism) : exemples du contrat pour le catalogue, les workflows et les runs. Les écrans de compte ont aussi été parcourus contre le serveur réel |

---

## 1. En bref

- **Aucune violation automatique** sur les 11 écrans, contrastes compris, avec axe-core dans un vrai navigateur.
- **Deux défauts trouvés et corrigés** pendant l'audit (section 4).
- **Tout le parcours principal se fait au clavier**, de l'inscription à un workflow avec condition.
- **Reste à faire avant l'audit complet** : passage au lecteur d'écran, zoom et redimensionnement, autres navigateurs (section 6).

---

## 2. Outils et méthode

| Outil | Version | Ce qu'il vérifie | Quand |
|---|---|---|---|
| **axe-core** dans Chromium | 4.14.1 | Règles WCAG 2.0, 2.1 et 2.2 de niveaux A et AA (`wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa`), **contrastes compris** | Pour cet audit, écran par écran |
| **axe-core** dans les tests (jsdom) | 4.14.1 | Mêmes règles **sauf les contrastes** (jsdom ne calcule pas les couleurs) | À chaque `npm test` et à chaque build de l'image Docker |
| **oxlint**, règles `jsx-a11y` en erreur | 1.94 | Erreurs de balisage dès l'écriture : libellés, alternatives, éléments interactifs | À chaque `npm run lint` et à chaque build de l'image |
| **Clavier seul** | — | Ordre de tabulation, focus visible, activation, déplacement du focus | Parcours manuels dans le navigateur, et tests automatisés du focus |

Chaque écran a été audité dans l'état qui expose le plus d'éléments : formulaires avec leurs erreurs affichées, builder avec une condition et ses deux branches, liste de runs et détail d'un run échoué.

---

## 3. Résultats par écran

| Écran | Adresse | Violations | Points « à vérifier » restants |
|---|---|---|---|
| Accueil | `/` | 0 | 0 |
| À propos | `/about` | 0 | 0 |
| Inscription | `/register` | 0 | 0 |
| Connexion | `/login` | 0 | 0 |
| Confirmation de l'adresse | `/confirm?token=…` | 0 | 0 |
| Services | `/services` | 0 | 0 |
| Mes workflows | `/workflows` | 0 | 0 |
| Builder, nouveau workflow, erreurs affichées | `/workflows/new` | 0 | 0 (1 avant correction, section 4) |
| Builder, workflow existant avec condition | `/workflows/{id}` | 0 | 0 |
| Historique des runs | `/workflows/{id}/runs` | 0 | 0 |
| Détail d'un run | `/runs/{id}` | 0 | 0 |

**Contrastes** (calculés le 01/12/2026, vérifiés par axe le 09/12/2026) : texte 17,4:1, texte secondaire 8,9:1, liens et boutons 6,7:1, contour de focus 5,0:1, erreurs 6,5:1, état « réussie » 7,1:1, bordures des champs 5,3:1 (seuil 3:1 pour les composants, critère 1.4.11).

---

## 4. Défauts trouvés et corrigés

| # | Constat | Critère WCAG | Correction |
|---|---|---|---|
| 1 | Deux REActions ajoutées très vite recevaient le même identifiant : deux éléments avaient le même `id`, et un libellé désignait deux champs à la fois | 4.1.1 (WCAG 2.0) ; 1.3.1, 4.1.2 | Le compteur d'identifiants du builder est lu et incrémenté de façon synchrone. Test de non-régression : `builder.test.tsx`, « gives distinct ids to reactions added in quick succession » |
| 2 | Le résumé des erreurs était un `div` portant `aria-labelledby`, attribut mal pris en charge sur un élément sans rôle | 4.1.2 | Le résumé devient une `section` nommée par son titre, donc une région que les lecteurs d'écran listent |

---

## 5. Vérifications au clavier

| Parcours | Résultat |
|---|---|
| Lien d'évitement en premier, focus visible sur chaque élément (contour orange de 3 px) | Conforme |
| Après un changement de page, le focus va au titre de la page | Conforme (testé) |
| Envoi d'un formulaire refusé : le focus va au résumé des erreurs, chaque erreur mène à son champ | Conforme (testé) |
| Builder : choisir l'Action, remplir ses paramètres, ajouter une REAction (le focus va à son type) | Conforme, constaté avec le catalogue réel du serveur |
| Builder : monter ou descendre une REAction ; le focus reste sur l'étape déplacée et le déplacement est annoncé | Conforme (testé) |
| Builder : ajouter une condition (le focus va à son premier champ), choisir une donnée avec les flèches **sans l'insérer**, puis l'insérer avec le bouton ; le focus revient dans le champ, après la donnée | Conforme, constaté dans le navigateur |
| Builder : supprimer une condition qui a des REActions demande une confirmation, puis le focus revient sur « Ajouter une condition » | Conforme (testé) |

---

## 6. Ce qui n'a pas encore été vérifié

| Point | Pourquoi pas encore | Prévu |
|---|---|---|
| **Lecteur d'écran** (NVDA sous Windows ou Orca sous Linux) : annonce de l'ordre des étapes et des deux branches de la condition | Vérification manuelle, non faite | Avant la défense MVP si possible, sinon le 15/12/2026 |
| Zoom à 200 % et largeur de 320 px (critères 1.4.4 et 1.4.10) | Non mesuré | 15/12/2026 |
| Firefox et un troisième navigateur | Seul Chromium a servi | Audit complet, 06/01/2027 |
| Écrans du builder et de l'historique avec des **données réelles** | L'API des workflows et des runs n'est pas encore fusionnée côté serveur (M-A3, M-A5) | Dès leur fusion |
| Connexion OIDC | Pas encore dans le contrat (M-B7, 15/12/2026) | Avec M-C7 |
