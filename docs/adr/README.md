# Architecture decision records

> Enregistrements courts et datés des décisions d'architecture du projet (ENG-ADR, référent : Léo).
> Chaque membre rédige les ADR de son périmètre et sait défendre tous les autres.

## Règles

- **Un fichier par décision**, numéroté dans l'ordre de création : `NNNN-titre.md`, à partir du [gabarit](template.md).
- **Une décision mérite un ADR** si elle engage plusieurs rôles, si elle est coûteuse à changer, ou si le sujet demande de la défendre.
- **Statuts** : *Proposé* (rédigé, pas encore validé par l'équipe), *Accepté*, *Remplacé* (pointe vers son remplaçant), *Abandonné*. Un ADR accepté ne se réécrit pas : on en écrit un nouveau qui le remplace.
- **Les options rejetées le sont pour ce projet**, avec ce que serait le produit si on les avait choisies.

## Index

| N° | Décision | Statut | Date | Auteur |
|---|---|---|---|---|
| [0001](0001-stack.md) | Stack : Node.js et TypeScript avec Fastify, React, Kotlin avec Jetpack Compose, PostgreSQL | Accepté | 30/11/2026 | Équipe (rédaction : Gabin) |
| [0002](0002-moteur-de-workflows.md) | Moteur de workflows : liste de nœuds par branche, état persisté par nœud, registre de nœuds | Proposé | 08/12/2026 | Gabin |
| [0003](0003-evenements-des-hooks.md) | Hooks : interrogation périodique, déduplication par clé unique, pas de rattrapage avant l'activation | Proposé | 08/12/2026 | Gabin, pour Thomas |
