# AREA — Intégration I-1 : constat du 08/12/2026

> Intégration I-1 (tâche M-T2 de [PLANNING.md](../../ressources/PLANNING.md)), jouée en avance le 08/12/2026 à 17 h 10 pour mesurer l'écart avant l'atelier du 09/12/2026.
> Elle sera rejouée le 09/12/2026 en fin de journée, après les fusions du jour.

| | |
|---|---|
| **Version testée** | `main` au commit `b618ed6` (« Merge mb3 into main »), clone neuf, `.env` copié depuis `.env.example` sans modification |
| **Hors version testée** | Rédigés le 08/12/2026 et pas encore fusionnés : le contrat 0.4.0 (workflows, runs, `about.json`), les ADR 0001 à 0003, et M-A2 (interface de nœud, registre, `about.json` servi) |
| **Commande** | `docker compose up --build -d` |

## 1. Résultat par critère

| Critère d'I-1 | Résultat | Constat |
|---|---|---|
| `docker compose up` démarre serveur, web et base depuis un clone neuf | **Atteint** | Stack prête en 41 s (caches Docker déjà remplis). `db` sain, `migrate` et `mobile` terminés avec le code 0, `server` sain, `web` démarré |
| L'interface OpenAPI s'affiche | **Atteint** | `/docs/` répond 200 ; `/docs/json` sert le contrat 0.3.0 (10 chemins) |
| `about.json` sert les nœuds d'exemple | **Non atteint** | `GET /about.json` répond 404 : la route n'est pas dans le contrat de `main`. M-A2, écrite le 08/12/2026 au soir, la sert avec deux nœuds d'exemple et la condition ; le critère sera atteint à sa fusion |
| Un compte se crée depuis le web | **Atteint** | Formulaire `/register` envoyé ; page « Compte créé » ; l'e-mail de confirmation s'écrit dans les logs du serveur |
| Il se confirme depuis le web | **Non atteint côté web** | Le lien ouvre `/confirm?token=…`, qui affiche une page vide : la route n'existe pas dans le client web. **Le serveur est prêt** : `POST /auth/confirm` répond 200, puis 400 `INVALID_TOKEN` au second usage |
| Il se connecte depuis le web | **Non atteint côté web** | `/login` affiche une page vide. **Le serveur est prêt** : 403 `EMAIL_NOT_CONFIRMED` avant confirmation, session ouverte après, `GET /me` 200, déconnexion 204 puis `GET /me` 401 |
| La CI est verte | **Non atteint** | Pas de dossier `.github/` : aucune CI (M-D2, Léo) |
| Aucune branche ouverte ne passe le jeudi | À vérifier le 09/12/2026 | — |

Constaté en plus :

- **APK** : `http://localhost:8081/client.apk` sert un APK de 9,2 Mo.
- **Abonnements** : `GET /subscriptions` répond une liste vide ; `POST /services/github/authorize` répond 404 `NOT_FOUND` parce que `.env.example` ne fournit pas d'application OAuth2 GitHub. C'est le comportement prévu ; pour la défense, il faudra des identifiants GitHub dans le `.env` de la machine de démonstration.
- **Mobile** : l'application ne parle pas encore au serveur (pas de client HTTP).

## 2. Ce qui manque pour passer I-1 le 09/12/2026

| Manque | Tâche | Porteur |
|---|---|---|
| Pages web `/confirm` et `/login` | M-C2 (fin) | Arthur |
| Fusion de M-A2 (`GET /about.json` généré depuis le registre de nœuds) | M-A2 | Gabin |
| CI verte sur `main` | M-D2 | Léo |
| Contrat 0.4.0 et ADR 0001 à 0003 fusionnés, puis acceptés à l'atelier M-T3 | M-T1, M-T3 | Tous |

## 3. Incident d'environnement

Sur le poste de Gabin, Docker Desktop 4.77.0 plantait au démarrage : des fichiers de socket périmés (`%LOCALAPPDATA%\Docker\run\dockerInference`, puis `%LOCALAPPDATA%\docker-secrets-engine\engine.sock`) ne pouvaient plus être supprimés. Contournement : quitter Docker Desktop, renommer ces deux dossiers (Docker les recrée), relancer. Les dossiers `*.stale-*` déjà présents montrent que l'incident s'était produit le 01/12/2026.
