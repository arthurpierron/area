# AREA — Sélection des features additionnelles et responsables

> Livrable du jalon Plan (tâche P-01 de [PLANNING.md](../../ressources/PLANNING.md)), présenté à la défense du 02/12/2026 à 14 h.
> Le détail de chaque feature et ses critères d'acceptation sont dans [PROJECT.md, sections 5 et 6](../../ressources/PROJECT.md#5-features--catalogue-complet).

| | |
|---|---|
| **Statut** | Sélection et attribution des rôles **validées par l'équipe le 30/11/2026** |
| **Justification d'apprentissage** | Relue et validée par chaque membre ([section 4](#4-justification-dapprentissage)) |
| **Révision possible** | Une seule fois, au jalon MVP : décision le 13/12/2026, annoncée à la défense du 14/12/2026 à 11 h 15. La sélection est ensuite gelée |

---

## 1. Rôles

| Rôle | Membre | Périmètre | Points portés |
|---|---|---|---|
| **A — Moteur de workflows** | Gabin | Persistance, modèle de workflow, validation, key paths, exécution, découverte | 5 |
| **B — Authentification, services et hooks** | Thomas | Comptes, OIDC, OAuth2, connecteurs, hooks, contrat OpenAPI | 5 |
| **C — Client web** | Arthur | Application web, builder, accessibilité et i18n web | 5 |
| **D — Client mobile et plateforme** | Léo | Application Android, Docker Compose, CI/CD, déploiement | 5 |

Le périmètre détaillé de chaque rôle est en [section 2 de PLANNING.md](../../ressources/PLANNING.md#2-rôles-a-à-d).

---

## 2. Features retenues

Douze features, 20 points de difficulté, pour un minimum exigé de 8 (2 × 4 membres).

| Feature | Sujet | Cat. | Responsable | Rôle | Pourquoi elle est retenue |
|---|---|---|---|---|---|
| AI-NODE | Nœud IA autonome | 3 | Gabin | A | Règle de l'équipe : toutes les features IA. Socle d'AI-EVAL |
| AI-EVAL | Évaluation de modèle | 2 | Arthur | C | Règle de l'équipe : toutes les features IA |
| AI-GUARD | Défense contre l'injection de prompt | 2 | Thomas | B | Règle de l'équipe : toutes les features IA |
| AI-MULTIMODAL | Entrées multimodales | 2 | Gabin | A | Règle de l'équipe : toutes les features IA |
| AI-REVIEW | Validation humaine | 2 | Arthur | C | Règle de l'équipe : toutes les features IA |
| AI-PROMPT | Versionnage des prompts | 1 | Arthur | C | Règle de l'équipe : toutes les features IA |
| ENG-ADR | Architecture decision records | 1 | Léo (référent) | D | Le socle exige déjà de documenter les décisions et une défense individuelle : le surcoût est faible |
| ENG-EXT | Connecteurs extensibles | 2 | Léo | D | Six types de nœuds IA et cinq services à ajouter : une interface commune est rentabilisée tout de suite |
| SEC-DEPS | Scan des dépendances | 1 | Thomas | B | L'intégration continue est obligatoire : y ajouter un scan bloquant coûte peu |
| SEC-CRYPTO | Chiffrement au repos | 2 | Thomas | B | Les tokens OAuth sont l'actif le plus sensible stocké, et la protection se démontre simplement |
| SYS-HEALTH | Health checks | 1 | Léo | D | Un seul endpoint, utile au déploiement et au diagnostic pendant les démonstrations |
| SYS-SECRETS | Gestion des secrets | 1 | Léo | D | Presque gratuit dès le premier commit, coûteux à rattraper ensuite |

Chaque membre porte une famille de features : Gabin l'IA côté moteur, Thomas la sécurité, Arthur l'IA mesurée et l'humain dans la boucle, Léo la plateforme et l'ingénierie. Le responsable répond de **tous** les critères d'acceptation de sa feature et de l'endroit où ils s'observent, même quand une partie du code est écrite par un autre rôle. ENG-ADR a un référent, mais chaque membre rédige les ADR de son périmètre et doit savoir les défendre.

### Répartition

| Domaine | Features | Points |
|---|---|---|
| AI | AI-NODE, AI-EVAL, AI-GUARD, AI-MULTIMODAL, AI-REVIEW, AI-PROMPT | 12 |
| ENG | ENG-ADR, ENG-EXT | 3 |
| SEC | SEC-DEPS, SEC-CRYPTO | 3 |
| SYS | SYS-HEALTH, SYS-SECRETS | 2 |
| **Total** | **12 features** | **20** |

| Membre | Features | Points |
|---|---|---|
| Gabin | AI-NODE (3), AI-MULTIMODAL (2) | 5 |
| Thomas | AI-GUARD (2), SEC-CRYPTO (2), SEC-DEPS (1) | 5 |
| Arthur | AI-REVIEW (2), AI-EVAL (2), AI-PROMPT (1) | 5 |
| Léo | SYS-HEALTH (1), SYS-SECRETS (1), ENG-EXT (2), ENG-ADR (1) | 5 |

### Dépendances entre features

- AI-EVAL requiert AI-NODE : les deux sont retenues.
- AI-GUARD, AI-MULTIMODAL, AI-REVIEW et AI-PROMPT ne requièrent pas AI-NODE. Chacune se démontre sur une implémentation déterministe.

---

## 3. Features non retenues

| Domaine | Features |
|---|---|
| ENG | ENG-ADMIN (2), ENG-RETRY (2), ENG-ASYNC (3), ENG-TEMPLATES (3) |
| SEC | SEC-AUTH (2), SEC-GDPR (2), SEC-SSRF (2), SEC-THREAT (3) |
| SYS | SYS-BACKUP (2), SYS-RELEASE (2), SYS-K8S (3), SYS-OBS (3) |

Hors IA, l'équipe a retenu une ou deux features par domaine, choisies pour leur rapport valeur / effort.

---

## 4. Justification d'apprentissage

Le sujet demande une sélection **justifiée par ce que le groupe veut apprendre**, et recommande de choisir contre ses faiblesses plutôt que par confort, sur plusieurs domaines.

Chaque membre a relu et validé sa ligne de la section 4.2 : à la défense, il doit pouvoir la dire sans le document.

### 4.1 Pourquoi les six features IA

Le groupe veut apprendre à traiter un modèle de langage comme un composant logiciel ordinaire, et non comme une démonstration. Les six features forment un cycle complet, que deux ou trois d'entre elles ne couvriraient pas :

| Ce qu'on veut savoir faire | Feature |
|---|---|
| Intégrer un modèle sans dépendre d'un fournisseur, et en borner le coût | AI-NODE |
| Mesurer ce qu'il fait au lieu de le qualifier d'intelligent | AI-EVAL, AI-PROMPT |
| L'empêcher d'être piloté par un texte externe et de recevoir des données personnelles | AI-GUARD |
| Garder une personne dans la boucle, y compris quand elle ne répond pas | AI-REVIEW |
| Lui fournir autre chose que du texte | AI-MULTIMODAL |

Trois raisons de les prendre toutes :

- **Les features IA sont réparties entre trois membres** (Gabin, Thomas, Arthur). La compétence n'est pas concentrée sur une personne, ce que le sujet désigne comme un danger, et le quatrième membre porte la plateforme sur laquelle elles tournent.
- **Le travail est de l'ingénierie, pas du réglage de prompt.** Chaque feature se démontre sur une implémentation déterministe, sans modèle. Ce qu'on apprend, ce sont les abstractions, les tests, les limites et les preuves.
- **Ce n'est pas le choix de confort.** Les features les plus proches du socle (retries, espace d'administration, durcissement de l'authentification) prolongeaient un travail déjà exigé. Les features IA ajoutent quatre types de nœuds que le moteur doit accueillir sans être réécrit.

### 4.2 Ce que chaque membre apprend

| Membre | Features | Ce qu'elles obligent à apprendre |
|---|---|---|
| Gabin | AI-NODE, AI-MULTIMODAL | Concevoir une abstraction qui isole un fournisseur externe et rend une exécution reproductible. Borner un coût : quota, délai, taille, cache. Faire entrer des payloads non textuels, son et image, dans le modèle de données du moteur et les convertir en texte consommable par les nœuds suivants |
| Thomas | AI-GUARD, SEC-CRYPTO, SEC-DEPS | Raisonner en attaquant : écrire vingt payloads d'injection et prouver qu'ils échouent. Mettre en œuvre un chiffrement authentifié, avec une clé hors de la base et une rotation documentée. Sécuriser la chaîne d'approvisionnement : seuil bloquant, vulnérabilités acceptées et justifiées, veille. Produire des preuves de sécurité rejouables |
| Arthur | AI-REVIEW, AI-EVAL, AI-PROMPT | Sortir de l'interface pour aller vers la mesure : constituer un jeu labellisé, choisir une métrique adaptée, comparer deux versions d'un prompt et en tirer une conclusion. Concevoir une interface pour un processus long : un run suspendu, une valeur modifiée avant approbation, une expiration |
| Léo | SYS-HEALTH, SYS-SECRETS, ENG-EXT, ENG-ADR | Exploiter un produit : santé par dépendance, secrets absents du code, des images et des logs. Rendre le produit extensible par d'autres : une procédure qu'un membre qui ne l'a pas écrite suit en moins de quinze minutes. Tenir les décisions d'architecture de l'équipe : gabarit, index, ADR avec alternatives rejetées |

### 4.3 Ce que la sélection ne couvre pas

| Domaine laissé de côté | Features non retenues | Conséquence pour le produit |
|---|---|---|
| Exécution asynchrone et reprise sur erreur | ENG-ASYNC, ENG-RETRY | Pas de file ni de worker séparé : un service tiers lent ralentit l'exécution, et une erreur transitoire n'est pas rejouée automatiquement |
| Exploitation avancée | SYS-K8S, SYS-OBS, SYS-BACKUP, SYS-RELEASE | Déploiement par Docker Compose sur une seule instance, sans métriques ni traces, sans restauration testée |
| Sécurité applicative | SEC-AUTH, SEC-SSRF, SEC-THREAT, SEC-GDPR | Deux protections démontrées seulement : chiffrement des tokens et scan des dépendances |
| Partage et administration | ENG-TEMPLATES, ENG-ADMIN | Ni export d'AREA ni espace d'administration |

Pourquoi c'est accepté :

- **La capacité.** Chaque membre dispose de 21 jours travaillés. Les 20 points retenus représentent déjà 2,5 fois le minimum, et une feature inachevée ne rapporte rien.
- **La priorité.** L'équipe a préféré couvrir un domaine en entier, l'IA, plutôt que d'effleurer les quatre.
- **La transparence.** Ces manques seront présentés comme des limites connues du produit à la soutenance et dans le post-mortem.

---

## 5. Risque assumé

La sélection représente 2,5 fois le minimum exigé. Une feature dont un seul critère d'acceptation manque au rendu du 17/01/2027 ne rapporte aucun point, et le jalon final exige toutes les features retenues.

- L'avancement est suivi critère par critère le 13/12/2026 (intégration I-3), puis le 21/12/2026.
- Le maintien ou la réduction de la sélection se décide le 13/12/2026, avec l'ordre de retrait proposé en [section 8.3 de PLANNING.md](../../ressources/PLANNING.md#83-décision-à-prendre-le-13122026).
