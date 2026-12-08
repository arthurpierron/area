# AREA — Méthode de gestion de projet et outils

> Livrable du jalon Plan (tâche P-06 de [PLANNING.md](../../ressources/PLANNING.md)), présenté à la défense du 02/12/2026 à 14 h.

| | |
|---|---|
| **Responsable** | Léo (rôle D, client mobile et plateforme) |
| **Date** | 30/11/2026 |
| **Méthode** | **Kanban, en itérations d'une semaine** |
| **Outil de suivi** | **GitHub Project** |
| **Statut** | Relu et validé par Léo. Deux actions restent à faire ([section 7](#7-état-au-01122026)) |

---

## 1. Les contraintes qui guident le choix

- **Trois jours travaillés par semaine** : lundi, mardi, mercredi. Quatre jours sans travail séparent deux séries.
- **Trois échéances fixées de l'extérieur** : défense du jalon Plan le 02/12/2026, défense du jalon MVP le 14/12/2026 à 11 h 15 (le 21/12/2026 jusqu'à la révision v1.7 du planning), rendu final le 17/01/2027.
- **Quatre membres, un périmètre chacun**, et des tâches d'une journée au plus.
- **84 jours-personne au total**, sans marge : le temps passé en réunion est pris sur la construction. Le week-end des 12 et 13/12/2026 y ajoute 8 jours-personne pour la défense MVP (révision v1.7).

---

## 2. Méthodes comparées

| Critère | Scrum | Kanban | Cycle en V |
|---|---|---|---|
| **Rythme** | Sprints d'une à quatre semaines, avec planification, revue et rétrospective | Flux continu, sans sprint imposé | Phases successives : spécification, conception, réalisation, validation |
| **Coût en réunions** | Élevé pour une semaine de trois jours : quatre cérémonies par sprint | Faible : un point régulier suffit | Faible pendant la réalisation |
| **Adaptation au changement** | À chaque sprint | À tout moment | Faible : un retour en arrière coûte cher |
| **Visibilité des blocages** | Au point quotidien | Sur le tableau, en permanence | Tardive, à la validation |
| **Échéances fixes** | Compatibles, si les sprints s'alignent dessus | Compatibles, par des jalons sur le tableau | Naturelles |
| **Rôles imposés** | Product owner, scrum master | Aucun | Aucun |
| **Adéquation à ce projet** | Trop de cérémonie pour trois jours par semaine et quatre personnes | Bonne | Mauvaise : le sujet demande d'explorer et de réviser le plan |

---

## 3. Méthode retenue

**Kanban, cadencé par semaine.** Le flux reste continu, mais chaque semaine a un objectif et se termine par une intégration.

| Rituel | Quand | Durée | Contenu |
|---|---|---|---|
| Point hebdomadaire | Lundi matin | 30 minutes | Avancement critère par critère, répartition de la charge, blocages, tâches de la semaine |
| Point d'intégration | Mercredi en fin de journée | Un quart de journée | Les quatre rôles assemblent leur travail sur `main` et rejouent un scénario défini à l'avance |
| Revue de jalon | 16/12/2026, 06/01/2027, 13/01/2027 | Incluse dans l'intégration | Gel, liste des corrections, décision sur le périmètre |

Les huit points d'intégration et leur scénario sont en [section 6 de PLANNING.md](../../ressources/PLANNING.md#6-points-dintégration).

**Pourquoi pas Scrum.** Ses cérémonies occuperaient une part trop grande d'une semaine de trois jours, et ses rôles n'ont pas de sens à quatre. Le point du lundi et l'intégration du mercredi en gardent l'essentiel : un objectif par semaine et une démonstration régulière.

**Pourquoi pas un cycle en V.** Le sujet attend un plan révisé au jalon MVP et des décisions qui changent quand une preuve les invalide.

### Règles du tableau

| Colonne | Une tâche y entre quand |
|---|---|
| À faire | Elle est planifiée, avec son responsable, ses dates et ses dépendances |
| En cours | Son responsable la commence. **Une seule tâche en cours par personne** |
| En revue | Une pull request est ouverte |
| Fusionnée | La pull request est approuvée, la CI est verte, le code est sur `main` |
| Vérifiée | Son critère « terminée quand » a été constaté au point d'intégration |

La limite d'une tâche en cours par personne tient au découpage : aucune tâche ne dépasse deux jours.

---

## 4. Outils

| Besoin | Outil | État |
|---|---|---|
| Dépôt et revues de code | GitHub, pull requests | En place |
| Suivi des tâches | [GitHub Project « AREA »](https://github.com/orgs/EpitechPGE3-2026/projects/769), vue tableau et vue calendrier, une issue par tâche | En place depuis le 01/12/2026 |
| Planning de référence | [PLANNING.md](../../ressources/PLANNING.md), avec son journal des révisions | En place |
| Intégration continue | GitHub Actions | Choisi ; mise en place le 02/12/2026 (M-D2) |
| Scan de secrets | Garde-fou local avant chaque commit ; scan complet du contenu et de l'historique en CI | Local : en place. CI : le 02/12/2026 |
| Scan des dépendances | Dans la CI, bloquant au-delà d'un seuil déclaré | Le 02/12/2026 (M-D2) |
| Déploiement | VPS avec Docker Compose ; fournisseur **à confirmer** | Le 15/12/2026 (M-D7) |
| Documentation | Markdown dans le dépôt, sous `docs/` | En place |
| Communication de l'équipe | Discord | En place |

### Champs d'une tâche dans le GitHub Project

Chaque tâche de PLANNING.md devient un élément du Project, avec les mêmes informations :

| Champ | Contenu |
|---|---|
| Titre | Identifiant et intitulé, par exemple « M-A3 — Modèle de workflow… » |
| Identifiant | `P-01`, `M-A3`, `F-B2`… |
| Phase | Jalon Plan, MVP, Phase finale, Recette et rendu |
| Rôle et membre | A à D, ou « Tous » |
| Feature | La feature de PROJECT.md concernée |
| Début, fin | Dates, pour la vue calendrier |
| Charge | En jours |
| Bloquée par | Les tâches sans lesquelles elle ne peut pas démarrer |
| Se branche sur | Les tâches auxquelles elle se raccorde au point d'intégration |
| Terminée quand | Le critère observable |

Le fichier [taches.tsv](taches.tsv) contient les 94 tâches du planning avec ces colonnes. Les 85 premières ont été importées le 01/12/2026 : une issue par tâche, ajoutée au Project, avec son responsable assigné et son jalon GitHub (Plan, MVP ou Final). La révision v1.7 du 08/12/2026 ajoute M-T9, M-T10, M-T11, M-B9, M-C9, M-D9, M-A9, F-B7 et F-T0, et change les dates des tâches MVP : le Project est à réaligner sur ce fichier (M-T9).

### Issues et Project

Une carte du Project et une issue sont le même objet : le Project affiche les issues du dépôt et leur ajoute des champs (Status, Phase, Rôle, dates…). Modifier l'une modifie l'autre.

| Besoin | Comment faire |
|---|---|
| Suivre une tâche du planning | Son issue existe déjà ; la déplacer de colonne dans le Project |
| Signaler un problème ou une question d'organisation | Ouvrir une issue, l'ajouter au Project (panneau **Projects**), puis la rattacher à la tâche concernée : **Create sub-issue → Add existing issue** dans l'issue de la tâche, ou une mention `#<numéro>` |
| Relier une pull request à sa tâche | Écrire `Closes #<numéro>` dans la description de la PR : la PR apparaît sur la carte, et l'issue se ferme à la fusion |
| Indiquer une dépendance | Dans l'issue : **Relationships → Mark as blocked by** ; la carte affiche l'icône « bloquée ». Les dépendances de `taches.tsv` sont déjà saisies |
| Ajouter une tâche au planning | Ouvrir une issue avec les mêmes champs, puis l'ajouter à [PLANNING.md](../../ressources/PLANNING.md) et à `taches.tsv` |

---

## 5. Conventions

**Commits.** Format utilisé depuis le premier commit du dépôt :

```
[initiales][identifiant de tâche] type: description
```

Par exemple : `[G.WI][P-03] docs: add persistence technology selection`. Les types sont ceux de Conventional Commits : `feat`, `fix`, `docs`, `test`, `refactor`, `chore`, `ci`. L'identifiant de tâche relie chaque commit au planning et au Project.

> La section 8.2 de PROJECT.md reprend ce format depuis le 01/12/2026.

**Branches.** Une branche courte par tâche : `feat/<identifiant>-<sujet>`, `fix/<sujet>`, `docs/<sujet>`. Aucune branche ne survit à un week-end.

**Revues.** Toute modification du code passe par une pull request, approuvée par un autre membre, avec une CI verte. Une modification du contrat OpenAPI est relue par un membre côté serveur et un membre côté client.

**Définition de « terminé ».** Celle de la section 8.2 de PROJECT.md : code fusionné et testé, contrat et documentation à jour, critère de la tâche constaté.

**Révision du plan.** Tout changement de date, de périmètre ou de responsable est inscrit au journal des révisions de PLANNING.md, avec sa raison et son coût.

---

## 6. Mise en place sur un poste

À faire une fois par clone du dépôt :

```sh
git config core.hooksPath .githooks
```

Cette commande active le garde-fou contre les secrets. Il refuse un commit qui contient un fichier `.env` ou un secret au format reconnaissable : clé privée, jeton GitHub, Google, Notion, Telegram, Discord, ou clé de fournisseur de modèle.

Puis copier `.env.example` en `.env` et y placer ses propres valeurs. Le fichier `.env` est ignoré par git.

**Limite connue.** Le garde-fou reconnaît des formats, pas tous les secrets : un mot de passe quelconque passe au travers. Le scan complet, sur le contenu et sur l'historique, est ajouté à la CI le 02/12/2026 (M-D2).

---

## 7. État au 01/12/2026

| Élément de la tâche P-06 | État |
|---|---|
| Premier commit | Fait |
| `.gitignore` | Fait : PDF du sujet, fichiers `.env`, fichiers d'éditeurs |
| `.env.example` | Fait : complété avec la stack le 01/12/2026 (M-D1) ; `make up` le copie en `.env` s'il manque |
| Scan de secrets avant commit | Fait et testé : un faux jeton GitHub, une fausse clé privée et un fichier `.env` sont refusés |
| Méthode et outils | Ce document |
| Créer le GitHub Project et y importer les tâches | Fait le 01/12/2026 : [Project « AREA »](https://github.com/orgs/EpitechPGE3-2026/projects/769), 85 issues |
| **Protéger `main`** | **À faire par un administrateur du dépôt** : pull request obligatoire, une approbation, CI verte. À activer quand la CI existe, le 02/12/2026 |
| **Activer le garde-fou sur chaque poste** | **À faire par Thomas, Arthur et Léo**, avec la commande de la section 6 |
