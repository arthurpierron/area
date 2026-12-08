# AREA — Révision du plan au jalon MVP

> Analyse écrite des changements significatifs depuis la défense du jalon Plan (02/12/2026 à 14 h), exigée à la défense MVP du 14/12/2026 à 11 h 15.
> Chaque changement donne sa **preuve déclenchante** et son **coût**. Le détail des tâches est dans [PLANNING.md](../../ressources/PLANNING.md), son journal en [section 9.5](../../ressources/PLANNING.md#95-journal-des-révisions).

| | |
|---|---|
| **Statut** | Premier jet du 08/12/2026 (M-T9). À compléter le 13/12/2026 au gel du MVP (M-T8) : réalisé, décision sur la sélection |
| **Versions du plan couvertes** | v1.6 (02/12/2026), v1.7 (08/12/2026), v2 (13/12/2026, à venir) |

---

## 1. En bref

- **La défense MVP est avancée d'une semaine**, du 21/12/2026 supposé au 14/12/2026 à 11 h 15. Le MVP est resserré sur les attendus publiés : toutes les parties se lancent, un workflow à un trigger, deux réactions et une condition tourne de bout en bout et se teste sur le web et le mobile, et au moins 7 points de catalogue sont démontrables.
- **Le chemin critique avait six jours de retard le 08/12/2026** : l'interface de nœud, l'API des workflows, la CI, le client mobile et les ADR n'étaient pas fusionnés. Ces tâches passent en tête des journées des 08 et 09/12/2026.
- **Le coût est payé en temps, pas en périmètre final** : le week-end des 12 et 13/12/2026 est mobilisé (8 jours-personne), et ce qui ne conditionne pas la défense glisse aux 14, 15, 16 et 21/12/2026. **Aucune date de la phase finale ne bouge**, et les 12 features restent sélectionnées à ce stade.

---

## 2. Changements significatifs

| # | Changement | Preuve déclenchante | Coût | Version |
|---|---|---|---|---|
| C1 | **Features regroupées par domaine** : AI-MULTIMODAL passe à A, SEC-DEPS à B, ENG-EXT et ENG-ADR à D. F-A1 et F-A3 décalées aux 30/12/2026 et 05/01/2027 | Décision de l'équipe le 02/12/2026 : un domaine par membre, pour qu'un porteur réponde de tous les critères de sa famille | A et B : +0,25 jour chacun ; D : −0,5 jour. Le fournisseur réel d'AI-NODE arrive le 05/01/2027 au lieu du 23/12/2026 | v1.6 |
| C2 | **Défense MVP le 14/12/2026 à 11 h 15**, au lieu du 21/12/2026 calculé depuis le sujet (J0 + 28 jours) | Date communiquée à l'équipe ; attendus publiés par l'équipe pédagogique. L'hypothèse H1 du plan est invalidée | Une semaine de construction en moins avant le MVP. Le gel passe du 16/12/2026 au soir au 13/12/2026 à 18 h | v1.7 |
| C3 | **Retard constaté sur le chemin critique** et replanification des tâches en retard : M-A2 et M-D2 (prévues le 02/12/2026) au 08/12/2026 ; M-A3, M-C3 et M-D3 (prévues le 07/12/2026) au 09/12/2026 ; fin de M-C2 au 08/12/2026 ; ADR-0001 à ADR-0003 au 13/12/2026 | État du dépôt le 08/12/2026 : seules M-A1, M-B1, M-C1, M-D1, l'inscription de M-C2 (03/12/2026), M-B2 et M-B3 (08/12/2026 à 12 h 30) sont fusionnées ; pas de CI, pas de dossier `docs/adr/` ; l'intégration I-1 du 07/12/2026 n'a pas eu lieu | Les intégrations I-1 et I-2 glissent aux 09 et 12/12/2026. La chaîne du rôle A n'a plus aucun flottement avant la défense (risque P8) | v1.7 |
| C4 | **Périmètre du MVP limité aux attendus de la défense.** Reportés après la défense : OIDC (M-B7), socle d'AI-NODE (M-A7), première comparaison d'AI-PROMPT (M-C8), historique des runs sur le web et audit web (M-C7), déploiement sur le VPS (M-D7), catalogue et audit mobiles (M-D9), Action Telegram (F-B7), valeurs manquantes des key paths (M-A9), conformité OpenAPI démontrée en CI (M-B8), inscription sur le mobile (F-D4) | Les attendus publiés ne demandent ni OIDC, ni VPS, ni IA : ils demandent que tout se lance avec Docker Compose et qu'un workflow complet se teste sur les deux clients | Ces tâches gardent leur date quand c'était possible (15 et 16/12/2026), pour ne pas décaler les preuves datées d'AI-PROMPT (16/12/2026) et d'AI-EVAL (23/12/2026). Le 21/12/2026, prévu pour les corrections du MVP, devient une journée de rattrapage (F-T0) | v1.7 |
| C5 | **SEC-CRYPTO avance au MVP** (M-B9) ; les points démontrables à la défense passent de 10 engagés à 8 | Sans AI-NODE (3) ni AI-PROMPT (1), reportés, il ne restait que 6 points pour 7 exigés. Le dump « avant chiffrement » devait de toute façon être capturé avant tout chiffrement | 0,45 jour pour B avant le MVP ; F-B1 passe de 2 à 1,25 jour. Une seule feature de marge au-dessus des 7 points (risque P10) | v1.7 |
| C6 | **Week-end des 12 et 13/12/2026 mobilisé**, avec un point de 10 minutes chaque jour travaillé jusqu'à la défense | Il restait 1,5 jour travaillé par membre avant la défense, pour environ 3,5 jours de travail par membre | 8 jours-personne pris sur la réserve ; capacité totale portée de 84 à 92 jours-personne. Plus aucune réserve avant la défense (risque P11) | v1.7 |
| C7 | **Rééquilibrage de la charge autour du rôle A** : B branche les hooks sur l'exécuteur et relit chaque tâche de A ; B réalise SYS-HEALTH pour D (M-D5) ; C rédige le gabarit d'ADR et l'ADR-0001 pour D (M-C9) ; la vue d'ensemble de l'architecture est écrite à quatre (M-T11) | A porte six tâches consécutives sans flottement ; D part d'une application mobile qui ne se connecte pas encore au serveur (risque P12) | Les porteurs ne changent pas : D répond toujours de SYS-HEALTH et d'ENG-ADR | v1.7 |

---

## 3. Ce qui ne change pas

- **La sélection des 12 features et ses 20 points.** La décision de la maintenir ou de la réduire se prend le 13/12/2026 (section 5) et s'annonce à la défense : c'est la dernière occasion.
- **Les dates de la phase finale** (22/12/2026 → 06/01/2027), du gel des features (06/01/2027), du gel du produit (13/01/2027) et du rendu (17/01/2027).
- **La stack** : Node.js et TypeScript avec Fastify, React en client pur, PostgreSQL, Kotlin avec Jetpack Compose.
- **Le workflow du MVP** : l'AREA 2 de la [liste des AREA](liste-areas.md#3-liste-des-area-planifiées) (nouvelle issue GitHub ; si le titre contient « urgent », message Telegram puis commentaire, sinon commentaire seul).

---

## 4. Ce que le plan avait mal prévu, et ce qu'on change dans la méthode

| Constat | Correction appliquée |
|---|---|
| Le retard du 02/12/2026 n'a été vu que le 08/12/2026 : l'intégration I-1 du 07/12/2026, qui devait le révéler, n'a pas eu lieu | Un point de 10 minutes ouvre chaque journée travaillée jusqu'à la défense ; chaque intégration a un critère vérifiable et une date |
| Sans CI, rien ne signalait qu'une contribution manquait ou cassait la stack | La CI (M-D2) passe en tête du 08/12/2026 ; I-1 exige une CI verte |
| Les tâches d'une demi-journée placées après la défense Plan étaient trop optimistes | Les charges de la semaine de la défense sont découpées au dixième de journée, tâches communes comprises, et chaque journée est remplie à 100 % sans plus |
| Les tâches du rôle A ne pouvaient être reprises par personne | B relit chaque tâche de A le jour même et branche lui-même les hooks |

*À compléter le 13/12/2026 avec ce qu'a montré la semaine.*

---

## 5. Décision sur la sélection (décision 30)

*À remplir le 13/12/2026 (M-T8), à partir du tableau « critère, état, preuve » de l'intégration I-3 (`criteres-mvp.md`).*

Règle retenue ([PLANNING.md, section 8.3](../../ressources/PLANNING.md#83-décision-à-prendre-le-13122026)) : si le workflow du MVP ne tourne pas de bout en bout, si moins de 7 points sont observables, ou si une tâche reportée n'a pas de date avant le 21/12/2026, retirer dans l'ordre AI-MULTIMODAL, AI-GUARD, puis AI-REVIEW, jusqu'à retrouver deux jours de marge par rôle.

| Option | Points | Effet |
|---|---|---|
| Maintenir les 12 features | 20 | Capacité saturée jusqu'au 13/01/2027 ; marge : les week-ends restants |
| Retirer AI-MULTIMODAL | 18 | 3 jours libérés (A, dont 1 pour D) |
| Retirer AI-MULTIMODAL et AI-GUARD | 16 | 5,5 jours libérés (A, B) |

**Décision :** *à venir.*

---

## 6. Réalisé au gel du MVP

*À remplir le 13/12/2026 (M-T8) : pour chaque tâche M, fusionnée ou non, et l'écart avec la v1.7.*
