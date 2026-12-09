# AREA — Questions d'architecture individuelles

> Livrable du jalon Plan (tâche P-07 de [PLANNING.md](../../ressources/PLANNING.md)), présenté à la défense du 02/12/2026 à 14 h.
> Le sujet demande à chaque membre d'identifier, au jalon Plan, une question technique significative à investiguer, puis de défendre au jalon final la décision qui en est sortie.

| | |
|---|---|
| **Date** | 30/11/2026 |
| **Statut** | Les quatre questions sont retenues, chacune confirmée par son auteur |

| Membre | Rôle | Question | Tranchée le |
|---|---|---|---|
| Gabin | A — Moteur de workflows | Comment représenter et exécuter un workflow pour qu'un nouveau type de nœud s'ajoute sans modifier le moteur ? | 09/12/2026 |
| Thomas | B — Authentification, services et hooks | Comment identifier, planifier et persister les événements des hooks pour ne jamais traiter deux fois la même occurrence ? | 09/12/2026 |
| Arthur | C — Client web | Quelle forme donner au builder pour qu'il reste utilisable au clavier et au lecteur d'écran ? | 01/12/2026 |
| Léo | D — Client mobile et plateforme | Comment produire l'APK depuis Docker Compose de façon reproductible, et comment découper le produit en conteneurs ? | 01/12/2026 |

Une question est retenue si plusieurs réponses plausibles existent, si un essai de code peut les départager, et si la réponse change la conception du produit.

---

## 1. Gabin — représenter et exécuter un workflow

**Question.** Comment représenter et exécuter un workflow pour qu'un nouveau type de nœud (réaction, condition, pause, IA) s'ajoute sans modifier le moteur ?

**Pourquoi elle compte.**

- Le produit doit accueillir cinq services et quatre types de nœuds IA au-delà des trois du socle. ENG-EXT exige que le commit du dernier nœud ne touche que ce nœud et son enregistrement.
- Le sujet impose de démontrer au moins quatre réactions sans que le modèle de données n'encode quatre comme maximum.
- Le nœud de revue (AI-REVIEW) met un run en pause, parfois pendant des heures, et ce run doit survivre à un redémarrage. Un moteur qui parcourt la chaîne d'une traite en mémoire ne le permet pas.

**Réponses envisagées.**

| Sujet | Option | Atout | Limite |
|---|---|---|---|
| Représentation | Liste ordonnée de nœuds, la condition portant ses deux branches | Simple à valider et à afficher | La condition est un cas particulier dans le modèle |
| Représentation | Graphe générique de nœuds et d'arêtes, restreint par la validation | Aucun cas particulier, évolutif | Validation plus complexe, risque de modéliser plus que le sujet ne demande |
| Représentation | Arbre stocké en un seul document JSON | Lecture et écriture en une opération | Suivre l'état d'un nœud dans un run devient difficile |
| Exécution | Parcours en mémoire, d'une traite | Peu de code | Un run en pause ou interrompu est perdu |
| Exécution | État du run persisté après chaque nœud | Reprise après une pause ou un redémarrage | Une écriture en base par nœud |

**Comment l'investiguer.** Écrire l'interface de nœud et un moteur minimal avec trois nœuds : une réaction, une condition, une pause. Puis mesurer :

1. le nombre de fichiers du moteur modifiés pour ajouter un quatrième type de nœud. Cible : zéro ;
2. la reprise d'un run en pause après un redémarrage du serveur ;
3. la validation : un workflow à six réactions est accepté, un workflow à deux conditions est refusé à la sauvegarde.

**Calendrier.** Signature de l'interface le 01/12/2026 (M-T1), première implémentation le 08/12/2026 (M-A2), décision le 09/12/2026 (M-T3) dans l'ADR sur le moteur (M-A8, le 13/12/2026). Vérification finale le 22/12/2026 (F-D8) : un membre extérieur au rôle A ajoute un nœud en suivant `HOWTOCONTRIBUTE.md`.

### Résultat de l'exploration du 01/12/2026

L'exploration M-A1 porte sur la persistance : elle éclaire la représentation, pas encore l'exécution. Détail dans la [documentation d'architecture](../architecture/persistance.md).

- **Représentation essayée** : une ligne par nœud, placée par une branche (`main`, `then`, `else`) et une position, avec ses paramètres dans une colonne `jsonb`. C'est la première option du tableau. Elle reste provisoire jusqu'à la décision du 07/12/2026.
- **Constaté par les tests** : un workflow à sept réactions et une condition à deux branches s'enregistre, sans qu'aucun nombre maximal de nœuds ne figure dans le schéma ; deux nœuds de types différents tiennent dans la même table, sans modifier le schéma.
- **Exécution** : le schéma prévoit une ligne par nœud exécuté dans un run (`run_steps`), ce que demande l'option « état du run persisté après chaque nœud ». Aucun moteur ne l'écrit encore.
- **Non investigué** : l'interface de nœud et le moteur minimal à trois nœuds, donc les trois mesures ci-dessus. L'interface n'est pas encore dans le dépôt ; elle arrive avec M-A2.

---

## 2. Thomas — détecter un événement une seule fois

**Question.** Comment identifier, planifier et persister les événements des hooks pour ne jamais traiter deux fois la même occurrence, et n'en manquer aucune ?

**Pourquoi elle compte.**

- Le sujet interdit de traiter indéfiniment la même occurrence comme un nouvel événement, et demande que cette décision soit documentée et défendue.
- Les hooks tournent sans client ouvert, sur cinq services aux API différentes.
- Un doublon exécute deux fois une REAction : deux e-mails envoyés, deux issues créées.

**Réponses envisagées.**

| Sujet | Option | Atout | Limite |
|---|---|---|---|
| Détection | Interrogation périodique de chaque service | Fonctionne partout, sans adresse publique | Délai de détection, consommation des quotas d'API |
| Détection | Webhooks fournis par les services | Détection immédiate | Exige un serveur joignable depuis l'extérieur ; tous les services n'en proposent pas |
| Détection | Les deux, selon le service | Le meilleur de chaque | Deux mécanismes à maintenir et à tester |
| Déduplication | Curseur par abonnement : « dernier élément vu » | Peu de stockage | Fragile si deux vérifications se chevauchent ou si l'ordre n'est pas garanti |
| Déduplication | Identifiant d'occurrence enregistré avec une contrainte d'unicité | La base refuse le doublon | Une ligne par événement, à purger |

**Comment l'investiguer.** Prototype sur GitHub, premier service livré. Trois essais :

1. rejouer la même occurrence : un seul run doit en sortir ;
2. redémarrer le serveur pendant une vérification : aucun événement manqué, aucun doublon ;
3. lancer deux vérifications en même temps : un seul run.

Mesurer aussi le nombre d'appels d'API par heure, à comparer au quota du service.

**Calendrier.** Décision le 09/12/2026 (M-T3), implémentation du 08/12/2026 au 09/12/2026 (M-B4), ADR sur les hooks le 13/12/2026, tests avec occurrences rejouées le 06/01/2027 (F-B6).

---

## 3. Arthur — un builder accessible

**Question.** Quelle forme donner au builder (canvas, liste d'étapes, assistant) pour éditer une chaîne de nœuds, une condition et des key paths, tout en restant utilisable au clavier et au lecteur d'écran ?

**Pourquoi elle compte.**

- Le sujet laisse la forme libre mais exige qu'elle soit justifiée.
- Les deux clients doivent atteindre le niveau AA du standard WCAG, et la défense du jalon Plan insiste sur l'accessibilité.
- Le builder est l'écran le plus complexe du produit : c'est là que l'accessibilité est la plus difficile à tenir.

**Réponses envisagées.**

| Option | Atout | Limite |
|---|---|---|
| Canvas avec nœuds et liens à déplacer | Lisible d'un coup d'œil, familier aux utilisateurs d'outils d'automatisation | Glisser-déposer difficile au clavier et au lecteur d'écran |
| Liste verticale d'étapes | Ordre de lecture naturel, navigation au clavier simple | Les deux branches d'une condition sont moins visuelles |
| Assistant par formulaires successifs | Très guidé, accessible par construction | Vue d'ensemble du workflow difficile, modifications laborieuses |

**Comment l'investiguer.** Maquetter le workflow du MVP (un trigger, une condition, deux réactions) dans deux formes au moins. Puis vérifier pour chacune :

1. le workflow se compose entièrement sans souris ;
2. un lecteur d'écran annonce l'ordre des nœuds et les deux branches de la condition ;
3. un key path s'insère en le choisissant parmi les clés déclarées ;
4. un audit automatisé ne remonte aucune erreur bloquante.

**Calendrier.** Décision le 01/12/2026 (M-T1), builder réalisé du 09/12/2026 au 13/12/2026 (M-C4 à M-C6), audit intermédiaire le 15/12/2026 (M-C7), audit complet le 06/01/2027 (F-C6).

**État au 09/12/2026.** Forme retenue : **liste d'étapes**, une liste par branche, comme le modèle de l'[ADR-0002](../adr/0002-moteur-de-workflows.md). Le builder la met en œuvre en entier (M-C4 à M-C6). Vérifié : point 1, le workflow du MVP se compose sans souris, condition et deux branches comprises (constaté dans le navigateur et couvert par les tests) ; point 3, un key path s'insère en le choisissant parmi les clés publiées par les nœuds exécutés avant ; point 4, aucune violation axe-core sur le builder, contrastes compris ([audit intermédiaire](../accessibility/web-audit-intermediaire.md)). Reste à vérifier : point 2, l'annonce de l'ordre des nœuds et des deux branches par un lecteur d'écran. La décision sera ensuite écrite dans un ADR, avec le canvas et l'assistant comme alternatives rejetées.

---

## 4. Léo — construire et découper le produit

**Question.** Comment produire un APK installable depuis Docker Compose de façon reproductible, et comment découper le produit en conteneurs ?

**Pourquoi elle compte.**

- Le sujet exige que la stack livrée produise une application Android installable, et laisse le découpage en conteneurs à la décision du groupe.
- Un build Android dans un conteneur est long et fragile : il peut ralentir chaque démarrage de la stack.
- SYS-HEALTH doit signaler séparément l'état de « ce qui exécute les hooks » : ce découpage dépend de l'endroit où tournent les hooks.

**Réponses envisagées.**

| Sujet | Option | Atout | Limite |
|---|---|---|---|
| APK | Conteneur de build dans Compose, APK déposé sur un volume partagé | Tout se construit depuis un clone neuf, sans outil installé | Build long à chaque reconstruction, image volumineuse |
| APK | APK construit par l'intégration continue, récupéré par Compose | Démarrage local rapide | Compose ne construit plus tout : dépendance à un artefact externe |
| APK | Build en plusieurs étapes, avec cache des dépendances | Reconstruction rapide après le premier build | Configuration du cache à maintenir |
| Conteneurs | Un conteneur serveur qui exécute aussi les hooks | Simple à déployer | Un hook lent pèse sur l'API ; une seule sonde de santé |
| Conteneurs | Un conteneur séparé pour les hooks | Isolation, sonde de santé distincte | Un conteneur de plus à déployer et à surveiller |

**Comment l'investiguer.** Depuis un clone neuf, sur une machine sans outil Android installé :

1. lancer `docker compose up` et obtenir un APK qui s'installe sur un appareil ;
2. mesurer la durée du premier build, puis d'une reconstruction après une modification d'une ligne ;
3. vérifier qu'aucun secret, clé de signature comprise, ne se trouve dans l'image construite ;
4. arrêter ce qui exécute les hooks et constater que l'API répond toujours.

**Calendrier.** Exploration le 01/12/2026 (M-D1), découpage décidé le même jour (M-T1), recette depuis un clone neuf le 16/12/2026 (M-D8).

### Résultat de l'exploration du 01/12/2026

- **APK** : application Kotlin + Jetpack Compose, construite pendant le build de l'image du service `mobile`, en plusieurs étapes, avec un cache BuildKit pour Gradle. À l'exécution, ce service ponctuel copie l'APK dans le volume `apk` et s'arrête avec le code 0 ; `web` monte ce volume en lecture seule et le sert sur `/client.apk`.
- **Durées mesurées** : premier build, caches vides, 2 min 27 s ; après une ligne modifiée 31 s ; sources inchangées 2 s. APK 9,2 Mo ; image finale 24,7 Mo ; image de build 1,82 Go.
- **Secrets** : aucun secret dans les images finales ; l'image finale `mobile` ne contient que l'APK, signé pendant l'étape de build avec la clé de debug Android publique. Détail dans la [preuve pratique](../tech-selection/front-end.md#preuve-pratique-pour-le-mobile).
- **Découpage des hooks** : non investigué, les hooks ne sont pas encore écrits. La vérification 4 reste à faire.

---

## Ce que chacun défendra au jalon final

Le sujet demande à chaque membre d'expliquer une décision d'architecture à laquelle il a matériellement contribué. Chaque question ci-dessus devra alors être racontée en six points :

1. le besoin ;
2. les alternatives envisagées ;
3. les preuves recueillies : essais, mesures, tests ;
4. la décision ;
5. les compromis acceptés ;
6. le résultat observé dans le produit.

L'historique du dépôt appuie cette défense sans la remplacer : chaque membre doit pouvoir l'exposer sans le document.
