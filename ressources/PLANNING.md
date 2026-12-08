# AREA — Planning du projet

> Qui fait quoi, et pour quelle date, du 30/11/2026 au rendu final du 17/01/2027.
> [PROJECT.md](PROJECT.md) décrit **ce qu'on construit** ; ce document dit **qui le fait et quand**. En cas de divergence sur le périmètre, PROJECT.md l'emporte et ce planning est corrigé.

| | |
|---|---|
| **Équipe** | Gabin (rôle A), Thomas (rôle B), Arthur (rôle C), Léo (rôle D) |
| **Version** | v1.7 du 08/12/2026 |
| **Prochaine révision obligatoire** | 13/12/2026 (plan v2 présenté à la défense MVP), puis 13/01/2027 (artefacts finaux) |
| **Jours travaillés** | Lundi, mardi, mercredi. Week-ends en réserve, uniquement si nécessaire. **Le week-end des 12 et 13/12/2026 est mobilisé** pour la défense MVP |

**Alertes à lire avant tout le reste**

1. **La défense du jalon MVP a lieu le lundi 14/12/2026 à 11 h 15**, une semaine plus tôt que la date supposée jusqu'ici (21/12/2026, hypothèse H1). Il reste un après-midi, une journée et le week-end : la phase MVP est resserrée sur les [attendus de la défense](#attendus-de-la-défense-mvp-du-14122026-à-11-h-15), le reste glisse après le 14/12/2026 ([révision v1.7](#95-journal-des-révisions)).
2. **Retard constaté le 08/12/2026 sur le chemin critique** : l'interface de nœud (M-A2, prévue le 02/12/2026), l'API des workflows (M-A3), la CI (M-D2), le squelette Android (M-D3), les écrans des services (M-C3) et les ADR ne sont pas fusionnés. Ils passent en tête des journées des 08 et 09/12/2026.
3. **Gel du MVP le dimanche 13/12/2026 à 18 h** ([intégration I-3](#6-points-dintégration)). Le lundi 14/12/2026 au matin ne sert qu'aux corrections bloquantes, au rejeu depuis un clone neuf et à la répétition.
4. **La date de soutenance finale n'est pas connue.** La préparation est planifiée pour être terminée le 13/01/2027.

---

## Sommaire

1. [Vue d'ensemble](#1-vue-densemble)
2. [Rôles A à D](#2-rôles-a-à-d)
3. [Planning semaine par semaine](#3-planning-semaine-par-semaine)
4. [Liste détaillée des tâches](#4-liste-détaillée-des-tâches)
5. [Dépendances et chemin critique](#5-dépendances-et-chemin-critique)
6. [Points d'intégration](#6-points-dintégration)
7. [Couverture des critères et des quotas](#7-couverture-des-critères-et-des-quotas)
8. [Risques sur le planning](#8-risques-sur-le-planning)
9. [Hypothèses et journal des révisions](#9-hypothèses-et-journal-des-révisions)

---

## 1. Vue d'ensemble

### 1.1 Dates clés

| Repère | Date | Origine |
|---|---|---|
| Début du projet (J0) | lundi 23/11/2026 | Équipe |
| Jalon 1 — Plan | Défense le mercredi 02/12/2026 à 14 h | Précision pédagogique reçue le 30/11/2026. Le sujet indiquait J0 + 7 jours, soit le 30/11/2026 |
| Jalon 2 — MVP | Défense le lundi 14/12/2026 à 11 h 15 | Date communiquée à l'équipe ; attendus publiés par l'équipe pédagogique. Le sujet indiquait J0 + 28 jours, soit le 21/12/2026 (hypothèse H1, invalidée) |
| Jalon 3 — Final | dimanche 17/01/2027 à 23:42 | Équipe |
| Soutenance | **à confirmer** | Non communiquée |
| Durée totale | 8 semaines, du 23/11/2026 au 17/01/2027 | |

### 1.2 Phases et jalons

| Phase | Période | Jalon de sortie | Gel interne | Marge avant l'échéance | Livrables |
|---|---|---|---|---|---|
| **1 — Plan** | 23/11/2026 → 02/12/2026 à 14 h | Jalon 1, défense le 02/12/2026 à 14 h | Mercredi 02/12/2026 à 12 h | Deux heures | [PROJECT.md, section 7.2](PROJECT.md#72-jalon-1--plan) et [livrables de la défense](#livrables-attendus-à-la-défense-du-02122026-à-14-h) |
| **2 — MVP** | 01/12/2026 → 14/12/2026 à 11 h 15 | Jalon 2, défense le 14/12/2026 à 11 h 15 | Dimanche 13/12/2026 à 18 h | Le lundi 14/12/2026 de 8 h 30 à 11 h 15 : corrections bloquantes, rejeu depuis un clone neuf, répétition | [PROJECT.md, section 7.3](PROJECT.md#73-jalon-2--minimum-viable-product) et [attendus de la défense](#attendus-de-la-défense-mvp-du-14122026-à-11-h-15) |
| **3 — Final** | 14/12/2026 après-midi → 17/01/2027 | Jalon 3, 17/01/2027 à 23:42 | Features : mercredi 06/01/2027. Produit : mercredi 13/01/2027 | Du 14/01/2027 au 17/01/2027 (week-end des 16 et 17/01/2027 mobilisable) | [PROJECT.md, section 7.4](PROJECT.md#74-jalon-3--final-product) |

La phase 3 se découpe en trois temps : les tâches reportées du MVP (14/12/2026 après-midi → 16/12/2026, puis une journée de rattrapage le 21/12/2026), la construction des features (22/12/2026 → 06/01/2027), puis la recette, la documentation et la préparation de la soutenance (11/01/2027 → 13/01/2027).

### 1.3 Capacité

| Période | Jours travaillés | Jours par membre | Jours-personne |
|---|---|---|---|
| Jalon Plan | 30/11/2026 et la moitié du 02/12/2026 | 1,5 | 6 |
| Construction MVP | 01/12/2026, la moitié du 02/12/2026, puis 07, 08, 09/12/2026 et **le week-end des 12 et 13/12/2026** | 6,5 | 26 |
| Corrections, répétition et défense MVP | Matinée du 14/12/2026 | 0,5 | 2 |
| Tâches reportées du MVP | Après-midi du 14/12/2026, puis 15 et 16/12/2026 | 2,5 | 10 |
| Rattrapage et point d'étape | 21/12/2026 | 1 | 4 |
| Construction des features | 22, 23, 28, 29, 30/12/2026 et 04, 05, 06/01/2027 | 8 | 32 |
| Recette et clôture | 11, 12, 13/01/2027 | 3 | 12 |
| **Total** | | **23** | **92** |

Les 8 jours-personne ajoutés depuis la v1.6 viennent du week-end des 12 et 13/12/2026, pris sur la réserve. Réserve non planifiée restante : les week-ends des 19–20/12/2026, 26–27/12/2026, 02–03/01/2027, 09–10/01/2027 et 16–17/01/2027 ; le jeudi 10/12/2026 et le vendredi 11/12/2026, si un membre est disponible (hypothèse H2).

### 1.4 Diagramme de Gantt

```mermaid
gantt
    title AREA - vue d'ensemble du 23/11/2026 au 17/01/2027
    dateFormat YYYY-MM-DD
    axisFormat %d/%m
    tickInterval 1week

    section Jalons
    Défense du jalon 1 Plan - 02/12/2026       :milestone, j1, 2026-12-02, 0d
    Gel MVP - 13/12/2026 18h                   :milestone, g1, 2026-12-13, 0d
    Défense jalon 2 MVP - 14/12/2026 11h15     :milestone, j2, 2026-12-14, 0d
    Gel des features - 06/01/2027              :milestone, g2, 2027-01-06, 0d
    Gel du produit - 13/01/2027                :milestone, g3, 2027-01-13, 0d
    Jalon 3 Final - 17/01/2027                 :milestone, j3, 2027-01-17, 0d

    section Phases
    Phase 1 Plan                               :p1, 2026-11-23, 10d
    Phase 2 MVP                                :p2, 2026-12-01, 14d
    Phase 3 Reports du MVP et rattrapage       :p3a, 2026-12-14, 8d
    Phase 3 Construction des features          :p3, 2026-12-22, 16d
    Phase 3 Recette et clôture                 :p4, 2027-01-11, 3d
    Marge avant le rendu final                 :crit, p5, 2027-01-14, 4d

    section Socle serveur
    Contrat OpenAPI et squelette serveur       :s1, 2026-12-01, 1d
    Comptes et authentification locale         :s2, 2026-12-02, 1d
    OAuth2 et abonnements                      :s5, 2026-12-07, 1d
    Interface de noeud et découverte           :crit, s3, 2026-12-08, 1d
    Moteur de workflows                        :crit, s4, 2026-12-09, 5d
    Hooks et connecteurs GitHub et Telegram    :s6, 2026-12-08, 5d
    Authentification OIDC                      :s7, 2026-12-15, 1d
    Test de conformité OpenAPI en CI           :s8, 2026-12-16, 1d
    Connecteurs Gmail Discord et Notion        :s9, 2026-12-28, 9d
    Workflow à 4 réactions et tests finaux     :s10, 2026-12-23, 1d

    section Clients
    Web - parcours et builder                  :c1, 2026-12-01, 13d
    Mobile - Android socle                     :c2, 2026-12-09, 5d
    Web et mobile - reports du MVP             :c5, 2026-12-15, 2d
    Mobile - OIDC abonnements revues           :c3, 2026-12-30, 7d
    Audits accessibilité et i18n               :c4, 2027-01-05, 2d

    section Plateforme
    Dépôt et Compose                           :d1, 2026-11-30, 2d
    CI                                         :crit, d4, 2026-12-08, 1d
    Recette Compose depuis un clone neuf       :d5, 2026-12-13, 1d
    Déploiement sur le VPS                     :d2, 2026-12-15, 1d
    Déploiement automatisé                     :d3, 2026-12-29, 1d

    section Features additionnelles
    SYS-SECRETS                                :f1, 2026-11-30, 14d
    ENG-ADR                                    :f2, 2026-12-08, 6d
    SEC-DEPS - scan en CI                      :f3, 2026-12-08, 1d
    ENG-EXT                                    :f4, 2026-12-08, 29d
    SEC-CRYPTO - socle                         :f8a, 2026-12-08, 5d
    SYS-HEALTH                                 :f5, 2026-12-13, 1d
    AI-NODE                                    :f6, 2026-12-15, 21d
    AI-PROMPT                                  :f7, 2026-12-16, 21d
    SEC-CRYPTO - fin                           :f8, 2026-12-22, 16d
    AI-EVAL                                    :f9, 2026-12-22, 15d
    AI-MULTIMODAL                              :f10, 2026-12-22, 7d
    AI-REVIEW                                  :f11, 2026-12-28, 9d
    AI-GUARD                                   :f12, 2026-12-29, 7d
    SEC-DEPS et SYS-SECRETS - preuves finales  :f13, 2027-01-06, 1d

    section Preuves datées
    AI-PROMPT comparaison 1 - 16/12/2026       :milestone, m1, 2026-12-16, 0d
    AI-EVAL mesure 1 - 23/12/2026              :milestone, m2, 2026-12-23, 0d
    AI-EVAL mesure 2 et AI-PROMPT comparaison 2 - 05/01/2027 :milestone, m3, 2027-01-05, 0d
```

Les barres couvrent des jours calendaires ; le travail n'a lieu que les lundis, mardis et mercredis.

---

## 2. Rôles A à D

Les rôles reprennent la [section 8.1 de PROJECT.md](PROJECT.md#81-répartition-des-rôles). Attribution décidée par l'équipe le 30/11/2026 : A pour Gabin, B pour Thomas, C pour Arthur, D pour Léo. La sélection des 12 features est validée ; les responsables sont dans [selection-features.md](../docs/planning/selection-features.md).

### 2.1 Synthèse

| Rôle | Membre | Périmètre | Features additionnelles portées | Points | Charge planifiée |
|---|---|---|---|---|---|
| **A — Moteur de workflows** | Gabin | Persistance, modèle de workflow, validation, key paths, exécution, découverte | AI-NODE (3), AI-MULTIMODAL (2) | 5 | 21,25 j |
| **B — Authentification, services et hooks** | Thomas | Comptes, OIDC, OAuth2, connecteurs, hooks, contrat OpenAPI | AI-GUARD (2), SEC-CRYPTO (2), SEC-DEPS (1) | 5 | 21,75 j |
| **C — Client web** | Arthur | Application web, builder, accessibilité et i18n web | AI-REVIEW (2), AI-EVAL (2), AI-PROMPT (1) | 5 | 21,25 j |
| **D — Client mobile et plateforme** | Léo | Application Android, Docker Compose, CI/CD, déploiement | SYS-HEALTH (1), SYS-SECRETS (1), ENG-EXT (2), ENG-ADR (1, référent) | 5 | 20,5 j |
| **Total** | | | 12 features | **20** | **84,75 j** |

La charge planifiée compte les tâches communes. Elle reste sous la capacité de 23 jours par membre : l'après-midi du 02/12/2026 et la journée du 07/12/2026 n'ont produit aucune tâche fusionnée pour A, C et D, dont le travail est replanifié à partir du 08/12/2026 (révision v1.7) ; pour B, l'écart est de la marge après le MVP, dont l'après-midi du 23/12/2026.

Chaque rôle porte une famille de features : A l'IA côté moteur, B la sécurité, C l'IA mesurée et l'humain dans la boucle, D la plateforme et l'ingénierie. Porter une feature, c'est répondre de **tous** ses critères d'acceptation et de l'endroit où ils s'observent, même quand une partie du code est écrite par un autre rôle.

### 2.2 Rôle A — Moteur de workflows (Gabin)

- **Socle porté** : BASE-08 (découverte), BASE-09 à BASE-13 (AREA, workflows, validation à la sauvegarde, données entre nœuds, exécution), modèle de persistance, états des runs.
- **Responsabilités** : outillage de migrations et schéma de base ; interface commune de nœud et registre ; `about.json` généré depuis le registre ; exécuteur et nœud condition ; nœuds IA (modèle, multimodal) ; documentation « modèle de workflow et sémantique des échecs ».
- **Features additionnelles** : AI-NODE (3), AI-MULTIMODAL (2).
- **Travail pour d'autres porteurs** : partie moteur d'AI-REVIEW (suspension, reprise, expiration), portée par C ; abstraction de modèle et implémentation déterministe partagées avec AI-EVAL, AI-PROMPT, AI-GUARD et AI-MULTIMODAL.
- **Ce que les autres attendent de A** : l'interface de nœud et `about.json` le 08/12/2026 au soir, au lieu du 02/12/2026 (B, C, D) ; l'API des workflows le 09/12/2026 au soir (C, D) ; le point d'entrée de l'exécuteur le 12/12/2026 à midi (B, pour brancher les hooks) ; l'implémentation déterministe le 15/12/2026 (C pour AI-EVAL, puis B) ; la représentation des payloads multimodaux le 23/12/2026 (D pour F-D2).
- **Allègement avant la défense MVP** : A porte seul le chemin critique. B branche les hooks sur l'exécuteur (M-B4), la vue d'ensemble de l'architecture est rédigée à quatre (M-T11), et B relit chaque tâche de A le jour même pour pouvoir la reprendre.

### 2.3 Rôle B — Authentification, services et hooks (Thomas)

- **Socle porté** : BASE-01 à BASE-06 (comptes, authentification locale, OIDC, liaison des identités, abonnements, accès délégué), BASE-07 pour les connecteurs GitHub, Telegram, Gmail et Notion, BASE-14 (hooks), BASE-21 (contrat OpenAPI et test de conformité).
- **Responsabilités** : squelette du serveur ; cadre OAuth2 et stockage des identifiants délégués ; planificateur de hooks et déduplication ; création des applications OAuth chez les fournisseurs ; notes de preuve des features SEC.
- **Features additionnelles** : AI-GUARD (2), SEC-CRYPTO (2), SEC-DEPS (1 ; le scan tourne dans la CI posée par D en M-D2).
- **Ce que les autres attendent de B** : le serveur qui sert le contrat le 01/12/2026 (tous, livré) ; l'authentification locale, prévue le 02/12/2026 (C, D, livrée le 08/12/2026) ; le planificateur de hooks le 09/12/2026 (A, D) ; le connecteur GitHub le 12/12/2026 à midi et la REAction Telegram le 12/12/2026 au soir (tous, pour les intégrations I-2 et I-3) ; l'endpoint de santé par dépendance le 13/12/2026, réalisé pour le compte de D (M-D5).

### 2.4 Rôle C — Client web (Arthur)

- **Socle porté** : BASE-15 (client web), BASE-16 (builder), BASE-19 et BASE-20 côté web (accessibilité, internationalisation).
- **Responsabilités** : application web cliente pure ; parcours d'inscription, de connexion et d'abonnement ; builder alimenté par `about.json` ; historique des runs ; audit d'accessibilité web.
- **Features additionnelles** : AI-REVIEW (2), AI-EVAL (2), AI-PROMPT (1).
- **Ce que les autres attendent de C** : la relecture « côté client » de chaque évolution du contrat OpenAPI ; le builder capable de créer une AREA le 12/12/2026 (intégration I-2), puis le workflow du MVP le 13/12/2026 (intégration I-3) ; le gabarit d'ADR et l'ADR-0001 le 13/12/2026 (tous, pour ENG-ADR) ; la première comparaison datée d'AI-PROMPT le 16/12/2026 et la première mesure datée d'AI-EVAL le 23/12/2026.

### 2.5 Rôle D — Client mobile et plateforme (Léo)

- **Socle porté** : BASE-17 et BASE-18 (client Android, adresse du serveur), BASE-19 et BASE-20 côté mobile, BASE-22 (Docker Compose, APK), BASE-23 (CI/CD), BASE-07 pour le connecteur Discord.
- **Responsabilités** : initialisation du dépôt ; Docker Compose et production de l'APK ; pipeline (lint, tests, build, scans) ; déploiement reproductible puis automatisé ; application Android ; audit d'accessibilité mobile ; procédure `HOWTOCONTRIBUTE.md` ; gabarit et index des ADR ; workflow de démonstration et tests fonctionnels finaux.
- **Features additionnelles** : SYS-HEALTH (1), SYS-SECRETS (1), ENG-EXT (2), ENG-ADR (1, référent : chaque membre rédige les ADR de son périmètre). Pour ENG-EXT, A construit l'interface de nœud et le registre (M-A2, socle) ; D répond des critères, de la procédure et de sa démonstration.
- **Ce que les autres attendent de D** : le dépôt initialisé le 30/11/2026 (tous, livré) ; `docker compose up` fonctionnel le 01/12/2026 (tous, livré) ; la CI le 08/12/2026 au soir, au lieu du 02/12/2026 (tous) ; le `README.md` d'exploitation et la recette depuis un clone neuf le 13/12/2026 (tous, pour la défense MVP) ; l'instance déployée sur le VPS le 15/12/2026, après la défense : le sujet n'exige au MVP qu'un lancement reproductible par Docker Compose.

### 2.6 Écarts avec PROJECT.md

| # | Écart | Raison | Coût |
|---|---|---|---|
| E1 | **BASE-08 (découverte) passe du rôle B au rôle A.** | `about.json` est généré depuis le registre de nœuds, que A construit (M-A2) et dont dépend le critère 5 d'ENG-EXT. Un seul rôle évite un second catalogue. | Aucun : même journée que l'interface de nœud (M-A2). |
| E2 | **Le connecteur Discord est réalisé par D, pas par B.** | B porte déjà quatre connecteurs, OAuth2, les hooks et deux features de catégorie 2. Ce transfert ramène B à 21 jours. | 0,75 j pour D. |
| E3 | **Le test de conformité OpenAPI est attribué à B** et avancé au 16/12/2026. | PROJECT.md ne l'attribue à personne et le risque R6 demande de le poser avant le jalon 2. | 0,25 j pour B. |
| E4 | **L'implémentation déterministe d'AI-NODE et l'OIDC arrivent le 15/12/2026**, et non en « semaine 3 » comme dans la section 7.5 de PROJECT.md. | Avec trois jours travaillés par semaine, la semaine du 07/12/2026 est entièrement prise par la première AREA de bout en bout. | La parade du risque R2 est retardée de six jours. |
| E5 | **SYS-HEALTH est livré le 09/12/2026**, et non en semaine 2. | Il dépend du planificateur de hooks (08/12/2026), qu'il doit surveiller. | Aucun. |
| E6 | **La première comparaison datée d'AI-PROMPT est avancée au 16/12/2026**, avant le MVP. PROJECT.md la plaçait en phase 3. | Deux comparaisons espacées dans le temps sont exigées : la première doit être produite tôt. | 0,75 j pour C avant le MVP. |
| E7 | **Le travail prévu en semaine 1 par PROJECT.md n'a pas eu lieu** (POC, dépôt, CI minimale). Il est reporté sur les 30/11/2026, 01/12/2026 et 02/12/2026. | Constat : le dépôt n'a aucun commit au 30/11/2026. | Chaque comparaison se rédige en une demi-journée ; l'exploration de code du 01/12/2026 tient lieu de preuve pratique (risque [P1](#81-risques-propres-au-planning)). |
| E8 | **Les quatre blocs A à D de la phase 3 sont compressés en trois semaines de construction et une semaine de clôture.** | Le rendu final est fixé au 17/01/2027, soit quatre semaines après le MVP. | Plus aucun temps mort entre les blocs. |
| E9 | **Le jalon Plan est défendu le 02/12/2026 à 14 h**, et non à J0 + 7 jours. Ses livrables suivent la précision pédagogique : exploration de code plutôt que POC, accessibilité dans les comparaisons, planification de la liste des AREA. | Précision reçue le 30/11/2026. | Une demi-journée de construction en moins par membre le 02/12/2026 : M-A2, M-B2, M-C2 et M-D2 passent de 0,75 à 0,5 jour, et l'intégration I-1 glisse au 07/12/2026 (risque P9). |
| E10 | **Le jalon MVP est défendu le 14/12/2026 à 11 h 15**, et non à J0 + 28 jours. Le MVP se limite aux attendus de la défense ; le déploiement sur le VPS, l'OIDC, le socle d'AI-NODE et la première comparaison d'AI-PROMPT passent juste après. | Date communiquée à l'équipe ; attendus publiés par l'équipe pédagogique. | Week-end des 12 et 13/12/2026 mobilisé (8 jours-personne). Points observables à la défense : 8 au lieu des 10 engagés (risque P10). |
| E11 | **SEC-CRYPTO démarre avant le MVP** (M-B9), au lieu du 22/12/2026. | Il faut 7 points observables à la défense sans AI-NODE ni AI-PROMPT, reportés après le 14/12/2026 ; le dump « avant chiffrement » doit de toute façon être capturé avant tout chiffrement. | 0,75 jour de F-B1 avancé au 12/12/2026 ; F-B1 passe de 2 à 1,25 jour. |

La répartition des points (5 par rôle) et celle des features additionnelles sont **identiques** à PROJECT.md (section 8.1).

---

## 3. Planning semaine par semaine

Chaque cellule renvoie aux identifiants de la [section 4](#4-liste-détaillée-des-tâches). Les tâches « Tous » occupent environ un quart de journée, sauf mention contraire.

### S1 — du 23/11/2026 au 29/11/2026

**Semaine écoulée.** PROJECT.md y prévoyait la lecture du sujet, les POC et l'initialisation du dépôt. Constat au 30/11/2026 : le dépôt ne contient aucun commit, seulement `ressources/PROJECT.md` et les trois PDF du sujet. Aucun livrable du jalon Plan n'est commité.

### S2 — du 30/11/2026 au 06/12/2026

**Objectif.** Réussir la défense du jalon Plan le mercredi 02/12/2026 à 14 h, avec une exploration de code par membre qui sert aussi de squelette au produit.

| Rôle | Lundi 30/11/2026 | Mardi 01/12/2026 | Mercredi 02/12/2026 — **défense Plan à 14 h** |
|---|---|---|---|
| **Tous** | P-01 rôles et sélection · P-02 services et liste des AREA · P-07 questions d'architecture · P-08 stack tranchée (fin de journée) | M-T1 atelier contrat OpenAPI et interfaces (matin) | P-10 finalisation, relecture croisée, répétition (matin) · P-11 défense et débrief (14 h) |
| **A · Gabin** | P-03 comparaison et document persistance | M-A1 exploration : persistance et schéma v1 | M-A2 interface de nœud, registre, `about.json` (après la défense) |
| **B · Thomas** | P-04 comparaison et document back-end | M-B1 exploration : serveur et OpenAPI servi · P-09 applications OAuth | M-B2 comptes et authentification locale (après la défense) |
| **C · Arthur** | P-05 comparaison et document front-end | M-C1 exploration : web, i18n, accessibilité | M-C2 écrans d'inscription et de connexion (après la défense) |
| **D · Léo** | P-06 dépôt, scan de secrets, GitHub Project, méthode | M-D1 exploration : Docker Compose, APK, comparaison mobile | M-D2 CI, scan de secrets, SEC-DEPS (après la défense) |

**Déroulé.** Le 30/11/2026 : P-01 puis P-02 ensemble le matin, comparaisons et documents chacun le sien (P-03 à P-06), puis P-07 et la décision de stack P-08 en fin de journée. Le 01/12/2026 : atelier M-T1 le matin, puis une exploration de code par membre sur la stack retenue. Le 02/12/2026 : gel des livrables à 12 h (P-10), défense à 14 h (P-11), puis reprise de la construction.

#### Livrables attendus à la défense du 02/12/2026 à 14 h

| Livrable demandé | Tâches | Qui | Où le montrer |
|---|---|---|---|
| Documents justifiant les choix techniques : trois options comparées, accessibilité comprise | P-03, P-04, P-05, M-D1 (partie mobile), P-08 | A, B, C, D | `docs/tech-selection/` |
| Sélection des exigences additionnelles, justifiée | P-01 | Tous | `docs/planning/selection-features.md` |
| Répartition des responsabilités et découpage des tâches | P-01, P-06, P-10 | Tous, D pour l'outil | GitHub Project et ce planning |
| Gestion de projet et outils d'organisation | P-06 | D | `docs/planning/methode-outils.md` |
| Exploration de code : un mini-projet par membre | M-A1, M-B1, M-C1, M-D1 | A, B, C, D | Dépôt, avec `docker compose up` en démonstration |
| Planification de la liste des AREA | P-02 | Tous | `docs/planning/liste-areas.md` |
| Question d'architecture de chaque membre (exigée par le sujet) | P-07 | Tous | `docs/planning/questions-architecture.md` |

**Livraisons attendues entre rôles.** Tous figent le contrat et les interfaces le 01/12/2026 au matin (M-T1) : c'est ce qui permet ensuite à chacun d'avancer seul. D livre `docker compose up` le 01/12/2026 pour tous. B livre le squelette du serveur le 01/12/2026 pour A (M-A2). A livre l'outillage de migrations le 01/12/2026 pour B (M-B2).

### S3 — du 07/12/2026 au 13/12/2026

**Objectif.** Le workflow du MVP (un trigger, deux réactions, une condition) tourne de bout en bout depuis un clone neuf, se teste sur le web et sur le mobile, et 8 points de catalogue sont démontrables. **Gel du MVP le dimanche 13/12/2026 à 18 h.**

**Constat du 08/12/2026.** M-B2 et M-B3 ont été fusionnées le 08/12/2026 à 12 h 30. M-A2, M-A3, M-C3, M-D2 et M-D3 ne le sont pas, M-C2 l'est en partie (inscription, le 03/12/2026), et les intégrations M-T2 et M-T3 n'ont laissé aucune trace dans le dépôt. La semaine est replanifiée à partir du mardi 08/12/2026 après-midi ([révision v1.7](#95-journal-des-révisions)).

| Rôle | Mardi 08/12/2026 (après-midi) | Mercredi 09/12/2026 | Samedi 12/12/2026 (réserve mobilisée) | Dimanche 13/12/2026 — **gel à 18 h** |
|---|---|---|---|---|
| **Tous** | M-T9 replanification, confirmation des présences du week-end | M-T3 atelier décisions du moteur et des hooks (début de matinée) · M-T2 intégration I-1 (fin de journée) ; tout est fusionné avant le jeudi | M-T4 intégration I-2 (fin de journée) | M-T11 vue d'ensemble de l'architecture · M-T8 plan v2 et analyse des changements · M-T6 intégration I-3 et gel (18 h) |
| **A · Gabin** | M-A2 interface de nœud, registre, `about.json` | M-A3 modèle de workflow, validation, API | M-A5 exécuteur et runs (point d'entrée à midi) · M-A4 key paths (socle) | M-A6 nœud condition · M-A8 tests du moteur, ADR-0002, `workflow.md` |
| **B · Thomas** | M-B9 dump avant chiffrement · M-B4 hooks | M-B4 (fin) · M-B5 connecteur GitHub | M-B5 (fin) · M-B6 REAction Telegram · M-B9 chiffrement des tokens · branchement des hooks sur l'exécuteur (I-2) | M-D5 SYS-HEALTH, pour D · ADR-0003 (M-B4) |
| **C · Arthur** | M-C2 (fin) : confirmation et connexion | M-C3 services · M-C4 builder v1 (début) | M-C4 (fin) : liste et activation · M-C5 key paths et erreurs | M-C6 condition à deux branches · M-C9 gabarit d'ADR et ADR-0001 |
| **D · Léo** | M-D2 CI, scans de secrets et de dépendances | M-D3 Android : adresse du serveur, connexion | M-D4 mobile : liste et activation | M-D6 historique des runs · M-D8 `README.md` et recette depuis un clone neuf |

**Jeudi 10 et vendredi 11/12/2026.** Rien n'est planifié (hypothèse H2). Un membre disponible les consacre à sa tâche en retard, ou à relire les pull requests de A.

**Livraisons attendues entre rôles.** Trois sont bloquantes : l'interface de nœud de A (M-A2, le 08/12/2026 au soir) pour le connecteur de B (M-B5) ; l'API des workflows de A (M-A3, le 09/12/2026 au soir) pour le builder de C et le mobile de D, qui développent d'ici là contre le contrat et le serveur simulé ; le point d'entrée de l'exécuteur (M-A5, le 12/12/2026 à midi) pour le branchement des hooks par B. **M-A2 et M-A3 sont relues et fusionnées le jour même** : aucune branche de A ne passe le week-end.

#### Attendus de la défense MVP du 14/12/2026 à 11 h 15

Le MVP n'a pas besoin d'être joli, mais il doit fonctionner de bout en bout, de l'Action détectée jusqu'à la REAction exécutée. Chaque attendu publié par l'équipe pédagogique a ses tâches, son responsable et sa preuve.

| Attendu | Niveau | Tâches | Qui | Ce qu'on montre à la défense |
|---|---|---|---|---|
| Toutes les parties sont fonctionnelles et se lancent | **Obligatoire** | M-D1 (livrée), M-D2, M-T2, M-D8, M-T6, M-T7 | D | `docker compose up` depuis un clone neuf : base, migrations, serveur, web et APK ; le web joignable ; l'APK installé sur un téléphone et connecté au serveur dont l'adresse a été saisie |
| Un workflow entier et fonctionnel, testable sur le web et sur le mobile | **Obligatoire** | Serveur : M-A2 à M-A6, M-B4 à M-B6. Web : M-C2 à M-C6. Mobile : M-D3, M-D4, M-D6 | A, B, C, D | Sur le web : créer et activer l'AREA 2 dans le builder. Sur le mobile : la voir, la désactiver puis la réactiver, consulter l'historique de ses runs |
| Un produit déployable de façon reproductible (mêmes commandes, Docker Compose) | Attendu | M-D1, M-D8, M-T7 | D | Le `README.md` donne les commandes ; un membre qui n'est pas l'auteur relance la stack en ne suivant que lui |
| Un workflow de bout en bout : 1 trigger, au moins 2 réactions, 1 condition | Attendu | M-A6, M-C6, M-T6 | A, C | [AREA 2](../docs/planning/liste-areas.md#3-liste-des-area-planifiées) : une issue GitHub dont le titre contient « urgent » produit un message Telegram puis un commentaire ; une autre issue, un commentaire seul. Tous les clients sont fermés pendant le déclenchement |
| Une première documentation technique de l'architecture centrale | Attendu | M-T11, M-A8, ADR-0001 à ADR-0003 (M-C9, M-A8, M-B4) | Tous, consolidée par A | `docs/architecture/README.md` : comment serveur, moteur, hooks, connecteurs, base, web et mobile s'organisent, et pourquoi ; puis `workflow.md`, `persistance.md`, `identifiants-delegues.md` et `docs/adr/` |
| Un plan mis à jour, avec l'analyse écrite des changements depuis la défense Plan | Attendu | M-T9 (v1.7), M-T8 (v2) | Tous | Ce planning en v2 et son journal ; `docs/planning/revision-mvp.md` : chaque changement, sa preuve déclenchante et son coût |
| Une progression observable sur au moins un tiers des points retenus, soit 7 sur 20 | Attendu | Voir le tableau suivant ; bilan dans M-T6 | Chaque porteur | 8 points démontrés en direct, pas seulement commencés ; tableau « critère, état, preuve » dans `docs/planning/criteres-mvp.md` |
| Une sélection de features révisée, dernière occasion avant le gel | Optionnel | M-T8, [section 8.3](#83-décision-à-prendre-le-13122026) | Tous | La décision, maintien ou retrait, et sa justification dans `docs/planning/revision-mvp.md` |

S'y ajoutent les attendus de la [section 7.3 de PROJECT.md](PROJECT.md#73-jalon-2--minimum-viable-product) : des tests couvrent les comportements importants (règle commune de fin de tâche), linter, tests et build tournent à chaque contribution (M-D2), la description OpenAPI couvre les endpoints du MVP (chaque tâche qui en ajoute un), et **chaque membre explique sa propre contribution** (répétition M-T10).

**Points de catalogue démontrés à la défense.** 8 points pour 7 exigés, soit une feature de marge seulement : une feature non démontrable le 13/12/2026 à 18 h est signalée dans M-T6.

| Feature | Points | Critères observables le 14/12/2026 | Preuve montrée | Tâches |
|---|---|---|---|---|
| ENG-EXT | 2 | 1, 2, 3, 5 | Interface de nœud documentée ; registre alimenté au démarrage ; les composants GitHub et Telegram dans `about.json` et dans les deux clients ; le commit du connecteur Telegram ne touche que ce connecteur | M-A2, M-B5, M-B6 |
| SEC-CRYPTO | 2 | 1, 2, 3, 6 | Dump avant chiffrement dans `docs/security-evidence/` ; texte chiffré lisible en base ; clé passée par l'environnement ; un octet modifié refusé par un test | M-B9 |
| ENG-ADR | 1 | 1, 2, 4 | Trois ADR datés, avec statut et alternatives, dont un sur le moteur | M-C9, M-A8, M-B4 |
| SYS-HEALTH | 1 | 1 à 5 | Conteneur de la base arrêté : l'endpoint de santé la désigne, répond en échec et en moins d'une seconde, sans secret | M-D5 |
| SYS-SECRETS | 1 | 1 à 5 | Faux secret refusé en pre-commit et en CI ; historique scanné ; clone neuf démarré avec `.env.example` seul ; aucun secret dans les logs d'un run | P-06, M-D1, M-D2, M-D8 |
| SEC-DEPS | 1 | 1, 2 | Scan des dépendances du serveur et des deux clients en CI ; seuil déclaré et bloquant | M-D2 |
| **Total** | **8** | | | |

### S4 — du 14/12/2026 au 20/12/2026

**Objectif.** Défendre le jalon MVP le lundi 14/12/2026 à 11 h 15, puis réaliser les tâches reportées du MVP.

| Rôle | Lundi 14/12/2026 — **défense MVP à 11 h 15** | Mardi 15/12/2026 | Mercredi 16/12/2026 |
|---|---|---|---|
| **Tous** | 8 h 30 : M-T7 corrections bloquantes et rejeu depuis un clone neuf (I-4) · 10 h : M-T10 répétition · 11 h 15 : défense · après-midi : débrief (M-T10) et M-T5 décisions IA | — | — |
| **A · Gabin** | (M-T7, M-T10, M-T5) | M-A7 AI-NODE : abstraction et implémentation déterministe | M-A9 compléments du moteur reportés du MVP et retours de la défense |
| **B · Thomas** | (M-T7, M-T10, M-T5) | M-B7 OIDC et liaison des identités | F-B7 Action Telegram · M-B8 conformité OpenAPI en CI |
| **C · Arthur** | (M-T7, M-T10, M-T5) | M-C7 historique des runs, OIDC, tests, audit intermédiaire | M-C8 AI-PROMPT : **première comparaison datée** |
| **D · Léo** | (M-T7, M-T10, M-T5) | M-D7 déploiement sur le VPS | M-D9 catalogue mobile, audit intermédiaire du mobile |

**Marge.** Du 17/12/2026 au 20/12/2026 : aucun travail planifié. Le week-end des 19 et 20/12/2026 n'est mobilisé que si une tâche reportée du MVP n'est pas fusionnée le 16/12/2026.

**Livraisons attendues entre rôles.** Aucune n'est bloquante. A et C alignent leurs implémentations déterministes sur l'interface décidée le 14/12/2026 après-midi (M-T5).

### S5 — du 21/12/2026 au 27/12/2026

**Objectif.** Solder les reports du MVP, puis lancer les features de catégorie 2 et 3.

| Rôle | Lundi 21/12/2026 — **rattrapage** | Mardi 22/12/2026 | Mercredi 23/12/2026 |
|---|---|---|---|
| **Tous** | F-T0 point d'étape, puis rattrapage des tâches non fusionnées | — | — |
| **A · Gabin** | (F-T0) | F-A7 AI-MULTIMODAL : payloads et nœud | F-A7 (suite) |
| **B · Thomas** | (F-T0) | F-B1 SEC-CRYPTO : fin | F-B1 (fin le matin) |
| **C · Arthur** | (F-T0) | F-C1 AI-EVAL : jeu labellisé et commande | F-C1 : **première mesure datée** |
| **D · Léo** | (F-T0) | F-D8 ENG-EXT : procédure et nœud trivial | F-D9 workflow à 4 réactions, tests du moteur |

### S6 — du 28/12/2026 au 03/01/2027

**Objectif.** Les nœuds de revue, de garde et multimodal fonctionnent dans un workflow. Le déploiement est automatisé.

| Rôle | Lundi 28/12/2026 | Mardi 29/12/2026 | Mercredi 30/12/2026 |
|---|---|---|---|
| **Tous** | Point hebdomadaire (30 minutes) | — | F-T1 intégration I-5 (fin de journée) |
| **A · Gabin** | F-A2 AI-REVIEW : partie moteur | F-A2 (suite) | F-A1 AI-NODE : fournisseur réel et contrôles de coût |
| **B · Thomas** | F-B2 connecteur Gmail | F-B3 AI-GUARD : frontière et données personnelles | F-B3 (suite) |
| **C · Arthur** | F-C2 AI-PROMPT : version en configuration, rollback | F-C3 AI-REVIEW : interface web | F-C3 (suite) |
| **D · Léo** | F-D2 AI-MULTIMODAL : limites, formats, rétention | F-D3 déploiement automatisé | F-D4 mobile : OIDC et abonnements |

**Livraisons attendues entre rôles.** A fige le contrat de l'API des revues le 28/12/2026 : C (F-C3) et D (F-D6) développent contre ce contrat et se branchent sur le moteur à l'intégration I-5.

### S7 — du 04/01/2027 au 10/01/2027

**Objectif.** Tous les critères d'acceptation sont observables et les quotas sont atteints sur les deux clients. Gel des features le 06/01/2027 au soir.

| Rôle | Lundi 04/01/2027 | Mardi 05/01/2027 | Mercredi 06/01/2027 — **gel des features** |
|---|---|---|---|
| **Tous** | F-T2 revue critère par critère | — | F-T3 intégration I-6 (fin de journée) |
| **A · Gabin** | F-A1 (suite) | F-A1 (fin) · F-A3 AI-NODE : cache et dry run | F-A3 (fin) · F-A4 AI-NODE : deux cas d'usage |
| **B · Thomas** | F-B4 AI-GUARD : corpus et journal | F-B5 connecteur Notion | F-B6 preuves SEC-CRYPTO et SEC-DEPS, tests des hooks |
| **C · Arthur** | F-C4 web : dry run, limites, nouveaux nœuds | F-C5 **deuxièmes mesures datées** AI-EVAL et AI-PROMPT | F-C6 audit d'accessibilité web, i18n |
| **D · Léo** | F-D5 connecteur Discord, catalogue mobile | F-D6 mobile : revues, audit d'accessibilité, i18n | F-D7 preuve SYS-SECRETS |

**Marge.** Du 07/01/2027 au 10/01/2027 : aucun travail planifié. Le week-end des 09 et 10/01/2027 n'est mobilisé que si un critère n'est pas observable à l'intégration I-6.

### S8 — du 11/01/2027 au 17/01/2027

**Objectif.** Recette complète, documentation finale, post-mortem et répétition. Gel du produit le 13/01/2027. Rendu avant le 17/01/2027 à 23:42.

| Rôle | Lundi 11/01/2027 | Mardi 12/01/2027 | Mercredi 13/01/2027 — **gel du produit** |
|---|---|---|---|
| **Tous** | R-01 recette depuis un clone neuf, rejeu croisé de chaque critère (I-7) | R-02 documentation finale · R-03 enregistrement de secours | R-04 post-mortem et planning final · R-05 présentation, répétition, étiquette de version (I-8) |

Chaque rôle traite son périmètre dans R-01 et R-02. **Marge.** Du 14/01/2027 au 17/01/2027 : corrections bloquantes uniquement (R-06), le week-end des 16 et 17/01/2027.

---

## 4. Liste détaillée des tâches

**Lecture.** Les identifiants commencent par `P` (jalon Plan), `M` (phase MVP), `F` (phase finale) ou `R` (recette et rendu). La lettre suivante désigne le rôle ; `T` désigne une tâche commune. La charge est en jours ; pour une tâche « Tous », elle s'entend **par membre**. 

**Deux colonnes de dépendances.** « Bloquée par » liste ce sans quoi la tâche ne peut pas démarrer. « Se branche sur » liste ce dont elle a besoin seulement pour être raccordée au reste : elle se développe contre le contrat, un serveur simulé ou un bouchon, et le raccordement se fait au point d'intégration suivant. Une dépendance bloquante datée du même jour signifie que la tâche vient après elle dans la journée.

**Règle commune de fin de tâche.** En plus du critère indiqué, une tâche n'est terminée que si le code est fusionné par pull request avec la CI verte, les tests des chemins de succès et d'échec sont écrits, le contrat OpenAPI est à jour quand un endpoint change, et la documentation concernée est à jour ([PROJECT.md, section 8.2](PROJECT.md#82-conventions-de-travail)). Les tests et la documentation ne sont donc pas des tâches de fin de projet.

### 4.1 Jalon Plan — du 30/11/2026 au 02/12/2026

| Id | Tâche | Rôle | Feature | Début | Fin | Charge | Bloquée par | Se branche sur | Terminée quand |
|---|---|---|---|---|---|---|---|---|---|
| P-01 | Attribuer les rôles A à D ; valider la sélection des 12 features, sa justification d'apprentissage et le responsable de chacune | Tous | Jalon 1 | 30/11/2026 | 30/11/2026 | 0,15 | — | — | `docs/planning/selection-features.md` est commité avec un nom par rôle et un responsable par feature |
| P-02 | Arrêter les décisions du jalon 1 : les 5 services, leurs Actions et REActions et la liste des AREA visées, avec un cas d'usage réel et une semaine de livraison pour chacune ; le fournisseur OIDC, les deux langues, la méthode, la cible de déploiement | Tous | BASE-07, Jalon 1 | 30/11/2026 | 30/11/2026 | 0,15 | P-01 | — | `docs/planning/liste-areas.md` est commité ; les décisions sont reportées dans PROJECT.md (section 4.2 et points ouverts 6 à 8 et 14 à 16) |
| P-03 | Comparer trois options de persistance et rédiger le document de sélection | A | Jalon 1 | 30/11/2026 | 30/11/2026 | 0,5 | P-01 | — | `docs/tech-selection/persistance.md` compare au moins trois options sur des critères dont la sécurité, et conclut ; la preuve pratique vient de l'exploration M-A1 |
| P-04 | Comparer trois options de back-end et rédiger le document de sélection | B | Jalon 1 | 30/11/2026 | 30/11/2026 | 0,5 | P-01 | — | `docs/tech-selection/back-end.md`, mêmes exigences ; la preuve pratique vient de l'exploration M-B1 |
| P-05 | Comparer trois options de front-end et rédiger le document de sélection, avec l'accessibilité comme critère explicite | C | Jalon 1 | 30/11/2026 | 30/11/2026 | 0,5 | P-01 | — | `docs/tech-selection/front-end.md` compare au moins trois options sur des critères dont la sécurité et l'accessibilité (WCAG AA, lecteurs d'écran, i18n), et conclut ; la preuve pratique vient de l'exploration M-C1 |
| P-06 | Initialiser le dépôt : premier commit, `.gitignore`, `.env.example`, scan de secrets en pre-commit, protection de `main` ; créer le GitHub Project et y importer les tâches de ce planning ; rédiger la méthode de gestion de projet et les outils | D | SYS-SECRETS, BASE-23, Jalon 1 | 30/11/2026 | 30/11/2026 | 0,5 | P-01 | P-02 | Un commit contenant un faux secret est refusé en local ; `docs/planning/methode-outils.md` est commité ; chaque tâche P et M existe dans le GitHub Project avec son responsable, ses dates et ses dépendances |
| P-07 | Formuler la question d'architecture significative de chaque membre | Tous | Jalon 1 | 30/11/2026 | 30/11/2026 | 0,05 | P-01 | — | `docs/planning/questions-architecture.md` contient quatre questions, une par membre, avec la manière de les investiguer |
| P-08 | Trancher la stack (back-end, web, mobile, persistance) à partir des trois comparaisons, en fin de journée | Tous | Jalon 1 | 30/11/2026 | 30/11/2026 | 0,15 | P-03, P-04, P-05 | — | La stack figure en section 4.2 de PROJECT.md ; chaque membre sait sur quelle technologie porte son exploration du 01/12/2026 |
| P-09 | Créer les applications OAuth2 des services retenus et le client OIDC chez les fournisseurs | B | BASE-03, BASE-06 | 01/12/2026 | 01/12/2026 | 0,25 | P-02 | — | Les identifiants client des trois services OAuth2 et du fournisseur OIDC sont obtenus, conservés hors du dépôt, et leurs variables figurent dans `.env.example` avec des valeurs fictives |
| P-10 | Finaliser les livrables de la défense : compléter les documents de sélection avec les preuves issues des explorations, vérifier le GitHub Project, faire relire chaque livrable par un membre qui ne l'a pas écrit, répéter la présentation | Tous | Jalon 1 | 02/12/2026 | 02/12/2026 | 0,25 | P-02, P-06, P-07, P-08, M-A1, M-B1, M-C1, M-D1 | — | Les sept livrables de la défense sont sur `main` à 12 h ; chaque membre sait présenter sa partie et sa question d'architecture |
| P-11 | Défense du jalon Plan à 14 h ; débrief et report des retours dans ce planning | Tous | Jalon 1 | 02/12/2026 | 02/12/2026 | 0,25 | P-10 | — | Les retours sont consignés au journal des révisions et les tâches concernées sont ajustées dans le GitHub Project |

### 4.2 Phase MVP — du 01/12/2026 au 14/12/2026 à 11 h 15

**Replanification du 08/12/2026.** Les tâches non fusionnées au 08/12/2026 sont replacées sur le mardi 08/12/2026 après-midi, le mercredi 09/12/2026 et le week-end des 12 et 13/12/2026. Les charges sont réduites au strict besoin de la défense ; ce qui n'en relève pas est en [section 4.3](#43-tâches-reportées-du-mvp--du-14122026-au-21122026). Chaque journée est remplie à 100 %, tâches communes comprises.

#### Tâches communes

| Id | Tâche | Rôle | Feature | Début | Fin | Charge | Bloquée par | Se branche sur | Terminée quand |
|---|---|---|---|---|---|---|---|---|---|
| M-T1 | Atelier contrat et architecture : contrat OpenAPI v0 des endpoints du MVP (comptes, découverte, abonnements, workflows, runs, santé, erreurs) avec des exemples de réponses, dont un `about.json` d'exemple ; signature de l'interface de nœud ; décisions 18 à 22 de PROJECT.md (forme du builder, conteneurs, confirmation de compte, liaison des identités, schéma de `about.json`) | Tous | BASE-21 | 01/12/2026 | 01/12/2026 | 0,25 | P-08 | — | Le contrat v0 est fusionné après relecture par un membre serveur et un membre client ; un serveur simulé se lance à partir du contrat. Le gabarit d'ADR et l'ADR-0001, non faits, passent à M-C9 |
| M-T9 | Replanification après l'annonce de la défense MVP du 14/12/2026 à 11 h 15 et le constat de retard du 08/12/2026 : planning v1.7, premier jet de l'analyse des changements, `taches.tsv` et GitHub Project mis à jour | Tous | Jalon 2 | 08/12/2026 | 08/12/2026 | 0,05 | — | — | PLANNING.md v1.7, `docs/planning/revision-mvp.md` et `taches.tsv` sont fusionnés ; le GitHub Project porte les nouvelles dates ; chaque membre connaît ses tâches jusqu'au 14/12/2026 |
| M-T3 | Atelier décisions 23 à 27, en début de matinée : branche vide, valeurs manquantes, sémantique des échecs, événements des hooks, place des nœuds IA, de revue, multimodal et de garde dans le modèle | Tous | BASE-10, BASE-14, ENG-ADR | 09/12/2026 | 09/12/2026 | 0,1 | M-T1 | — | Les décisions sont consignées dans le ticket de M-T3 avant 10 h ; A et B codent dessus ; elles deviennent l'ADR-0002 (M-A8) et l'ADR-0003 (M-B4) |
| M-T2 | Intégration I-1 : stack de bout en bout, en fin de journée | Tous | BASE-22 | 09/12/2026 | 09/12/2026 | 0,1 | M-A2, M-B2, M-C2, M-D2 | — | Depuis un clone neuf, `docker compose up` démarre serveur, web et base ; l'interface OpenAPI s'affiche ; `about.json` sert les nœuds d'exemple ; un compte se crée, se confirme et se connecte depuis le web ; la CI est verte ; aucune branche ouverte ne passe le jeudi |
| M-T4 | Intégration I-2 : première AREA, en fin de journée | Tous | BASE-09 | 12/12/2026 | 12/12/2026 | 0,25 | M-A5, M-B5, M-C4, M-D4 | — | L'AREA 1 (nouvelle issue GitHub → commentaire), créée et activée dans le builder, se déclenche par un hook, tous les clients fermés ; le run apparaît dans l'API ; le workflow est visible et désactivable sur le mobile |
| M-T11 | Vue d'ensemble de l'architecture centrale : composants (serveur, moteur, hooks, connecteurs, base, web, mobile), leurs échanges, le trajet d'un événement de l'Action à la REAction, et la raison de chaque découpage. Chaque rôle rédige sa section, A consolide | Tous | BASE-25 | 13/12/2026 | 13/12/2026 | 0,1 | — | M-A8 | `docs/architecture/README.md` est fusionné et renvoie vers `workflow.md`, `persistance.md`, `identifiants-delegues.md` et les ADR ; un membre qui n'en est pas l'auteur l'explique en deux minutes |
| M-T8 | Planning v2 : report du réalisé au 13/12/2026 dans ce document et dans `docs/planning/revision-mvp.md` ; décision sur la sélection (décision 30, [section 8.3](#83-décision-à-prendre-le-13122026)) | Tous | Jalon 2 | 13/12/2026 | 13/12/2026 | 0,1 | M-T9 | M-T6 | PLANNING.md v2 et son journal sont fusionnés ; `docs/planning/revision-mvp.md` explique chaque changement depuis la défense Plan, sa preuve déclenchante et son coût ; la décision sur la sélection est écrite et justifiée |
| M-T6 | Intégration I-3 et **gel du MVP à 18 h** : workflow du MVP depuis un clone neuf, testé sur le web et sur le mobile ; tableau « critère, état, preuve » ; liste des corrections du 14/12/2026 au matin | Tous | BASE-10, Jalon 2 | 13/12/2026 | 13/12/2026 | 0,25 | M-A8, M-B6, M-B9, M-C6, M-D5, M-D6, M-D8 | — | L'AREA 2 s'exécute de bout en bout, tous les clients fermés, dans ses deux branches ; `docs/planning/criteres-mvp.md` montre au moins 7 points observables avec leur preuve ; après 18 h, seules les corrections bloquantes sont fusionnées |
| M-T7 | Intégration I-4, à 8 h 30 : corrections bloquantes issues de I-3 ; rejeu complet depuis un clone neuf par un membre qui n'a pas écrit le `README.md` ; étiquette `mvp` sur `main` | Tous | Jalon 2 | 14/12/2026 | 14/12/2026 | 0,15 | M-T6 | — | Le scénario de I-3 repasse depuis un clone neuf avant 10 h ; la version défendue est étiquetée |
| M-T10 | Répétition à 10 h, **défense du jalon MVP à 11 h 15**, débrief l'après-midi et report des retours dans ce planning | Tous | Jalon 2 | 14/12/2026 | 14/12/2026 | 0,6 | M-T7, M-T8, M-T11 | — | Chaque membre présente sa contribution et ses points de catalogue dans le temps imparti ; les retours sont au journal des révisions et dans le GitHub Project |

#### Rôle A — Moteur de workflows (Gabin)

| Id | Tâche | Rôle | Feature | Début | Fin | Charge | Bloquée par | Se branche sur | Terminée quand |
|---|---|---|---|---|---|---|---|---|---|
| M-A1 | Exploration de code puis squelette : outillage de migrations et schéma v1 (utilisateurs, identités, services, abonnements, identifiants délégués, workflows, nœuds, runs, événements) | A | BASE-10, BASE-25 | 01/12/2026 | 01/12/2026 | 0,75 | P-08 | M-T1 | Les migrations se rejouent sur une base vide, ce qui se montre à la défense ; chaque rôle peut ajouter les migrations de ses propres tables ; le schéma est décrit dans `docs/architecture/persistance.md` |
| M-A2 | Interface commune de nœud (validation, exécution, paramètres, clés publiées), registre alimenté au démarrage, `about.json` v1 généré depuis le registre. Prévue le 02/12/2026 | A | ENG-EXT, BASE-08, BASE-12 | 08/12/2026 | 08/12/2026 | 0,45 | M-T1, M-B1 | — | Deux nœuds d'exemple s'enregistrent sans toucher au moteur et apparaissent dans `about.json` avec identifiant, description et paramètres ; l'interface est documentée ; la tâche est fusionnée le 08/12/2026 au soir |
| M-A3 | Modèle de workflow (chaîne linéaire, une condition au plus, deux successeurs, branches terminales), validation structurelle à la sauvegarde, API de création, lecture, modification, activation | A | BASE-09, BASE-10, BASE-11 | 09/12/2026 | 09/12/2026 | 0,8 | M-A2, M-T3 | — | Les tests acceptent un workflow sans condition, à une réaction et à plus de quatre réactions ; ils refusent deux conditions, une condition imbriquée et des branches qui se rejoignent ; les endpoints sont dans le contrat ; la tâche est fusionnée le 09/12/2026 au soir |
| M-A5 | Exécuteur : parcours linéaire, états des runs, historique exposé par l'API ; point d'entrée appelé par le planificateur de hooks | A | BASE-13 | 12/12/2026 | 12/12/2026 | 0,4 | M-A3 | M-B4 | Le point d'entrée est fusionné à midi pour B ; un événement de hook lance un run ; un test couvre un run réussi et un run dont un nœud échoue, dans l'état documenté |
| M-A4 | Key paths, socle du MVP : substitution des clés publiées dans les paramètres, référence à une clé non déclarée refusée à la sauvegarde. Les valeurs manquantes passent à M-A9 | A | BASE-11, BASE-12 | 12/12/2026 | 12/12/2026 | 0,35 | M-A3 | M-A5 | Une référence à une clé non déclarée est refusée à la sauvegarde ; le titre de l'issue apparaît dans le message Telegram ; un test montre qu'une expression fournie par l'utilisateur reste du texte |
| M-A6 | Nœud condition : deux successeurs, branches terminales | A | BASE-10 | 13/12/2026 | 13/12/2026 | 0,3 | M-A5 | — | Un workflow avec condition exécute la bonne branche dans les deux cas ; la décision sur la branche vide est appliquée et testée ; la tâche est fusionnée avant 14 h |
| M-A8 | ADR-0002 (moteur de workflows) ; documentation du modèle ; vérification des tests du moteur sur les chemins de succès et d'échec | A | BASE-24, BASE-25, ENG-ADR | 13/12/2026 | 13/12/2026 | 0,25 | M-A6 | — | `docs/architecture/workflow.md` décrit le modèle, la sémantique des échecs et les décisions laissées au groupe ; l'ADR-0002 est commité avec ses alternatives et son statut ; la suite de tests du moteur tourne en CI |

#### Rôle B — Authentification, services et hooks (Thomas)

| Id | Tâche | Rôle | Feature | Début | Fin | Charge | Bloquée par | Se branche sur | Terminée quand |
|---|---|---|---|---|---|---|---|---|---|
| M-B1 | Exploration de code puis squelette du serveur : contrat OpenAPI servi avec interface navigable, format d'erreur commun, journalisation sans secret | B | BASE-21 | 01/12/2026 | 01/12/2026 | 0,5 | M-T1 | — | Le serveur démarre dans Compose et sert la description et son interface navigable, ce qui se montre à la défense |
| M-B2 | Comptes : inscription, confirmation, connexion locale, session | B | BASE-01, BASE-02 | 02/12/2026 | 02/12/2026 | 0,5 | M-B1, M-A1 | — | Les tests fonctionnels couvrent la création, la confirmation, la connexion, le mauvais mot de passe et le compte non confirmé |
| M-B3 | Cadre OAuth2 d'accès délégué (autorisation, retour, rafraîchissement), abonnement aux services, stockage des identifiants délégués | B | BASE-05, BASE-06 | 07/12/2026 | 07/12/2026 | 0,75 | M-B2, P-09 | — | Un utilisateur s'abonne à GitHub et accorde l'accès ; `docs/architecture/identifiants-delegues.md` décrit leur cycle de vie |
| M-B9 | SEC-CRYPTO, socle : capture du dump de la base avant chiffrement le 08/12/2026, avant toute autre modification des identifiants délégués ; le 12/12/2026, chiffrement authentifié des tokens délégués avec une clé passée par l'environnement, détection d'altération | B | SEC-CRYPTO | 08/12/2026 | 12/12/2026 | 0,45 | M-B3 | — | Critères 1, 2, 3 et 6 observables : le dump nettoyé montrant les tokens en clair est dans `docs/security-evidence/` ; la base ne contient plus que du texte chiffré ; un octet modifié est refusé par un test ; la variable de la clé figure dans `.env.example` avec une valeur fictive |
| M-B4 | Hooks : planificateur autonome par interrogation périodique, identification et persistance des événements, déduplication ; branchement sur l'exécuteur à l'intégration I-2 ; ADR-0003 (événements des hooks) le 13/12/2026 | B | BASE-14, ENG-ADR | 08/12/2026 | 13/12/2026 | 0,85 | M-B3 | M-T3, M-A5 | Une occurrence rejouée ne déclenche qu'une fois ; le planificateur tourne sans client, survit à un redémarrage et expose une sonde de santé ; un événement GitHub lance un run ; l'ADR-0003 est commité avec ses alternatives et son statut |
| M-B5 | Connecteur GitHub (OAuth2) : Action « nouvelle issue », REActions « commenter une issue » et « créer une issue » | B | BASE-07 | 09/12/2026 | 12/12/2026 | 0,7 | M-B3, M-B4, M-A2 | — | Le commit ne touche que le connecteur et son enregistrement ; les composants apparaissent dans `about.json` et sur les deux clients sans modification de leur code ; la tâche est fusionnée le 12/12/2026 à midi |
| M-B6 | Connecteur Telegram (bot), partie MVP : REAction « envoyer un message ». L'Action « message reçu » passe à F-B7 | B | BASE-07, ENG-EXT | 12/12/2026 | 12/12/2026 | 0,2 | M-B5 | — | Le commit ne touche que le connecteur et son enregistrement (critère 3 d'ENG-EXT) ; la REAction apparaît dans `about.json` et sur les deux clients sans modification de leur code ; le workflow du MVP dispose de ses deux réactions |
| M-D5 | SYS-HEALTH : endpoint de santé par dépendance (base, planificateur de hooks, fournisseurs d'authentification), vérifications bornées. Réalisée par B, auteur de `/health` ; D reste porteur et vérifie les critères à I-3 | B (pour D) | SYS-HEALTH | 13/12/2026 | 13/12/2026 | 0,35 | M-B1, M-B4 | M-B3 | Les cinq critères sont observables : base arrêtée identifiée, statut d'échec, réponse en moins d'une seconde, aucun secret exposé |

#### Rôle C — Client web (Arthur)

| Id | Tâche | Rôle | Feature | Début | Fin | Charge | Bloquée par | Se branche sur | Terminée quand |
|---|---|---|---|---|---|---|---|---|---|
| M-C1 | Exploration de code puis squelette web : routage, i18n en deux langues dès le premier écran, règles d'accessibilité dans le linter, client d'API et serveur simulé issus du contrat, image Docker | C | BASE-15, BASE-19, BASE-20 | 01/12/2026 | 01/12/2026 | 0,75 | P-08 | M-T1 | L'application se construit dans Compose et affiche un écran traduit dans les deux langues, ce qui se montre à la défense ; le linter signale une erreur d'accessibilité volontaire |
| M-C2 | Écrans d'inscription, de confirmation et de connexion ; session conservée. Inscription fusionnée le 03/12/2026 ; confirmation et connexion le 08/12/2026 | C | BASE-01, BASE-02, BASE-15 | 02/12/2026 | 08/12/2026 | 0,95 | M-C1 | M-B2 | Le parcours fonctionne au clavier, dans les deux langues, contre le serveur réel |
| M-C3 | Écrans des services : catalogue lu depuis `about.json`, abonnement, lancement de l'autorisation OAuth2 | C | BASE-05, BASE-08 | 09/12/2026 | 09/12/2026 | 0,4 | M-C2 | M-A2, M-B3 | Aucun service n'est codé en dur : un nœud ajouté côté serveur apparaît sans modifier le client |
| M-C4 | Builder v1 : un trigger et des réactions en chaîne, formulaires de paramètres générés depuis `about.json`, sauvegarde ; liste des workflows, activation et désactivation | C | BASE-16 | 09/12/2026 | 12/12/2026 | 0,75 | M-C3 | M-A3 | Une AREA est créée, sauvegardée et activée depuis le builder ; la liste montre son état |
| M-C5 | Builder v2 : insertion de key paths choisis parmi les clés déclarées ; affichage des erreurs de validation du serveur sur le nœud concerné | C | BASE-16, BASE-12 | 12/12/2026 | 12/12/2026 | 0,4 | M-C4 | M-A4 | Une référence invalide refusée par le serveur est signalée sur le nœud concerné |
| M-C6 | Builder v3 : condition à deux branches | C | BASE-16, BASE-10 | 13/12/2026 | 13/12/2026 | 0,35 | M-C5 | M-A6 | Le workflow du MVP (AREA 2) se compose entièrement depuis le builder, au clavier |
| M-C9 | Gabarit d'ADR daté avec statut, index `docs/adr/README.md` et ADR-0001 (stack) tiré des documents de sélection, pour le compte de D, référent ENG-ADR | C (pour D) | ENG-ADR | 13/12/2026 | 13/12/2026 | 0,2 | — | — | Le gabarit, l'index et l'ADR-0001 sont commités dans `docs/adr/` et relus par D |

#### Rôle D — Client mobile et plateforme (Léo)

| Id | Tâche | Rôle | Feature | Début | Fin | Charge | Bloquée par | Se branche sur | Terminée quand |
|---|---|---|---|---|---|---|---|---|---|
| M-D1 | Exploration de code puis squelette : Docker Compose (serveur, web, base, build de l'APK), application Android minimale, `.env.example` complet, secrets passés par l'environnement ; partie mobile du document de sélection front-end | D | BASE-22, SYS-SECRETS | 01/12/2026 | 01/12/2026 | 0,75 | P-06, P-08 | — | Depuis un clone neuf et le seul `.env.example`, `docker compose up` démarre la stack et produit un APK installable, ce qui se montre à la défense ; trois options mobiles sont comparées, accessibilité comprise |
| M-D2 | CI : linter, tests et build à chaque contribution pour les trois composants ; scan de secrets sur le contenu et l'historique ; scan des dépendances bloquant au-delà d'un seuil déclaré. Prévue le 02/12/2026 | D | BASE-23, SEC-DEPS, SYS-SECRETS | 08/12/2026 | 08/12/2026 | 0,45 | M-D1 | — | Une pull request avec une erreur de lint échoue visiblement ; la CI lance les tests du serveur, dont le test de conformité OpenAPI ; le scan couvre le serveur et les deux clients ; le seuil est documenté |
| M-D3 | Squelette Android : adresse du serveur configurable, i18n en deux langues, connexion locale, règles d'accessibilité. L'inscription sur le mobile passe à F-D4 | D | BASE-17, BASE-18, BASE-20 | 09/12/2026 | 09/12/2026 | 0,8 | M-D1 | M-B2 | L'application installée se connecte à un serveur dont l'adresse est saisie dans l'application |
| M-D4 | Mobile : liste des workflows, activation et désactivation | D | BASE-17 | 12/12/2026 | 12/12/2026 | 0,75 | M-D3 | M-A3 | Désactiver un workflow sur le mobile se voit sur le web |
| M-D6 | Mobile : historique des runs de chaque workflow. Le catalogue des services passe à M-D9 | D | BASE-17 | 13/12/2026 | 13/12/2026 | 0,3 | M-D4 | M-A5 | Le mobile montre ce que chaque workflow a fait, run échoué compris |
| M-D8 | `README.md` d'exploitation (commandes, endpoints, artefacts) ; recette depuis un clone neuf avec le seul `.env.example` ; APK installé sur un appareil ; recherche de secrets dans les logs d'un run | D | SYS-SECRETS, BASE-22, BASE-25 | 13/12/2026 | 13/12/2026 | 0,25 | M-D2, M-D4 | — | Un membre qui n'a pas écrit le `README.md` relance la stack en ne suivant que lui ; aucun secret n'apparaît dans les logs ; l'APK installé atteint le serveur |

### 4.3 Tâches reportées du MVP — du 14/12/2026 au 21/12/2026

Tâches qui ne conditionnent pas la défense du 14/12/2026 : elles gardent leur date quand c'était possible (M-A7, M-B7, M-C7, M-C8, M-D7), pour ne pas décaler les preuves datées d'AI-PROMPT et d'AI-EVAL.

| Id | Tâche | Rôle | Feature | Début | Fin | Charge | Bloquée par | Se branche sur | Terminée quand |
|---|---|---|---|---|---|---|---|---|---|
| M-T5 | Décisions 28 et 29 (fournisseur de modèle, modalité multimodale, cas d'usage d'AI-NODE, métrique d'AI-EVAL) ; signature de l'interface d'accès au modèle ; confirmation des présences des 28, 29 et 30/12/2026 ; question tirée au sort sur un ADR | Tous | AI-NODE, AI-EVAL, AI-MULTIMODAL, ENG-ADR | 14/12/2026 | 14/12/2026 | 0,25 | M-T10 | — | Les décisions 28 et 29 sont consignées avec leur justification de coût et de confidentialité ; l'interface d'accès au modèle est signée |
| M-A7 | AI-NODE, socle : abstraction d'accès au modèle, implémentation déterministe, nœud IA avec clés publiées déclarées par instance | A | AI-NODE, ENG-ADR | 15/12/2026 | 15/12/2026 | 1 | M-A4, M-T5 | — | Le même workflow lancé deux fois en mode déterministe donne la même sortie sans trafic sortant ; un key path vers une clé non déclarée est refusé à la sauvegarde ; l'ADR-0005 (abstraction de modèle) est commité |
| M-B7 | Connexion OIDC et liaison des identités externes aux comptes locaux | B | BASE-03, BASE-04, ENG-ADR | 15/12/2026 | 15/12/2026 | 1 | M-B2, P-09 | — | La connexion par le fournisseur OIDC fonctionne ; l'ADR-0004 (liaison des identités) est commité ; un retour invalide est refusé par un test |
| M-C7 | Historique des runs sur le web ; connexion OIDC ; tests du parcours principal ; audit d'accessibilité automatisé des écrans existants | C | BASE-15, BASE-03, BASE-19, BASE-24 | 15/12/2026 | 15/12/2026 | 1 | M-C6 | M-A5, M-B7 | Les tests du parcours « inscription à création d'une AREA » tournent en CI ; les constats de l'audit sont notés dans `docs/accessibility/` |
| M-D7 | Déploiement reproductible sur le VPS, derrière un proxy HTTPS ; exploitation documentée dans `README.md` | D | BASE-22, BASE-25 | 15/12/2026 | 15/12/2026 | 1 | M-D2, M-D8, P-02 | — | Un autre membre redéploie l'instance en suivant le `README.md`, qui donne les commandes, les endpoints et les artefacts |
| M-A9 | Compléments du moteur reportés du MVP : valeurs manquantes selon l'ADR-0002, cas d'échec restants ; retours de la défense sur le moteur | A | BASE-11, BASE-12, BASE-24 | 16/12/2026 | 16/12/2026 | 1 | M-A8, M-T10 | — | Une valeur manquante suit la règle de l'ADR-0002 et un test le montre ; chaque retour de la défense sur le moteur est traité ou planifié |
| F-B7 | Connecteur Telegram : Action « message reçu » (texte, note vocale, photo) | B | BASE-07 | 16/12/2026 | 16/12/2026 | 0,5 | M-B6, M-B4 | — | Mêmes critères que M-B5 ; l'AREA 3 dispose de son trigger |
| M-B8 | Test de conformité OpenAPI branché en CI et démontré ; tests de l'authentification et des hooks rejoués en CI | B | BASE-21, BASE-24 | 16/12/2026 | 16/12/2026 | 0,5 | M-B5, M-D2 | — | Une réponse volontairement divergente fait échouer la CI |
| M-C8 | AI-PROMPT, socle : prompts dans des artefacts versionnés hors du code, jeu commité d'au moins dix entrées, commande de comparaison sur une implémentation déterministe portée par la feature, **première comparaison datée** | C | AI-PROMPT | 16/12/2026 | 16/12/2026 | 0,75 | M-T5 | M-A7 | La commande affiche la même mesure nommée pour deux versions, côte à côte, sans modèle ; la comparaison du 16/12/2026 est commitée dans `docs/ai/` avec les identifiants des versions ; l'implémentation déterministe respecte l'interface décidée en M-T5 |
| M-D9 | Mobile : catalogue des services lu depuis `about.json` ; audit d'accessibilité intermédiaire du mobile | D | BASE-17, BASE-08, BASE-19 | 16/12/2026 | 16/12/2026 | 1 | M-D6 | M-A2 | GitHub et Telegram apparaissent sans code spécifique ; les constats de l'audit sont notés dans `docs/accessibility/` |
| F-T0 | Point d'étape, puis rattrapage : tâches M non fusionnées le 16/12/2026 ; à défaut, démarrage anticipé des blocs du 22/12/2026 | Tous | Toutes | 21/12/2026 | 21/12/2026 | 1 | M-T10 | — | Toutes les tâches M sont fusionnées, ou réaffectées avec une date au journal des révisions ; le tableau « critère, état, preuve » est à jour |

### 4.4 Phase finale — du 22/12/2026 au 06/01/2027

Blocs par semaine et par feature. **À affiner au point d'étape du 21/12/2026 (F-T0)** : découpage en tâches d'une journée, critères ajustés à la stack et aux décisions du 14/12/2026 (M-T5).

| Id | Bloc | Rôle | Feature | Début | Fin | Charge | Bloquée par | Se branche sur | Terminé quand |
|---|---|---|---|---|---|---|---|---|---|
| F-A7 | AI-MULTIMODAL : représentation des payloads non textuels, nœud de conversion en texte, implémentation déterministe | A | AI-MULTIMODAL | 22/12/2026 | 23/12/2026 | 2 | M-A2, M-A4 | M-A7 | Critères 1 à 3 observables : un nœud ultérieur consomme le texte publié ; la représentation des payloads est documentée pour F-D2 |
| F-B1 | SEC-CRYPTO, fin : aucun token dans les logs d'un run, rotation de clé documentée et démontrée, premier jet de la note de preuve. Le socle est livré par M-B9 | B | SEC-CRYPTO | 22/12/2026 | 23/12/2026 | 1,25 | M-B9 | — | Critères 4 et 5 observables ; les critères 1, 2, 3 et 6, livrés par M-B9, sont rejoués |
| F-C1 | AI-EVAL : jeu labellisé d'au moins quinze exemples avec l'origine des labels, commande de métrique sur implémentation déterministe, **première mesure datée le 23/12/2026** | C | AI-EVAL | 22/12/2026 | 23/12/2026 | 2 | M-A7, M-T5 | — | Critères 1 à 3 observables ; la mesure du 23/12/2026 est commitée avec le modèle évalué |
| F-D8 | ENG-EXT : procédure dans `HOWTOCONTRIBUTE.md`, nœud trivial ajouté en la suivant par un membre qui ne l'a pas écrite ; vérification que le commit du dernier nœud ne touche que ce nœud | D | ENG-EXT, BASE-25 | 22/12/2026 | 22/12/2026 | 1 | M-A2 | — | Critère 4 observable : un membre hors rôle D ajoute le nœud en moins de quinze minutes ; le critère 3 est revérifié sur le dernier connecteur à l'intégration I-6 |
| F-D9 | Workflow de démonstration à au moins quatre réactions ; tests fonctionnels finaux du moteur | D | BASE-10, BASE-24 | 23/12/2026 | 23/12/2026 | 0,75 | M-A6, M-B6 | F-B2, F-B5 | Le workflow à quatre réactions s'exécute avec des services réels et son intérêt est documenté ; les tests sont rejoués à l'intégration I-6 |
| F-A2 | AI-REVIEW, partie moteur : suspension du run, survie au redémarrage, reprise avec valeur modifiée, états « rejeté » et expiration configurable, API des revues | A | AI-REVIEW | 28/12/2026 | 29/12/2026 | 2 | M-A6 | — | Critères 1, 2, 5, 6 et 8 observables par l'API ; le contrat des revues est figé le 28/12/2026 |
| F-B2 | Connecteur Gmail (OAuth2) : Action « nouvel e-mail reçu », REAction « envoyer un e-mail » | B | BASE-07 | 28/12/2026 | 28/12/2026 | 1 | M-B5 | — | Mêmes critères que M-B5 |
| F-C2 | AI-PROMPT : version utilisée par un nœud en configuration, rollback effectif au run suivant, tous les prompts hors du code | C | AI-PROMPT | 28/12/2026 | 28/12/2026 | 1 | M-C8 | M-A7 | Critères 1 et 2 observables : un rollback change le run suivant sans toucher au code |
| F-D2 | AI-MULTIMODAL : limites de taille et de durée nommées, format non supporté, rétention et localisation des payloads, pour le compte de A | D | AI-MULTIMODAL | 28/12/2026 | 28/12/2026 | 1 | F-A7 | — | Critères 4 à 6 observables |
| F-B3 | AI-GUARD : séparation des instructions et du contenu tiers, retrait puis restauration des données personnelles selon une liste en configuration, implémentation « écho » | B | AI-GUARD | 29/12/2026 | 30/12/2026 | 1,75 | M-A2 | M-A7 | Critères 2 à 5 et 7 observables : trois identifiants absents de la requête sortante puis restaurés octet pour octet |
| F-C3 | AI-REVIEW, web : liste des revues en attente avec la valeur produite, approbation, modification, rejet | C | AI-REVIEW | 29/12/2026 | 30/12/2026 | 1,75 | M-C6 | F-A2 | Critères 3 et 4 observables depuis le web ; le développement démarre sur le contrat des revues figé le 28/12/2026 |
| F-D3 | Déploiement automatisé sans étape manuelle | D | BASE-23 | 29/12/2026 | 29/12/2026 | 1 | M-D7 | — | Une fusion sur `main` met à jour l'instance sans intervention |
| F-A1 | AI-NODE : implémentation réelle du fournisseur, bascule par configuration, contrôles de coût (quota, délai, taille) | A | AI-NODE | 30/12/2026 | 05/01/2027 | 2 | M-A7 | — | Critères 2 et 4 observables : chaque contrôle est déclenché et son effet décrit |
| F-D4 | Mobile : inscription, connexion OIDC, abonnement aux services avec autorisation OAuth2 | D | BASE-01, BASE-03, BASE-05, BASE-17 | 30/12/2026 | 30/12/2026 | 0,75 | M-D9, M-B3, M-B7 | — | Le parcours de comptes et d'abonnement est complet sur le mobile |
| F-T1 | Intégration I-5 : nœuds IA, de revue, de garde et multimodal dans un même environnement | Tous | AI-NODE, AI-REVIEW, AI-GUARD, AI-MULTIMODAL | 30/12/2026 | 30/12/2026 | 0,25 | F-A2, F-A7, F-B3, F-C3, F-D2, F-D3 | — | Un workflow utilisant chaque nouveau nœud s'exécute sur l'instance déployée automatiquement |
| F-T2 | Revue critère par critère ; suivi de la répartition ; question tirée au sort sur un ADR | Tous | Toutes, ENG-ADR | 04/01/2027 | 04/01/2027 | 0,25 | — | — | Le tableau « critère, état, preuve » est à jour ; chaque critère non observable a un responsable et une date |
| F-A4 | AI-NODE : deux cas d'usage avec formes d'entrée et de sortie déclarées et user stories | A | AI-NODE | 04/01/2027 | 04/01/2027 | 0,75 | F-A3 | — | Critère 7 observable ; les huit critères sont localisés dans `docs/features/` |
| F-B4 | AI-GUARD : corpus d'au moins vingt payloads avec l'effet tenté, commande de rapport par payload, journal daté des tentatives bloquées avec l'AREA d'origine | B | AI-GUARD | 04/01/2027 | 04/01/2027 | 0,75 | F-B3 | — | Critères 1 et 6 observables |
| F-C4 | Web : affichage du dry run et des limites atteintes, prise en charge des nouveaux nœuds dans le builder, responsive et cohérence visuelle | C | AI-NODE, BASE-15, BASE-16 | 04/01/2027 | 04/01/2027 | 0,75 | M-C6 | F-A2, F-A3 | L'utilisateur voit le motif quand un contrôle de coût est atteint ; le builder édite les quatre nouveaux types de nœuds |
| F-D5 | Connecteur Discord (bot) : Action « nouveau message dans un salon », REAction « envoyer un message » ; vérification du catalogue complet sur le mobile | D | BASE-07, BASE-08 | 04/01/2027 | 04/01/2027 | 0,75 | M-A2, M-B4 | — | Mêmes critères que M-B5 ; les services livrés apparaissent sur le mobile |
| F-A3 | AI-NODE : cache des travaux identiques, dry run | A | AI-NODE | 05/01/2027 | 06/01/2027 | 0,75 | F-A1 | — | Critères 5 et 6 observables par l'API |
| F-B5 | Connecteur Notion (OAuth2) : Action « nouvelle page dans une base », REAction « créer une page » ; en réserve, Action GitHub « nouvelle pull request » | B | BASE-07 | 05/01/2027 | 05/01/2027 | 1 | M-B3 | — | Mêmes critères que M-B5 ; trois services exigent OAuth2 |
| F-C5 | **Deuxième mesure datée** d'AI-EVAL et **deuxième comparaison datée** d'AI-PROMPT après un changement réel ; documentation d'AI-EVAL | C | AI-EVAL, AI-PROMPT | 05/01/2027 | 05/01/2027 | 1 | F-C1, F-C2 | F-A1 | Deux mesures et deux comparaisons datées sont commitées ; la documentation relie besoin, implémentation, métrique et limites |
| F-D6 | Mobile : revues en attente en lecture seule ; audit d'accessibilité du mobile et corrections ; i18n complète | D | AI-REVIEW, BASE-19, BASE-20 | 05/01/2027 | 05/01/2027 | 1 | M-D4 | F-A2 | Critère 7 d'AI-REVIEW observable ; la partie mobile du rapport d'audit est rédigée |
| F-B6 | Note de preuve SEC-CRYPTO rejouée ; SEC-DEPS : note de preuve, rapport courant, vulnérabilités acceptées, veille, blocage provoqué ; tests finaux des hooks avec occurrences rejouées ; recherche de tokens dans les logs d'un run complet | B | SEC-CRYPTO, SEC-DEPS, BASE-14, BASE-24 | 06/01/2027 | 06/01/2027 | 1 | F-B1, M-B4, M-D2 | — | Les deux notes suivent le modèle de la section 3.12 de PROJECT.md et sont rejouées par un autre membre ; les cinq critères de SEC-DEPS sont localisés dans `docs/features/` |
| F-C6 | Audit d'accessibilité complet du web et corrections ; i18n du parcours complet ; vérification sur les navigateurs courants | C | BASE-19, BASE-20, BASE-15 | 06/01/2027 | 06/01/2027 | 0,75 | F-C4 | — | La partie web du rapport d'audit nomme l'outil, les écrans, les corrections et ce qui reste |
| F-D7 | SYS-SECRETS : scan final de l'historique, recherche dans les logs | D | SYS-SECRETS | 06/01/2027 | 06/01/2027 | 0,5 | M-D2, M-D8 | — | Les cinq critères de SYS-SECRETS sont localisés dans `docs/features/` |
| F-T3 | Intégration I-6 et gel des features : chaque critère d'acceptation observé, quotas vérifiés sur les deux clients | Tous | Toutes | 06/01/2027 | 06/01/2027 | 0,25 | F-A4, F-B4, F-B6, F-C5, F-C6, F-D5, F-D6, F-D7, F-D9 | — | Le tableau « critère, état, preuve » ne contient plus aucun critère non observable, ou la liste des écarts est écrite pour le 11/01/2027 |

### 4.5 Recette et rendu — du 11/01/2027 au 17/01/2027

| Id | Bloc | Rôle | Feature | Début | Fin | Charge | Bloquée par | Se branche sur | Terminé quand |
|---|---|---|---|---|---|---|---|---|---|
| R-01 | Intégration I-7 : recette complète depuis un clone neuf sur l'instance déployée ; chaque critère et chaque document rejoués par un membre qui n'en est pas l'auteur ; corrections | Tous | Toutes | 11/01/2027 | 11/01/2027 | 1 | F-T3, F-D3 | — | Tous les critères sont rejoués avec succès par un non-auteur ; les notes de preuve SEC sont rejouées |
| R-02 | Documentation finale : `README.md`, `HOWTOCONTRIBUTE.md`, documentation technique, `docs/features/`, rapport d'audit d'accessibilité consolidé, ADR à jour | Tous | BASE-25, BASE-19, ENG-ADR | 12/01/2027 | 12/01/2027 | 0,5 | R-01 | — | Un membre construit et lance le projet en ne suivant que le `README.md` |
| R-03 | Scénario de démonstration et enregistrement de secours des démonstrations dépendant de services tiers | Tous | Jalon 3 | 12/01/2027 | 12/01/2027 | 0,5 | R-01 | — | L'enregistrement couvre le workflow à quatre réactions et chaque feature additionnelle |
| R-04 | Post-mortem ; artefacts de planification finaux : ce planning mis à jour avec le réalisé | Tous | Jalon 3 | 13/01/2027 | 13/01/2027 | 0,5 | R-02 | — | `docs/planning/post-mortem.md` est commité ; le journal des révisions est complet |
| R-05 | Intégration I-8 : présentation, répétition générale avec ajout d'un nœud en live et question tirée au sort sur un ADR, défense individuelle ; étiquette de version | Tous | Jalon 3, ENG-EXT, ENG-ADR | 13/01/2027 | 13/01/2027 | 0,5 | R-02, R-03, F-D8 | — | La répétition tient dans le temps imparti ; chaque membre expose sa décision d'architecture ; la version est étiquetée sur `main` |
| R-06 | Marge : corrections bloquantes uniquement, vérification finale, rendu avant le 17/01/2027 à 23:42 | Tous | Jalon 3 | 16/01/2027 | 17/01/2027 | 0 | R-04, R-05 | — | Le rendu est fait et vérifié depuis un clone neuf |

**Soutenance.** Date à confirmer. Dès qu'elle est connue, ajouter une répétition le dernier jour travaillé qui la précède et l'inscrire au journal des révisions.

---

## 5. Dépendances et chemin critique

### 5.1 Tâches qui en bloquent le plus d'autres

| Tâche | Date | Bloque | Conséquence d'un jour de retard |
|---|---|---|---|
| P-08 — stack tranchée | 30/11/2026 | Toutes les tâches M | Tout le planning glisse d'un jour travaillé |
| M-T1 — contrat OpenAPI v0 | 01/12/2026 | M-A1, M-B1, M-C1 et le travail en parallèle des clients | Les clients développent sans contrat : reprise à prévoir |
| M-D1 — Docker Compose | 01/12/2026 | M-D2, M-D3, l'intégration I-1 | Pas d'environnement commun le 02/12/2026 |
| M-A2 — interface de nœud et `about.json` | 08/12/2026 (prévue le 02/12/2026) | M-A3, tous les connecteurs et tous les nœuds IA | Le connecteur GitHub et le catalogue des clients ne sont pas prêts pour I-2 |
| M-B2 — authentification locale | 02/12/2026 | M-B3, M-B7 ; à brancher pour M-C2 et M-D3 | Les clients restent sur le serveur simulé |
| M-A3 — API des workflows | 09/12/2026 | M-A4, M-A5 ; à brancher pour M-C4 et M-D4 | Le builder et le mobile restent sur le serveur simulé jusqu'au 12/12/2026 : l'intégration I-2 ne passe pas |
| M-D2 — CI | 08/12/2026 (prévue le 02/12/2026) | M-T2, M-D8, M-B8 ; SEC-DEPS et SYS-SECRETS à la défense | Le critère « CI verte » de I-1 tombe, et 2 des 8 points de la défense avec lui |
| M-B4 — hooks | 08/12/2026 → 09/12/2026 | M-B5, M-D5 ; à brancher pour M-A5 | Pas de déclenchement autonome à l'intégration I-2 |
| M-A5 — exécuteur | 12/12/2026, midi | M-A6 ; à brancher pour M-B4, M-D6 | Aucune AREA ne s'exécute à l'intégration I-2 |
| M-A7 — implémentation déterministe | 15/12/2026 | F-A1, F-C1 ; à brancher pour M-C8, F-B3, F-C2 et F-A7 | La première mesure d'AI-EVAL glisse ; les autres features IA avancent sur leur propre bouchon |
| F-A2 — moteur de revue | 28/12/2026 → 29/12/2026 | À brancher pour F-C3, F-C4 et F-D6 | AI-REVIEW (2 points) menacé sur le web et le mobile |

### 5.2 Chemin critique vers le MVP

Sans aucun jour de flottement :

```
M-A2 (08/12) → M-A3 (09/12) → M-A5 → M-A4 (12/12) → M-A6 → M-A8 (13/12) → M-T6 (13/12, 18 h) → M-T7 → M-T10 (14/12, 11 h 15)
                └→ M-B5 (09/12 → 12/12) → M-B6 (12/12) ───────────────┘
   M-B4 (08/12 → 09/12) ──┘
M-D2 (08/12) → M-D3 (09/12) → M-D4 (12/12) → M-D6 → M-D8 (13/12) ──┘
```

- **La chaîne du rôle A reste la plus exposée** : six tâches en quatre demi-journées et journées, sans alternative, avec deux jours de retard déjà constatés. Aucune n'a de flottement.
- **La chaîne mobile est devenue critique** : la défense exige un workflow testable sur le mobile, et D part d'une application qui ne se connecte pas encore au serveur.
- La chaîne du builder (M-C2 à M-C6) rejoint ce chemin à l'intégration I-3 ; elle avance contre le serveur simulé jusqu'au 09/12/2026 au soir.

**Ce qui glisse en premier en cas de retard**, dans cet ordre, sans toucher aux obligatoires de la défense : M-C5 (key paths dans le builder : les références se saisissent à la main), M-B9 (SEC-CRYPTO : on retombe à 6 points, **sous les 7 exigés** : à ne lâcher qu'en dernier), M-D6 (historique sur le mobile : il reste visible dans l'API et sur le web). Le workflow du MVP, la CI, le `README.md` et les ADR ne glissent pas.

### 5.3 Chemin critique vers le rendu final

| Chaîne | Pourquoi son retard décale le rendu |
|---|---|
| M-A7 → F-C1 → F-C5 | Les deux mesures d'AI-EVAL doivent être espacées et séparées par un changement réel. Une première mesure après le 23/12/2026 laisse moins de deux semaines. **Ce délai ne se rattrape pas en travaillant plus.** |
| M-C8 → F-C2 → F-C5 | Même contrainte pour les deux comparaisons d'AI-PROMPT. |
| M-B9 → F-B1 → F-B6 | Le dump « avant chiffrement » est capturé le 08/12/2026, avant le chiffrement du 12/12/2026 : après, la preuve du critère 1 de SEC-CRYPTO n'existe plus. |
| F-A2 → F-C3 → F-T1 | AI-REVIEW traverse trois rôles. |
| M-B5, F-B2, F-B5, F-D5 → F-T3 | Les quotas de services et le workflow à quatre réactions ne sont atteints que le 06/01/2027, jour du gel. |
| F-D3 → R-01 | La recette se fait sur l'instance déployée automatiquement. |
| F-D8 → R-05 | L'ajout d'un nœud en live se répète avant la soutenance. |
| F-A1 → F-C5 | Le fournisseur réel d'AI-NODE est livré le 05/01/2027, le jour de la deuxième mesure d'AI-EVAL : C mesure d'abord sur l'implémentation déterministe et rebranche à l'intégration I-6. |

**Constat.** Les quotas (5 services, 3 en OAuth2, 10 Actions et REActions) ne sont atteints que le 05/01/2027, veille du gel, avec le minimum exact pour les services. Tout connecteur en retard menace un quota du socle, pas seulement une feature.

### 5.4 Dépendances entre rôles

Objectif : qu'aucun membre n'attende un autre pour commencer sa journée. Le plan y parvient par six règles.

| # | Règle | Posée par | Effet |
|---|---|---|---|
| 1 | **Le contrat d'abord.** Le contrat OpenAPI et ses exemples de réponses, dont un `about.json` d'exemple, sont écrits avant le code. Un serveur simulé se lance à partir du contrat | M-T1, 01/12/2026 | Les clients (C et D) ne sont jamais bloqués par le serveur (A et B) : ils s'y branchent aux points d'intégration |
| 2 | **Les interfaces avant les implémentations.** Interface de nœud, format des événements de hook, interface d'accès au modèle, contrat des revues | M-T1 (01/12/2026), M-T3 (09/12/2026), M-T5 (14/12/2026), F-A2 (28/12/2026) | A et B codent chacun de leur côté contre un bouchon : l'exécuteur n'attend pas les hooks, les hooks n'attendent pas l'exécuteur |
| 3 | **Chacun ses tables.** Chaque rôle écrit les migrations de ses propres tables avec l'outillage livré par A | M-A1, 01/12/2026 | B n'attend pas A pour modifier le schéma des comptes ou des identifiants |
| 4 | **Chaque feature IA porte son bouchon.** AI-PROMPT, AI-GUARD, AI-MULTIMODAL et AI-REVIEW ne requièrent pas AI-NODE : chacune démarre sur sa propre implémentation déterministe, fusionnée ensuite avec celle de A | M-T5, 14/12/2026 | Un retard d'AI-NODE ne bloque que AI-EVAL |
| 5 | **Chaque composant expose sa sonde.** D agrège des sondes de santé que les autres rôles exposent | M-B4, M-D5 | SYS-HEALTH n'attend pas la fin des hooks ni de l'OIDC |
| 6 | **Le raccordement se fait aux points d'intégration**, pas au fil de l'eau | I-1 à I-8 | Une dépendance de branchement en retard se voit au point d'intégration suivant, sans avoir bloqué personne avant |

**Dépendances bloquantes entre rôles.** Ce sont les seules du plan, toutes les autres étant internes à un rôle ou de simples branchements. L'avance est le nombre de jours travaillés entre la livraison et le besoin.

| Tâche bloquée | Rôle | Attend | De | Livré le | Nécessaire le | Avance | Si c'est en retard |
|---|---|---|---|---|---|---|---|
| M-A2 interface de nœud | A | M-B1 squelette du serveur | B | 01/12/2026 | 08/12/2026 | Livrée | — |
| M-B2 comptes | B | M-A1 outillage de migrations | A | 01/12/2026 | 02/12/2026 | Livrée | — |
| M-B5 connecteur GitHub | B | M-A2 interface de nœud | A | 08/12/2026 au soir | 09/12/2026 | 0 jour | B code contre la signature écrite en M-T1 et s'aligne le 12/12/2026 au matin |
| M-B4 branchement des hooks | B | M-A5 point d'entrée de l'exécuteur | A | 12/12/2026 à midi | 12/12/2026 au soir | 0 jour | L'intégration I-2 lance le run par l'API ; le branchement se fait le 13/12/2026 au matin |
| M-B8 conformité OpenAPI | B | M-D2 CI | D | 08/12/2026 | 16/12/2026 | 5 jours | Le test tourne en local, branché à la CI ensuite |
| F-C1 AI-EVAL | C | M-A7 implémentation déterministe | A | 15/12/2026 | 22/12/2026 | 2 jours | C mesure sur l'implémentation déterministe d'AI-PROMPT (M-C8), puis bascule |
| F-D2 AI-MULTIMODAL : limites et rétention | D | F-A7, représentation des payloads | A | 23/12/2026 | 28/12/2026 | 1 jour | D développe contre la représentation documentée et se branche à l'intégration I-5 |
| F-D8 ENG-EXT | D | M-A2 interface de nœud | A | 08/12/2026 | 22/12/2026 | 7 jours | — |
| F-B6 preuve SEC-DEPS | B | M-D2 scan des dépendances en CI | D | 08/12/2026 | 06/01/2027 | 14 jours | — |
| F-B3 AI-GUARD | B | M-A2 interface de nœud | A | 08/12/2026 | 29/12/2026 | 10 jours | — |
| F-D4 mobile OIDC et abonnements | D | M-B3 et M-B7, OAuth2 et OIDC | B | 15/12/2026 | 30/12/2026 | 6 jours | D livre l'abonnement seul ; l'OIDC mobile suit |
| F-D5 connecteur Discord | D | M-A2 et M-B4, interface de nœud et hooks | A, B | 09/12/2026 | 04/01/2027 | 11 jours | — |
| F-D9 workflow à 4 réactions | D | M-B6 connecteur Telegram | B | 12/12/2026 | 23/12/2026 | 6 jours | — |

**Lecture par rôle.**

| Rôle | Tâches bloquées par un autre rôle | Qui il attend | Qui l'attend |
|---|---|---|---|
| A | 1 sur 14 | B (M-B1) | B (M-A1, M-A2, M-A5), C (M-A7), D (M-A2, F-A7) |
| B | 5 sur 17 | A (M-A1, M-A2, M-A5), D (M-D2) | A (M-B1), D (M-B3, M-B4, M-B6, M-B7) |
| C | 1 sur 15 | A (M-A7) | Personne |
| D | 5 sur 16 | A (M-A2, F-A7), B (M-B3, M-B4, M-B6, M-B7) | B (M-D2) |

**Ce qui reste fragile.**

- **Deux dépendances du jour pour le lendemain ou pour le soir même**, entre A et B : M-A2 le 08/12/2026 pour M-B5 le 09/12/2026, M-A5 le 12/12/2026 à midi pour le branchement des hooks le soir. Chacune a une solution de repli dans le tableau.
- **M-A2 est attendue par cinq tâches** de B, C et D (M-B5, M-C3, F-B3, F-D5, F-D8), avec six jours de retard. C'est la tâche à relire et à fusionner en priorité le 08/12/2026 au soir ; B la relit.
- **Les dépendances internes à un rôle restent en chaîne**, surtout pour A (risque [P8](#81-risques-propres-au-planning)). Elles ne bloquent personne d'autre avant un point d'intégration, mais un seul membre les porte : chaque tâche de A est relue par un membre capable de la reprendre.

---

## 6. Points d'intégration

Chaque point réunit les quatre rôles en fin de journée (le matin pour I-4), sur `main`, avec la stack lancée par `docker compose`.

| Id | Date | Ce qui est assemblé | Scénario à réussir | Tâche |
|---|---|---|---|---|
| I-1 | Mercredi 09/12/2026 (prévue le 07/12/2026) | Compose, serveur, web, base, CI, `about.json` | Depuis un clone neuf : démarrer la stack, créer un compte sur le web, le confirmer, s'y connecter ; CI verte | M-T2 |
| I-2 | Samedi 12/12/2026 (prévue le 09/12/2026) | Moteur, hooks, GitHub, builder, mobile | Créer l'AREA 1 dans le builder, fermer les clients, ouvrir une issue, constater le commentaire ; voir le workflow sur le mobile | M-T4 |
| I-3 | Dimanche 13/12/2026, 18 h (prévue le 16/12/2026) | Tout le MVP, depuis un clone neuf, sur Docker Compose | AREA 2 dans ses deux branches, composée sur le web, pilotée et suivie sur le mobile ; 8 points démontrés. **Gel du MVP** | M-T6 |
| I-4 | Lundi 14/12/2026, 8 h 30 (prévue le 21/12/2026) | Corrections de I-3 | Rejouer I-3 depuis un clone neuf, étiqueter `mvp`, répéter, puis **défendre à 11 h 15** | M-T7, M-T10 |
| I-5 | Mercredi 30/12/2026 | Nœuds IA, de revue, de garde, multimodal ; déploiement automatisé | Un workflow utilisant chaque nouveau nœud, sur l'instance déployée sans étape manuelle | F-T1 |
| I-6 | Mercredi 06/01/2027 | Toutes les features, cinq services, deux clients | Observer chaque critère d'acceptation ; compter services, Actions et REActions sur le client le moins complet. **Gel des features** | F-T3 |
| I-7 | Lundi 11/01/2027 | Produit complet | Recette depuis un clone neuf ; chaque critère rejoué par un non-auteur | R-01 |
| I-8 | Mercredi 13/01/2027 | Produit, documentation, présentation | Répétition générale. **Gel du produit** | R-05 |

**Rituels.** Point hebdomadaire de 30 minutes chaque lundi matin (07/12/2026, 21/12/2026, 28/12/2026, 04/01/2027, 11/01/2027 ; le 14/12/2026, il est remplacé par l'intégration I-4). Jusqu'à la défense MVP, un point de 10 minutes ouvre chaque journée travaillée, week-end compris : avancement par critère, répartition de la charge, blocages. Entre deux points d'intégration, `main` reste déployable : une pull request qui casse le scénario du dernier point d'intégration n'est pas fusionnée.

---

## 7. Couverture des critères et des quotas

Les critères sont numérotés dans l'ordre où ils apparaissent en [section 6 de PROJECT.md](PROJECT.md#6-features-retenues--comportement-attendu-et-critères-dacceptation).

**Résultat : aucun critère n'est sans tâche.** Trois couvertures reposent sur une hypothèse et sont signalées par ⚠ ([section 7.4](#74-couvertures-à-surveiller)).

### 7.1 Quotas (PROJECT.md, section 3.8)

| Quota | Valeur visée | Tâches | Atteint le |
|---|---|---|---|
| Au moins 5 services sur les deux clients | 5 : GitHub, Telegram, Gmail, Notion, Discord | M-B5, M-B6, F-B7, F-B2, F-B5, F-D5 ; affichage : M-C3, M-D9, F-D4 | 05/01/2027 |
| Au moins 3 services exigeant OAuth2 | 3 : GitHub, Gmail ⚠, Notion | M-B3, M-B5, F-B2, F-B5 | 05/01/2027 |
| Au moins 10 Actions et REActions | 11 planifiées, 12 avec la réserve ([liste](../docs/planning/liste-areas.md#2-actions-et-reactions)) | M-B5, M-B6, F-B7, F-B2, F-B5, F-D5 | 05/01/2027 |
| Au moins 8 points de difficulté | 20 | Toutes les tâches portant une feature additionnelle ; vérification : F-T3 | 06/01/2027 |
| Calcul sur le client le moins complet | Parité du catalogue | M-D9, F-D4, F-D5, F-T3 | 06/01/2027 |
| Au moins 7 points observables au MVP | 8 engagés | M-A2, M-B5 et M-B6 (ENG-EXT, 2), M-B9 (SEC-CRYPTO, 2), M-D5 (SYS-HEALTH, 1), M-D1, M-D2 et M-D8 (SYS-SECRETS, 1), M-D2 (SEC-DEPS, 1), M-C9, M-A8 et M-B4 (ENG-ADR, 1) | 13/12/2026 |

### 7.2 Socle commun (PROJECT.md, section 6.1)

| Groupe | # | Critère | Tâches |
|---|---|---|---|
| Comptes | 1 | Un compte peut être créé puis confirmé | M-B2, M-C2, F-D4 |
| Comptes | 2 | La connexion locale fonctionne | M-B2, M-C2, M-D3 |
| Comptes | 3 | La connexion OIDC fonctionne | M-B7, M-C7, F-D4 |
| Comptes | 4 | La liaison des identités est documentée | M-B7 |
| Comptes | 5 | Parcours sur les deux clients et en deux langues | M-C2, M-D3, F-D4, F-C6, F-D6 |
| Services | 1 | Au moins 5 services sur les deux clients, la moitié en OAuth2 | M-B5, M-B6, F-B2, F-B5, F-D5, F-T3 |
| Services | 2 | Au moins 10 Actions et REActions, chacune avec un cas d'usage réel | P-02, M-B5, M-B6, F-B7, F-B2, F-B5, F-D5 |
| Services | 3 | Chaque service propose au moins deux composants | M-B5, M-B6, F-B7, F-B2, F-B5, F-D5 |
| Services | 4 | Services, Actions et REActions déclarés par le serveur | M-A2 |
| Services | 5 | Découverte : identifiants, descriptions, paramètres ; schéma documenté et versionnable | M-T1, M-A2, M-T11 |
| Services | 6 | Aucun client ne code le catalogue en dur | M-C3, M-C4, M-D9, F-D5 |
| Services | 7 | Cycle de vie des identifiants délégués documenté | M-B3 |
| Workflows | 1 | Une AREA se crée et s'exécute | M-A3, M-A5, M-C4, M-T4 |
| Workflows | 2 | Un workflow à plusieurs REActions et une condition se crée et s'exécute | M-A6, M-C6, M-T6 |
| Workflows | 3 | Chaîne linéaire, une condition au plus, deux successeurs, branches terminales | M-A3, M-A6 |
| Workflows | 4 | Sans condition et à une seule réaction : valides | M-A3 |
| Workflows | 5 | Au moins quatre réactions démontrées, sans maximum dans le modèle | M-A3, F-D9 |
| Workflows | 6 | Workflow invalide refusé à la sauvegarde | M-A3 |
| Workflows | 7 | Décisions laissées au groupe documentées et appliquées | M-T3, M-A6, M-A8, M-A9 |
| Workflows | 8 | MVP : un trigger, deux réactions, une condition, de bout en bout | M-T6, M-T7, M-T10 |
| Données | 1 | Chaque type de nœud déclare ses clés publiées | M-A2 |
| Données | 2 | Référence à une clé non déclarée refusée à la sauvegarde | M-A4 |
| Données | 3 | Valeur manquante traitée de façon déterministe | M-T3, M-A9 |
| Données | 4 | Substitution de données, jamais d'évaluation de code | M-A4 |
| Hooks | 1 | Déclenchement sans client ouvert | M-B4, M-A5, M-T4 |
| Hooks | 2 | Une occurrence n'est pas retraitée indéfiniment | M-B4, F-B6 |
| Hooks | 3 | Identification, planification, persistance documentées et défendues | M-T3, M-B4, M-T10, R-05 |
| Clients | 1 | Web sur les navigateurs courants | M-C1, F-C6 |
| Clients | 2 | Builder : nœuds et correspondance des données, forme justifiée | M-T1, M-C4, M-C5, M-C6 |
| Clients | 3 | Mobile : liste, activation, désactivation, historique | M-D4, M-D6 |
| Clients | 4 | Mobile : adresse du serveur configurable | M-D3 |
| Clients | 5 | WCAG AA et rapport d'audit commité | M-C1, M-C7, M-D9, F-C6, F-D6, R-02 |
| Clients | 6 | Deux langues, de l'inscription à la création d'une AREA | M-C1, M-C2, M-D3, F-D4, F-C6, F-D6 |
| Clients | 7 | Responsive, cohérents, intuitifs | F-C4, F-D6 |
| API et qualité | 1 | OpenAPI servi, navigable, endpoints et erreurs couverts | M-T1, M-B1 |
| API et qualité | 2 | Un test échoue quand implémentation et description divergent | M-B8 |
| API et qualité | 3 | `docker compose` reproductible, serveur et web joignables, APK produit | M-D1, M-T2, M-D8, M-T7 |
| API et qualité | 4 | Documentation des commandes, endpoints et artefacts | M-D8, M-D7, R-02 |
| API et qualité | 5 | Linter, tests et build à chaque contribution, échec visible | M-D2 |
| API et qualité | 6 | Déploiement sans étape manuelle | F-D3 |
| API et qualité | 7 | `README.md`, `HOWTOCONTRIBUTE.md` et documentation technique à jour | M-A8, M-T11, M-D8, M-D7, F-D8, R-02 |

### 7.3 Features additionnelles (PROJECT.md, sections 6.2 à 6.5)

| Feature | # | Critère | Tâches |
|---|---|---|---|
| AI-NODE | 1 | Nœud IA dans le workflow ordinaire et les key paths | M-A7 |
| AI-NODE | 2 | Abstraction, implémentations réelle et déterministe, bascule par configuration | M-A7, F-A1 |
| AI-NODE | 3 | Exécutions déterministes reproductibles, rien ne quitte la machine | M-A7 |
| AI-NODE | 4 | Coût borné : quota, délai, taille, avec ce que voit l'utilisateur | F-A1, F-C4 |
| AI-NODE | 5 | Travail identique servi sans second appel | F-A3 |
| AI-NODE | 6 | Dry run | F-A3, F-C4 |
| AI-NODE | 7 | Deux cas d'usage déclarés avec user stories | M-T5, F-A4 |
| AI-NODE | 8 | Clés déclarées par instance, key path invalide refusé | M-A7 |
| AI-EVAL | 1 | Jeu labellisé d'au moins quinze exemples, origine des labels | F-C1 |
| AI-EVAL | 2 | Commande reproductible calculant une métrique adaptée | M-T5, F-C1 |
| AI-EVAL | 3 | Mesure contre l'implémentation déterministe | M-A7, F-C1 |
| AI-EVAL | 4 | Deux mesures datées, modèle identifié | F-C1 (23/12/2026), F-C5 (05/01/2027) |
| AI-EVAL | 5 | Documentation : besoin, implémentation, métrique, limites | F-C5 |
| AI-GUARD | 1 | Corpus d'au moins vingt payloads et commande de rapport | F-B4 |
| AI-GUARD | 2 | Contenu tiers jamais traité comme instruction | F-B3 |
| AI-GUARD | 3 | Liste fixe de catégories en configuration | F-B3 |
| AI-GUARD | 4 | Trois identifiants absents de la requête sortante | F-B3 |
| AI-GUARD | 5 | Identifiants restaurés octet pour octet | F-B3 |
| AI-GUARD | 6 | Tentatives bloquées journalisées avec date et AREA | F-B4 |
| AI-GUARD | 7 | Démontré sur une implémentation « écho » | F-B3 |
| AI-MULTIMODAL | 1 | Son ou image transformé en texte, consommé par un nœud ultérieur | M-T5, F-A7 |
| AI-MULTIMODAL | 2 | Représentation des payloads non textuels documentée | F-A7 |
| AI-MULTIMODAL | 3 | Implémentation déterministe | F-A7 |
| AI-MULTIMODAL | 4 | Limites de taille et de durée nommées | F-D2 |
| AI-MULTIMODAL | 5 | Format non supporté refusé sans faire tomber la chaîne | F-D2 |
| AI-MULTIMODAL | 6 | Rétention et localisation déclarées | F-D2 |
| AI-REVIEW | 1 | Le nœud suspend le run | F-A2 |
| AI-REVIEW | 2 | Le run suspendu survit à un redémarrage | F-A2 |
| AI-REVIEW | 3 | Le web liste les revues, une approbation reprend la chaîne | F-C3 |
| AI-REVIEW | 4 | Valeur modifiée transmise aux nœuds suivants | F-A2, F-C3 |
| AI-REVIEW | 5 | État « rejeté » distinct de « échoué » | F-A2 |
| AI-REVIEW | 6 | Expiration vers l'état configuré | F-A2 |
| AI-REVIEW | 7 | Le mobile liste les revues en attente | F-D6 |
| AI-REVIEW | 8 | Aucun appel de modèle, chaîne à valeur constante | F-A2 |
| AI-PROMPT | 1 | Instructions dans un artefact versionné hors du code | M-C8, F-C2 |
| AI-PROMPT | 2 | Version en configuration, rollback au run suivant | F-C2 |
| AI-PROMPT | 3 | Commande comparant deux versions sur au moins dix entrées | M-C8 |
| AI-PROMPT | 4 | Commande utilisable sans modèle | M-C8 |
| AI-PROMPT | 5 | Deux comparaisons datées | M-C8 (16/12/2026), F-C5 (05/01/2027) |
| ENG-ADR | 1 | Au moins trois ADR significatifs, dont un sur le moteur | M-C9, M-A8, M-B4, M-A7, M-B7 |
| ENG-ADR | 2 | Contexte, alternatives réelles, décision, conséquences | M-C9, M-A8, M-B4, R-02 |
| ENG-ADR | 3 | Alternatives rejetées pour ce projet | M-A8, M-B4, R-02 |
| ENG-ADR | 4 | Datés, avec statut, les remplacés pointent vers leur remplaçant | M-C9, R-02 |
| ENG-ADR | 5 | Tout membre décrit le produit avec une option rejetée | M-T10, M-T5, F-T2, R-05 |
| ENG-EXT | 1 | Interface commune et documentée | M-A2 |
| ENG-EXT | 2 | Enregistrement au démarrage, sans chargement dynamique | M-A2 |
| ENG-EXT | 3 | Le commit du dernier nœud ne touche que ce nœud | M-B5, M-B6, F-D8 |
| ENG-EXT | 4 | Procédure dans `HOWTOCONTRIBUTE.md`, nœud ajouté en soutenance | F-D8, R-05 |
| ENG-EXT | 5 | Nouvelle Action visible dans `about.json` sans second catalogue | M-A2, M-B5, M-B6 |
| SEC-DEPS | 1 | Scan automatique du serveur et des deux clients | M-D2 |
| SEC-DEPS | 2 | Seuil déclaré bloquant | M-D2, F-B6 |
| SEC-DEPS | 3 | Rapport consultable, vulnérabilité la plus grave expliquée | F-B6 |
| SEC-DEPS | 4 | Vulnérabilités acceptées justifiées | F-B6 |
| SEC-DEPS | 5 | Veille sur les nouvelles divulgations | F-B6 |
| SEC-CRYPTO | 1 | Dump avant chiffrement montré | M-B9 |
| SEC-CRYPTO | 2 | Tokens chiffrés avec un chiffrement authentifié | M-B9 |
| SEC-CRYPTO | 3 | Clé hors du code, du dépôt et de la base | M-B9 |
| SEC-CRYPTO | 4 | Aucun token dans les logs d'un run | F-B1, F-B6 |
| SEC-CRYPTO | 5 | Rotation de clé documentée | F-B1 |
| SEC-CRYPTO | 6 | Token altéré détecté | M-B9 |
| SYS-HEALTH | 1 | Endpoint par dépendance | M-D5 |
| SYS-HEALTH | 2 | Statut d'échec si une dépendance requise tombe | M-D5 |
| SYS-HEALTH | 3 | Base arrêtée identifiée | M-D5 |
| SYS-HEALTH | 4 | Réponse en moins d'une seconde | M-D5 |
| SYS-HEALTH | 5 | Aucun secret exposé | M-D5 |
| SYS-SECRETS | 1 | Scan du contenu et de l'historique propre | P-06, M-D2, F-D7 |
| SYS-SECRETS | 2 | `.env.example` complet | P-06, M-D1, P-09 |
| SYS-SECRETS | 3 | Un clone neuf démarre à partir du fichier d'exemple | M-D1, M-D8, R-01 |
| SYS-SECRETS | 4 | Secrets passés par l'environnement | M-D1 |
| SYS-SECRETS | 5 | Aucun secret dans les logs | M-D8, F-D7 |

Les notes de preuve exigées pour les features SEC ([PROJECT.md, section 3.12](PROJECT.md#312-preuves-de-sécurité)) sont produites par F-B6 (SEC-CRYPTO et SEC-DEPS), puis rejouées en R-01.

### 7.4 Couvertures à surveiller

| # | Point | Pourquoi | Action |
|---|---|---|---|
| ⚠ 1 | Gmail parmi les trois services OAuth2 | Tant que l'application Google est en mode test, la durée de vie des jetons de rafraîchissement pourrait être limitée à sept jours, ce qui casserait les hooks Gmail non supervisés. Non vérifié | Vérifier le 01/12/2026 (P-09) ; sinon remplacer Gmail par Outlook |
| ⚠ 2 | Cinq services, onze Actions et REActions | Le nombre de services est au minimum exact : un connecteur abandonné fait manquer un quota du socle. Les composants n'ont qu'une unité de marge | Livrer l'Action GitHub « nouvelle pull request », tenue en réserve, dès que F-B5 le permet |
| ⚠ 3 | « Service disponible sur le mobile » | Interprété comme : visible dans le catalogue et abonnement possible (M-D9, F-D4). Le sujet ne le précise pas | Poser la question à l'équipe pédagogique pendant la défense MVP du 14/12/2026 |

---

## 8. Risques sur le planning

### 8.1 Risques propres au planning

| Id | Risque | Signal d'alerte | Parade et tâche | Marge prévue |
|---|---|---|---|---|
| P1 | **Défense du jalon Plan le 02/12/2026 à 14 h, avec un dépôt vide au 30/11/2026** : sept livrables à produire en deux jours et demi | Une comparaison non rédigée le 30/11/2026 au soir ; une exploration non démontrable le 01/12/2026 au soir | Un livrable par membre et par jour (P-03 à P-06, puis M-A1, M-B1, M-C1, M-D1) ; gel à 12 h et relecture croisée le 02/12/2026 (P-10) | Deux heures avant la défense |
| P2 | **Capacité saturée** : 92 jours-personne planifiés sur 92 disponibles, week-end des 12 et 13/12/2026 compris, pour 20 points là où 8 sont exigés | Une tâche du chemin critique en retard d'une demi-journée ; moins de 7 points observables le 13/12/2026 | Tableau « critère, état, preuve » (M-T6), puis décision le 13/12/2026 (M-T8), annoncée à la défense du 14/12/2026, **seule occasion de réviser la sélection**. Voir l'[ordre de retrait proposé](#83-décision-à-prendre-le-13122026) | Cinq week-ends en réserve |
| P3 | **Charges estimées avant le choix de la stack**, et expérience de l'équipe sur TypeScript, React et Kotlin non renseignée | Un membre découvre sa technologie pendant l'exploration du 01/12/2026 ; le build de l'APK échoue dans Docker Compose | Réestimer les tâches M le 01/12/2026 pendant M-T1 ; consigner les écarts au journal | Week-end des 05 et 06/12/2026 |
| P4 | **Trois jours travaillés par semaine** : quatre jours sans travail entre deux séries, donc des pull requests qui attendent | Une pull request ouverte le mercredi encore non relue le lundi | Fusionner avant chaque point d'intégration ; le 09/12/2026 au soir, aucune branche ne survit jusqu'au samedi ; le week-end des 12 et 13/12/2026, relecture dans l'heure | Sans objet |
| P5 | **Semaine des fêtes travaillée** (28, 29 et 30/12/2026) : une absence imprévue y coûte une feature de catégorie 2 | Un membre annonce une indisponibilité | Demander confirmation des présences le 14/12/2026 (M-T5) ; en cas d'absence, appliquer l'ordre de retrait | Week-end des 02 et 03/01/2027 |
| P6 | **Date de soutenance inconnue** | — | Préparation terminée le 13/01/2027 (R-05) ; répétition supplémentaire à planifier dès que la date est connue | Sans objet |
| P7 | **Quotas atteints le jour du gel** (05 et 06/01/2027), au minimum exact | Gmail non livré le 28/12/2026 | Suivre le compte de services à chaque point hebdomadaire ; F-B2 et F-B5 passent avant AI-GUARD en cas de conflit pour le rôle B | Week-end des 09 et 10/01/2027 |
| P8 | **Chaîne du rôle A sans alternative** avant le MVP. **Réalisé** : M-A2 et M-A3 non fusionnées le 07/12/2026 au soir | M-A2 non fusionnée le 08/12/2026 au soir ; M-A3 non fusionnée le 09/12/2026 au soir | B relit chaque tâche de A le jour même et peut la reprendre ; B branche lui-même les hooks sur l'exécuteur ; M-A4 est réduite au socle et les valeurs manquantes passent à M-A9 ; jeudi 10 et vendredi 11/12/2026 si A est disponible | Aucune avant la défense : le week-end des 12 et 13/12/2026 est déjà planifié |
| P9 | **La défense Plan retire une demi-journée de construction par membre** : M-A2, M-B2, M-C2 et M-D2 sont réduites à une demi-journée, l'après-midi du 02/12/2026. **Réalisé** : aucune n'a été fusionnée le 02/12/2026 ; M-C2 l'a été en partie le 03/12/2026, M-B2 le 08/12/2026 | Une de ces quatre tâches non fusionnée le 02/12/2026 au soir | Constat fait le 08/12/2026 et non le 07/12/2026, l'intégration I-1 n'ayant pas eu lieu ; replanification v1.7 | Week-end des 05 et 06/12/2026, non utilisé |
| P10 | **Défense MVP avancée au 14/12/2026 à 11 h 15** : 3,5 jours par membre pour finir le MVP, dont un week-end ; 8 points démontrables pour 7 exigés | Un obligatoire de la défense (lancement de toutes les parties, workflow sur le web et le mobile) non démontré à l'intégration I-3 du 13/12/2026 | Périmètre limité aux [attendus](#attendus-de-la-défense-mvp-du-14122026-à-11-h-15) ; ordre de glissement de la [section 5.2](#52-chemin-critique-vers-le-mvp) ; corrections bloquantes le 14/12/2026 au matin (M-T7) | Le 14/12/2026 de 8 h 30 à 10 h |
| P11 | **Disponibilité de chacun le week-end des 12 et 13/12/2026**, jusque-là en réserve | Un membre annonce une absence d'ici au 09/12/2026 | Confirmer les présences le 08/12/2026 (M-T9) ; un absent fusionne tout le 09/12/2026 au soir et ses tâches du week-end passent au membre le moins chargé ce jour-là (C) | Jeudi 10 et vendredi 11/12/2026, si disponibles |
| P12 | **Client mobile parti de zéro** : l'application ne se connecte pas encore au serveur le 08/12/2026, et D découvre Kotlin | M-D3 non fusionnée le 09/12/2026 au soir | M-D3 réduite à l'adresse du serveur et à la connexion ; l'inscription passe à F-D4, le catalogue à M-D9 ; un membre relit chaque pull request mobile dans l'heure | Aucune |

### 8.2 Risques de PROJECT.md : une tâche par parade

| Id | Risque (PROJECT.md, section 9.1) | Parade | Tâches | Date |
|---|---|---|---|---|
| R1 | Sélection très au-dessus du minimum | Suivi critère par critère, décision au jalon 2 | M-T6, M-T8, F-T0, F-T2, F-T3 | 13/12/2026, 13/12/2026, 21/12/2026, 04/01/2027, 06/01/2027 |
| R2 | AI-NODE est le socle des autres features IA | Abstraction et implémentation déterministe livrées tôt | M-A7 | 15/12/2026 (écart E4) |
| R3 | Preuves datées | Première mesure tôt, seconde après un changement réel | M-C8, F-C1, F-C5 | 16/12/2026, 23/12/2026, 05/01/2027 |
| R4 | Dépendance aux services tiers | Services réellement utilisés, applications OAuth créées tôt, enregistrement de secours | P-02, P-09, R-03 | 30/11/2026, 01/12/2026, 12/01/2027 |
| R5 | Client le moins complet | Vérifier chaque service sur les deux clients | M-D9, F-D5, F-T3 | 16/12/2026, 04/01/2027, 06/01/2027 |
| R6 | Dérive du contrat OpenAPI | Test de conformité avant le jalon 2 | M-B8 | 16/12/2026 |
| R7 | Production de l'APK par Docker Compose | POC en tout début de projet | M-D1 | 01/12/2026 |
| R8 | Accessibilité et i18n traitées trop tard | Intégrées dès les premiers écrans, audit à mi-parcours | M-C1, M-D3, M-C7, M-D9 | 01/12/2026, 09/12/2026, 15/12/2026, 16/12/2026 |
| R9 | Hooks : déclenchements en double ou manqués | Décision précoce, tests avec occurrences rejouées | M-T3, M-B4, F-B6 | 09/12/2026, 09/12/2026, 06/01/2027 |
| R10 | Secrets dans l'historique | Scan en pre-commit et en CI dès le premier jour | P-06, M-D2 | 30/11/2026, 08/12/2026 |
| R11 | Coût et confidentialité du modèle | Choix documenté, implémentation déterministe, quotas | M-T5, M-A7, F-A1 | 14/12/2026, 15/12/2026, 05/01/2027 |
| R12 | Document non défendable | Relecture et rejeu par un non-auteur | P-10, M-T11, M-D8, M-D7, F-D8, F-B6, R-01 | 02/12/2026, 13/12/2026, 13/12/2026, 15/12/2026, 22/12/2026, 06/01/2027, 11/01/2027 |
| R13 | Charge concentrée | Suivi de la répartition à chaque point hebdomadaire | M-T9, M-T5, F-T2 et points du lundi | 08/12/2026, 14/12/2026, 04/01/2027 |
| R14 | Disponibilité des membres | Désormais connue : lundi, mardi, mercredi. Confirmation des présences des fêtes | M-T5 | 14/12/2026 |

### 8.3 Décision à prendre le 13/12/2026

Le jalon MVP est la **dernière occasion** de modifier la sélection : elle est figée après la défense du 14/12/2026. La décision se prend le 13/12/2026 (M-T8), à partir du tableau « critère, état, preuve » de l'intégration I-3, et s'annonce à la défense. Une feature retenue dont un seul critère manque le 17/01/2027 ne rapporte rien.

**Proposition, à valider par l'équipe.** Si, à l'intégration I-3 du 13/12/2026, le workflow du MVP ne tourne pas de bout en bout, si moins de 7 points sont observables, ou si une tâche reportée du MVP n'a pas de date avant le 21/12/2026, retirer des features dans cet ordre jusqu'à retrouver au moins deux jours de marge par rôle :

| Ordre | Feature | Points | Jours libérés | Raison |
|---|---|---|---|---|
| 1 | AI-MULTIMODAL | 2 | 3 (rôle A, dont 1 par D) | Aucune autre feature n'en dépend ; le rôle A porte aussi la chaîne la plus exposée du planning |
| 2 | AI-GUARD | 2 | 2,5 (rôle B) | Aucune autre feature n'en dépend ; le rôle B porte les quotas de services |
| 3 | AI-REVIEW | 2 | 4,5 (rôles A, C, D) | Traverse trois rôles : la plus coûteuse en coordination |

Retirer les trois laisserait D = 14, toujours au-dessus des 8 exigés, mais remettrait en cause la règle « toutes les features IA » de la section 5.3 de PROJECT.md. C'est une décision d'équipe, à consigner dans `docs/planning/revision-mvp.md`.

---

## 9. Hypothèses et journal des révisions

### 9.1 Informations fournies par l'équipe le 30/11/2026

| Information | Valeur |
|---|---|
| Début du projet | 23/11/2026 |
| Jalon Plan | Défense le 02/12/2026 à 14 h ; rien de rendu au 30/11/2026 |
| Livrables de la défense | Comparaison de trois options par choix technique, accessibilité comprise ; sélection justifiée ; répartition et découpage des tâches (GitHub Project par exemple) ; gestion de projet et outils ; exploration de code ; planification de la liste des AREA |
| Rendu final | 17/01/2027 à 23:42 |
| Stack | Node.js avec TypeScript, React en client pur, PostgreSQL (décidés le 30/11/2026) ; mobile en Kotlin natif avec Jetpack Compose (décidé le 01/12/2026) |
| Disponibilités | Lundi, mardi, mercredi ; week-end seulement si nécessaire ; pas de coupure pendant les fêtes |
| Rôles | A : Gabin · B : Thomas · C : Arthur · D : Léo |
| Sélection de features | Les 12 features proposées par PROJECT.md, validées |
| Services | GitHub, Telegram, Gmail, Notion, Discord, dans cet ordre de livraison ([liste des AREA](../docs/planning/liste-areas.md)) |
| Fournisseur OIDC | Google |
| Langues | Français et anglais |
| Cible de déploiement | VPS exécutant le même Docker Compose qu'en local, derrière un proxy HTTPS |
| Gestion de projet | Kanban sur GitHub Project, itérations d'une semaine |

### 9.2 Constats faits dans le dépôt le 30/11/2026

- Aucun commit sur `main`. Le dépôt contient `ressources/PROJECT.md` et les trois PDF du sujet dans `ressources/subject/`. Aucun code, aucun POC, aucun livrable du jalon Plan.
- Le dépôt distant est hébergé sur GitHub.
- PROJECT.md se trouve dans `ressources/` et non à la racine, contrairement à l'arborescence qu'il suggère en section 8.2.

### 9.3 Hypothèses posées

| # | Hypothèse | Si elle est fausse |
|---|---|---|
| H1 | ~~Le jalon MVP reste fixé au 21/12/2026 (J0 + 28 jours)~~ **Invalidée le 08/12/2026** : défense MVP le lundi 14/12/2026 à 11 h 15 | Fait en v1.7 : M-T6, M-T7 et M-T8 recalées, M-T10 ajoutée |
| H2 | Les jeudis et vendredis ne sont pas disponibles pour AREA, y compris les 10 et 11/12/2026 | Chaque jour supplémentaire devient de la marge, pas du périmètre ; les 10 et 11/12/2026, il va d'abord à la chaîne du rôle A |
| H3 | Les quatre membres sont présents les 23 jours travaillés, y compris le week-end des 12 et 13/12/2026 et les 28, 29 et 30/12/2026 | Avant le MVP : risque P11. Après : appliquer l'ordre de retrait de la section 8.3 |
| H4 | La soutenance a lieu après le 17/01/2027 | Avancer R-03 et R-05 |
| H5 | Une journée de charge est une journée pleine d'un membre ; les estimations ne dépendent pas de la stack | Réestimer le 01/12/2026 (risque P3) |
| H6 | Le produit vise 5 services, le minimum, et 11 Actions et REActions pour 10 exigées | Voir la section 7.4 |
| H7 | Levée le 30/11/2026 : GitHub, Gmail et Notion exigent OAuth2 ; Telegram et Discord passent par un bot | — |
| H8 | Un service est « disponible » sur le mobile s'il est visible dans le catalogue et qu'on peut s'y abonner | Ajouter ou retirer F-D4 selon la réponse du responsable local |
| H9 | L'intégration continue utilise l'outil de l'hébergeur du dépôt (GitHub) et le suivi des tâches se fait dans un GitHub Project | Adapter P-06 et M-D2 ; la charge ne change pas |
| H10 | Les livrables de chaque jalon sont rendus par le dépôt, sur `main` | Ajouter une tâche de dépôt sur la plateforme indiquée |
| H11 | L'endpoint de découverte s'appelle `about.json` | Renommer ; aucun effet sur le planning |
| H12 | Levée le 30/11/2026 : ce fichier et PROJECT.md vivent dans `ressources/` et sont versionnés ; seuls les PDF du sujet (`ressources/subject/`) sont exclus par `.gitignore` | — |
| H13 | Levée le 30/11/2026 : les rôles sont attribués | — |
| H14 | La défense du 02/12/2026 dure environ une heure, débrief compris, et le reste de l'après-midi est disponible | Reporter M-A2, M-B2, M-C2 et M-D2 au week-end des 05 et 06/12/2026. Constat : aucune n'a été fusionnée le 02/12/2026 ni le week-end suivant ; M-B2 l'a été le 08/12/2026, M-A2, M-C2 et M-D2 passent au 08/12/2026 (v1.7) |
| H16 | La défense MVP dure moins de 45 minutes et l'après-midi du 14/12/2026 reste disponible | M-T5 passe au 15/12/2026 au matin ; M-A7, M-B7, M-C7 et M-D7 perdent un quart de journée |
| H17 | Une démonstration sur la stack locale lancée par Docker Compose satisfait l'attendu « déployable de façon reproductible » ; le VPS n'est pas exigé à la défense MVP | Avancer M-D7 au 13/12/2026 et retirer M-D6 du MVP ; l'historique reste visible sur le web |
| H15 | « Comparaison de 3 langages » désigne trois options comparées dans chacun des documents de sélection (back-end, front-end, persistance), plus le mobile | Ajuster P-03, P-04 et P-05 |

### 9.4 Points bloquants restants

| # | Point | Qui | Avant le |
|---|---|---|---|
| 1 | Date et format de la soutenance | Pédagogie | Dès que possible |
| 2 | ~~Date et heure limite du jalon MVP~~ Levé le 08/12/2026 : défense le 14/12/2026 à 11 h 15. Reste la durée de la défense MVP (hypothèse H16) | Pédagogie | 14/12/2026 |
| 3 | ~~Justification d'apprentissage de la sélection : brouillon rédigé, à relire et corriger par chaque membre~~ Levé le 01/12/2026 : relue par chaque membre | Équipe | 02/12/2026 à 12 h (P-10) |
| 4 | ~~Framework back-end ; confirmation de la technologie mobile~~ Levé le 01/12/2026 : Fastify (M-B1), Kotlin natif avec Jetpack Compose (M-D1) | Thomas ; Léo | 01/12/2026 (M-B1, M-D1) |
| 5 | Sens de « service disponible sur les deux clients » pour le mobile | Responsable local | 14/12/2026, à la défense MVP |
| 6 | ~~Outil d'intégration continue~~ GitHub Actions, retenu le 01/12/2026. Reste le fournisseur du VPS | Léo | 15/12/2026 (M-D7) |
| 7 | Conditions d'accès Google, Notion et Discord ([points à vérifier](../docs/planning/liste-areas.md#6-points-à-vérifier-le-01122026)) | Thomas | 01/12/2026 (P-09) |

### 9.5 Journal des révisions

À compléter à chaque changement de plan. Une révision sans raison ni coût n'est pas recevable au jalon MVP.

| Date | Version | Changement | Raison (preuve déclenchante) | Coût |
|---|---|---|---|---|
| 30/11/2026 | v1 | Création du planning. Écarts E1 à E8 par rapport à PROJECT.md ([section 2.6](#26-écarts-avec-projectmd)) | Dates et disponibilités connues ; dépôt sans commit au jour du jalon Plan | Jalon Plan préparé en une journée ; phase 3 compressée à quatre semaines |
| 30/11/2026 | v1.1 | Jalon Plan déplacé du 30/11/2026 à la défense du 02/12/2026 à 14 h ; livrables alignés sur la précision pédagogique (P-02 à P-08, P-10, P-11) ; explorations de code confondues avec les squelettes du 01/12/2026 ; I-1 déplacée au 07/12/2026 ; dépendances séparées en « Bloquée par » et « Se branche sur » | Précision pédagogique sur la défense Plan, reçue le 30/11/2026 | 2 jours-personne de construction en moins avant le MVP (0,5 par membre) : M-A2, M-B2, M-C2 et M-D2 réduites à une demi-journée |
| 30/11/2026 | v1.2 | Rôles attribués (A : Gabin, B : Thomas, C : Arthur, D : Léo) et sélection des 12 features validée. P-01 est faite ; la justification d'apprentissage est un brouillon à relire par chaque membre | Décision de l'équipe | Aucun |
| 30/11/2026 | v1.3 | P-02 faite : services nommés (GitHub, Telegram, Gmail, Notion, Discord), six AREA planifiées, Google comme fournisseur OIDC, français et anglais, VPS, Kanban sur GitHub Project. GitHub passe à trois composants ; une Action reste en réserve | Décision de l'équipe | Aucun sur les dates. M-B5 porte un composant de plus dans la même charge |
| 30/11/2026 | v1.4 | P-08 faite : stack décidée. Node.js avec TypeScript, React en client pur, PostgreSQL ; mobile en React Native en premier essai, Kotlin natif en repli. Les documents P-04, P-05 et P-06 sont rédigés | Décision de l'équipe, à partir des trois documents de sélection | Aucun sur les dates. Charges à réestimer le 01/12/2026 (risque P3) |
| 01/12/2026 | v1.5 | Client mobile en Kotlin natif avec Jetpack Compose. Toutes les tâches mobiles (M-D3 et suivantes) se font en Kotlin | Précision pédagogique : le web et le mobile n'utilisent pas le même framework ; le web est en React | Exploration M-D1 refaite en Kotlin le 01/12/2026 ; apprentissage de Kotlin pour D |
| 02/12/2026 | v1.6 | Features additionnelles regroupées par famille : AI-MULTIMODAL passe à A (F-D1 devient F-A7), SEC-DEPS à B (preuve dans F-B6), ENG-EXT et ENG-ADR à D (F-A5 et F-A6 deviennent F-D8 et F-D9). F-A1 et F-A3 décalées au 30/12/2026 et au 05/01/2027 | Décision de l'équipe : un domaine par membre | A et B : +0,25 j chacun ; D : −0,5 j. Fournisseur réel d'AI-NODE livré le 05/01/2027 au lieu du 23/12/2026 |
| 08/12/2026 | v1.7 | **Défense MVP le 14/12/2026 à 11 h 15.** Phase MVP resserrée sur les attendus de la défense, avec un tableau de correspondance ; gel au 13/12/2026 à 18 h ; intégrations I-1 à I-4 recalées aux 09, 12, 13 et 14/12/2026. Tâches en retard (M-A2, M-A3, M-C2, M-C3, M-D2, M-D3, ADR) replacées les 08 et 09/12/2026. Reportées après la défense : M-T5, M-A7, M-B7, M-B8, M-C7, M-C8, M-D7, l'Action Telegram (F-B7), le catalogue et l'audit mobiles (M-D9), les valeurs manquantes (M-A9), l'inscription sur le mobile (F-D4). Ajoutées : M-T9, M-T10, M-T11, M-B9 (SEC-CRYPTO avancé), M-C9 (ADR), F-T0 (rattrapage du 21/12/2026). SYS-HEALTH réalisé par B pour D | Date de la défense communiquée à l'équipe et attendus publiés par l'équipe pédagogique ; constat du 08/12/2026 : seules M-A1, M-B1, M-C1, M-D1, l'inscription de M-C2 (03/12/2026), M-B2 et M-B3 (08/12/2026 à 12 h 30) sont fusionnées, la CI et les ADR n'existent pas, l'intégration I-1 n'a pas eu lieu | Week-end des 12 et 13/12/2026 mobilisé : 8 jours-personne pris sur la réserve. Points démontrables à la défense : 8 au lieu de 10 (AI-NODE et AI-PROMPT passent après, SEC-CRYPTO avance). Le VPS n'est pas montré à la défense. F-B1 passe de 2 à 1,25 jour. Le 21/12/2026 devient une journée de rattrapage. Aucune date de la phase finale ne bouge |
| 13/12/2026 | v2 | *À remplir au gel du MVP (M-T8) : réalisé au 13/12/2026 et décision sur la sélection* | | |
| 13/01/2027 | v3 | *À remplir à la clôture (R-04) : planning réalisé* | | |
