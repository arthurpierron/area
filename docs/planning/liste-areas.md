# AREA — Services, Actions, REActions et liste des AREA

> Livrable du jalon Plan (tâche P-02 de [PLANNING.md](../../ressources/PLANNING.md)), présenté à la défense du 02/12/2026 à 14 h : « planification de la liste des AREA ».
> Les identifiants de tâches (M-B5, F-B2…) renvoient à la [section 4 de PLANNING.md](../../ressources/PLANNING.md#4-liste-détaillée-des-tâches).

| | |
|---|---|
| **Statut** | Liste retenue le 30/11/2026 |
| **À vérifier** | Les conditions d'accès de trois fournisseurs, le 01/12/2026 ([section 6](#6-points-à-vérifier-le-01122026)) |
| **Révision** | Possible à chaque révision du planning. Chaque changement est consigné au journal de PLANNING.md |

---

## 1. Services

Le critère de choix : des services que l'équipe utilise déjà, dont l'accès se configure en quelques minutes, et qui donnent un vrai terrain aux features IA.

| # | Service | Accès | Réalisé par | Livré le | Tâche | Pourquoi ce service |
|---|---|---|---|---|---|---|
| 1 | **GitHub** | OAuth2 | Thomas | 12/12/2026 | M-B5 | Utilisé tous les jours par l'équipe ; API très documentée ; premier service, donc le plus sûr |
| 2 | **Telegram** | Bot | Thomas | 12/12/2026 (REAction), 16/12/2026 (Action) | M-B6, F-B7 | REAction la plus simple pour le MVP ; notes vocales et photos pour AI-MULTIMODAL |
| 3 | **Gmail** | OAuth2 | Thomas | 28/12/2026 | F-B2 | L'e-mail d'un tiers se trie, peut contenir une injection, et appelle une réponse à approuver |
| 4 | **Notion** | OAuth2 | Thomas | 05/01/2027 | F-B5 | Base de suivi partagée : garder une trace structurée de ce que les workflows ont traité |
| 5 | **Discord** | Bot | Léo | 04/01/2027 | F-D5 | Canal d'équipe : prévenir tout le monde au bon endroit |

Les cinq services se détectent par interrogation périodique : aucune adresse publique n'est nécessaire pour développer en local. Le choix entre interrogation et webhooks reste une décision d'architecture, prise le 09/12/2026 (M-T3).

---

## 2. Actions et REActions

Onze composants planifiés, plus un en réserve. L'identifiant d'occurrence est ce qui permet au hook de ne pas traiter deux fois le même événement.

| Service | Type | Composant | Cas d'usage réel | Identifiant d'occurrence | Livré le |
|---|---|---|---|---|---|
| GitHub | Action | Nouvelle issue dans un dépôt | Être prévenu et réagir dès qu'un bug est signalé | Identifiant de l'issue | 12/12/2026 |
| GitHub | REAction | Commenter une issue | Accuser réception sans intervention | — | 12/12/2026 |
| GitHub | REAction | Créer une issue | Transformer un message ou une note vocale en ticket | — | 12/12/2026 |
| Telegram | Action | Message reçu : texte, note vocale ou photo | Signaler un problème depuis le terrain, sans ouvrir d'outil | Identifiant de la mise à jour | 16/12/2026 |
| Telegram | REAction | Envoyer un message | Être alerté sur son téléphone | — | 12/12/2026 |
| Gmail | Action | Nouvel e-mail reçu | Traiter les demandes clients dès leur arrivée | Identifiant du message | 28/12/2026 |
| Gmail | REAction | Envoyer un e-mail | Répondre au client, après approbation | — | 28/12/2026 |
| Discord | Action | Nouveau message dans un salon | Capturer une demande faite dans le salon de l'équipe | Identifiant du message | 04/01/2027 |
| Discord | REAction | Envoyer un message dans un salon | Prévenir toute l'équipe | — | 04/01/2027 |
| Notion | Action | Nouvelle page dans une base | Déclencher un suivi quand une fiche est créée | Identifiant de la page | 05/01/2027 |
| Notion | REAction | Créer une page dans une base | Tenir un registre des demandes traitées | — | 05/01/2027 |
| GitHub | Action | Nouvelle pull request (**réserve**) | Demander une relecture dès l'ouverture | Identifiant de la pull request | Si F-B5 finit en avance |

Chaque composant est déclaré par le serveur dans `about.json` et apparaît sur le web et le mobile sans code spécifique.

---

## 3. Liste des AREA planifiées

| # | Disponible le | AREA | À quoi elle sert | Vérifiée à |
|---|---|---|---|---|
| 1 | 12/12/2026 | Nouvelle issue GitHub → commentaire d'accusé de réception | Première AREA de bout en bout, sans client ouvert | I-2 |
| 2 | 13/12/2026 | Nouvelle issue GitHub → **si** le titre contient « urgent » : message Telegram, puis commentaire ; **sinon** : commentaire seul | Workflow du MVP : un trigger, deux réactions, une condition ; démontré à la défense du 14/12/2026 | I-3 |
| 3 | 28/12/2026 | Note vocale Telegram → transcription → issue GitHub | Signaler un bug à la voix (AI-MULTIMODAL) | I-5 |
| 4 | 30/12/2026 | E-mail reçu → réponse préparée → approbation humaine → envoi de l'e-mail | Répondre vite sans envoyer de texte non relu (AI-REVIEW) | I-5 |
| 5 | 05/01/2027 | Nouvelle issue GitHub → page de suivi Notion → message Discord | Suivre les bugs et prévenir l'équipe ; atteint les quotas | I-6 |
| 6 | 06/01/2027 | E-mail client → retrait des données personnelles → classement par l'IA → **si** c'est un bug : issue GitHub, page Notion, message Discord, e-mail de réponse ; **sinon** : message Telegram | Workflow à quatre réactions de la démonstration finale (AI-GUARD, AI-NODE) | I-6 |

Les AREA 3, 4 et 6 dépendent des décisions du 14/12/2026 (M-T5) : modalité retenue pour AI-MULTIMODAL, cas d'usage d'AI-NODE. Elles seront précisées au point d'étape du 21/12/2026 (F-T0).

---

## 4. Vérification des quotas

| Quota (4 membres) | Exigé | Prévu | Atteint le |
|---|---|---|---|
| Services disponibles sur les deux clients | 5 | 5 | 05/01/2027 |
| Services exigeant OAuth2 | 3 | 3 : GitHub, Gmail, Notion | 05/01/2027 |
| Actions et REActions | 10 | 11, et 12 avec la réserve | 05/01/2027 |
| Composants par service | 2 | 2 au minimum, 3 pour GitHub | 05/01/2027 |

Le nombre de services est au minimum exact : un connecteur abandonné ferait manquer un quota du socle.

---

## 5. Autres décisions du jalon Plan

| Sujet | Décision | Raison |
|---|---|---|
| Fournisseur OIDC | Google | Création immédiate, même console que Gmail. La connexion « avec GitHub » n'est pas de l'OIDC |
| Langues | Français et anglais | Langue de l'équipe et langue par défaut des services intégrés |
| Cible de déploiement | Un VPS exécutant le même Docker Compose qu'en local, derrière un proxy HTTPS | Même procédure en local et en ligne ; le HTTPS est requis pour les retours OAuth |
| Gestion de projet | Kanban sur GitHub Project, en itérations d'une semaine | Trois jours travaillés par semaine : point le lundi matin, intégration le mercredi |

L'intégration continue passe par GitHub Actions, mises en place le 02/12/2026 (M-D2). Reste à choisir : le fournisseur du VPS, avant le 15/12/2026 (M-D7).

---

## 6. Points à vérifier le 01/12/2026

Thomas crée les applications chez les fournisseurs le 01/12/2026 (P-09). Ces trois points n'ont pas été vérifiés à la rédaction.

| Fournisseur | Point à vérifier | Si c'est bloquant |
|---|---|---|
| Google | Tant que l'application est en mode test, la durée de vie des jetons de rafraîchissement pourrait être limitée à sept jours, ce qui imposerait une reconnexion hebdomadaire aux hooks Gmail | Remplacer Gmail par Outlook, ou documenter la limite dans le cycle de vie des identifiants délégués |
| Notion | Les champs exigés pour créer une intégration publique : adresse de retour, page de confidentialité | Remplacer Notion par un autre service OAuth2 de suivi de tâches |
| Discord | L'option du portail développeur à activer pour lire le contenu des messages d'un salon | Garder la REAction seule et prendre l'Action sur un autre événement du salon |
