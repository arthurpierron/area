# ADR-0003 — Hooks : interrogation périodique, déduplication par clé unique, pas de rattrapage avant l'activation

| | |
|---|---|
| **Statut** | Proposé, à accepter à l'atelier M-T3 du 09/12/2026 |
| **Date** | 08/12/2026 |
| **Auteur** | Rédigé par Gabin pour Thomas (rôle B, hooks), qui le porte et le défend |
| **Relu par** | À relire par Thomas, puis Léo (santé des hooks) |
| **Remplace** | Rien. Rend définitive l'identité d'un événement marquée « provisoire » dans la [documentation de la persistance](../architecture/persistance.md#5-décisions-prises-et-décisions-provisoires) |

## Pourquoi cet enregistrement

C'est la [question d'architecture de Thomas](../planning/questions-architecture.md#2-thomas--détecter-un-événement-une-seule-fois), et le sujet demande explicitement de documenter et défendre la manière d'identifier, planifier et persister les événements. Un doublon exécute deux fois une réaction ; un événement manqué casse la démonstration.

## Contexte

- Les hooks tournent sans client ouvert. Le MVP en a un : `github.new_issue`. Quatre autres services suivront.
- Le MVP se démontre sur Docker Compose, en local : le serveur n'a pas d'adresse joignable depuis Internet. Le déploiement sur le VPS est reporté après la défense (M-D7).
- Déjà en place : la table `hook_events`, avec `UNIQUE (workflow_id, dedup_key)`, et `runs.event_id`.
- Un workflow est créé désactivé par défaut (ADR-0002) ; l'utilisateur l'active depuis le web ou le mobile.

## Options envisagées

| Sujet | Option | Atout | Limite |
|---|---|---|---|
| Détection | Interrogation périodique de chaque service | Fonctionne partout, sans adresse publique | Délai de détection, quotas d'API |
| Détection | Webhooks des services | Immédiat | Exige un serveur joignable ; pas proposé par tous les services |
| Détection | Les deux selon le service | Le meilleur de chaque | Deux mécanismes à écrire et tester |
| Déduplication | Curseur « dernier élément vu » par abonnement | Peu de stockage | Fragile si deux vérifications se chevauchent ou si l'ordre n'est pas garanti |
| Déduplication | Identifiant d'occurrence avec contrainte d'unicité | La base refuse le doublon | Une ligne par événement |
| Activation | Rattraper les occurrences passées | Rien n'est « oublié » | Activer un workflow sur un dépôt existant lance un run par issue ouverte |
| Activation | Photographier l'existant à l'activation | Exact même sans date fiable chez le service | Un appel et des lignes en plus à chaque activation |
| Activation | Ignorer ce qui précède l'heure d'activation | Une colonne, un filtre | Dépend d'une date de création fournie par le service |

## Décision

1. **Interrogation périodique.** Une boucle du serveur interroge, pour chaque workflow activé, la fonction `poll` de son trigger (registre de l'ADR-0002), toutes les 30 secondes par défaut (`HOOK_POLL_INTERVAL_SECONDS`). Pour le MVP, la boucle tourne dans le processus serveur ; son dernier passage est exposé à SYS-HEALTH. La séparer dans un conteneur reste la question de Léo.
2. **Une occurrence = une clé.** `poll` renvoie des occurrences `{ dedupKey, occurredAt, payload }`. La clé est stable chez le service : pour GitHub, `issue:<id de l'issue>`. Le hook insère dans `hook_events` avec `ON CONFLICT DO NOTHING RETURNING id`, **et crée le run `pending` dans la même transaction** seulement si une ligne a été insérée. Deux vérifications qui se croisent ne produisent qu'un run : la base tranche.
3. **Pas de rattrapage.** Passer un workflow de désactivé à activé enregistre l'heure d'activation (migration à ajouter avec M-B4 : `workflows.armed_at`). Le hook ignore les occurrences dont `occurredAt` est antérieure. Désactiver puis réactiver ne rejoue rien.
4. **Pas d'état en mémoire.** Après un redémarrage, le hook relit les occurrences récentes du service (pour GitHub, les 30 dernières issues créées) et la contrainte d'unicité écarte celles déjà vues.

Le `payload` est la sortie publiée par le trigger : c'est la sortie de sa première étape de run (ADR-0002).

## Options rejetées, pour ce projet

| Option | Pourquoi elle est rejetée ici | Ce que serait le produit avec elle |
|---|---|---|
| Webhooks | La défense se fait sur Docker Compose en local, sans adresse publique ; Telegram et Gmail ne s'y prêtent pas de la même façon | Des runs lancés à la seconde, et un tunnel ou un serveur public obligatoire pour démontrer quoi que ce soit |
| Détection mixte | Deux mécanismes à tester pour un gain de délai que le sujet n'exige pas | Un délai réduit pour GitHub, deux chemins de code à maintenir et à défendre |
| Curseur seul | Fragile au chevauchement de deux vérifications et à l'ordre des résultats, que GitHub ne garantit pas en cas de modification | Moins de lignes en base, et un doublon possible à chaque redémarrage pendant une vérification |
| Rattrapage du passé | Activer sur un dépôt réel lancerait des dizaines de runs, donc de messages | L'utilisateur découvrirait une rafale de messages Telegram à la première activation |
| Photographie à l'activation | Plus exacte, mais tous les services retenus datent leurs occurrences | Un appel d'API et autant de lignes que d'issues ouvertes à chaque activation |

## Conséquences acceptées

- **Délai de détection** : jusqu'à 30 secondes, plus la durée de la vérification. Annoncé à la défense.
- **Quota** : une requête GitHub par workflow activé toutes les 30 secondes, soit 120 par heure, pour 5 000 autorisées par heure et par utilisateur.
- **Débordement** : plus de 30 issues créées entre deux vérifications sur le même dépôt, ou une panne longue, font manquer les plus anciennes. Accepté pour ce produit.
- **Croissance de `hook_events`** : une ligne par occurrence. La purge n'est pas dans le MVP ; elle ne pourra porter que sur des occurrences plus anciennes que la fenêtre relue par `poll`.
- **Horloges** : la comparaison avec `armed_at` suppose l'horloge du serveur à l'heure ; une marge de quelques secondes est tolérée.

## Vérification

- Tests (M-B4, puis F-B6 le 06/01/2027) : rejouer la même occurrence ne crée qu'un run ; deux vérifications concurrentes ne créent qu'un run ; une issue créée avant l'activation ne crée aucun run.
- Démonstration MVP : activer l'AREA 2, ouvrir une issue, constater un seul run dans l'historique, attendre une seconde vérification et constater qu'il n'y en a pas d'autre.
