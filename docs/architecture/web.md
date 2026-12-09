# AREA — Architecture du client web

> Section web de la vue d'ensemble de l'architecture (tâche M-T11 de [PLANNING.md](../../ressources/PLANNING.md)), à relier depuis `docs/architecture/README.md` quand Gabin le consolide.

| | |
|---|---|
| **Auteur** | Arthur (rôle C) |
| **Date** | 09/12/2026 |
| **Code** | [`web/`](../../web/) ; commandes dans [`web/README.md`](../../web/README.md) |

---

## 1. En bref

- **Client pur** : une application React servie en fichiers statiques par nginx. Aucune règle métier : le serveur décide, le web affiche et envoie.
- **Tout passe par le contrat OpenAPI** : les types du client sont générés depuis `src/server/api/openapi.yaml`. Un appel qui ne respecte pas le contrat ne compile pas.
- **Aucun catalogue en dur** : services, Actions, REActions, paramètres et clés publiées viennent de `GET /about.json`.
- **Accessibilité et deux langues vérifiées à chaque build** : linter, tests et audit axe-core bloquent l'image Docker.

---

## 2. Place dans le produit

```
Navigateur ── HTTP ──> conteneur web (nginx, port 8081)
                          ├─ /            fichiers de l'application React
                          ├─ /client.apk  APK déposé par le service mobile
                          └─ /api/…  ──>  conteneur server (port 8080), préfixe retiré
```

Le navigateur n'appelle que l'origine du site. nginx transmet `/api/…` au serveur. En développement, Vite fait de même vers le vrai serveur ou vers le serveur simulé. Il n'y a donc pas de CORS à configurer, et la même construction sert en local, dans Compose et sur l'instance déployée.

---

## 3. Découpage du code

| Dossier | Rôle |
|---|---|
| `src/api/` | Client typé généré depuis le contrat (`schema.d.ts`, `client.ts`) ; chargement et mise en cache de `about.json` ; limites reprises du contrat |
| `src/auth/` | Session : stockage, abonnement aux changements, pages protégées |
| `src/builder/` | Modèle du builder sans React (clés disponibles, références, chemins d'erreur du serveur) et champs générés depuis `about.json` |
| `src/components/` | Éléments communs : titre qui reçoit le focus, résumé d'erreurs, champ avec aide et erreur, zone d'annonce |
| `src/pages/` | Un écran par route |
| `src/i18n/` | Textes en français et en anglais, mêmes clés (vérifié par un test) |

---

## 4. Décisions

| Sujet | Décision | Pourquoi | Alternative écartée |
|---|---|---|---|
| Rendu | Application cliente pure, React | Le sujet déconseille le full-stack ; séparation nette avec le serveur | Framework full-stack |
| Appels à l'API | Même origine, `/api` transmis par nginx | Pas de CORS, configuration identique partout | Appel direct au port 8080, avec CORS côté serveur |
| Client d'API | Types générés depuis le contrat, openapi-fetch | Une divergence avec le contrat se voit à la compilation | Appels écrits à la main |
| Session | Jeton de `POST /auth/login` dans `localStorage`, en-tête `Authorization: Bearer` ; un 401 l'efface | Session de 7 jours conservée au rechargement ; jeton opaque | Cookie `HttpOnly` : demanderait un changement du serveur et une protection CSRF |
| Erreurs | Le `code` stable du serveur sert de clé de traduction ; les `details` d'`INVALID_WORKFLOW` sont placés sur le champ concerné | Messages traduits, pas de texte anglais du serveur affiché tel quel | Afficher le message du serveur |
| Builder | **Liste d'étapes**, une liste par branche | Composable au clavier, lu dans l'ordre ; colle au modèle de l'[ADR-0002](../adr/0002-moteur-de-workflows.md) | Canvas en glisser-déposer ; assistant en écrans successifs ([question d'architecture](../planning/questions-architecture.md#3-arthur--un-builder-accessible)) |
| Key paths | Une liste des clés publiées par les nœuds **exécutés avant**, insérées à la position du curseur ; les références inconnues sont refusées avant l'envoi | Respecte la règle du serveur ; pas de saisie à l'aveugle de `{{noeud.cle}}` | Saisie libre seulement |
| Identifiants des nœuds | `trigger`, `condition`, `step_N` attribués une fois et jamais réutilisés | Une référence `{{step_2.url}}` reste juste quand l'ordre change | Identifiant tiré de la position |

---

## 5. Trajet d'une AREA, côté web

1. Le web lit `about.json` : le builder propose les Actions comme déclencheurs, les REActions comme étapes et la condition, chacune avec ses champs.
2. L'utilisateur compose le workflow. Pour chaque paramètre qui accepte des références, le web propose les clés publiées par les nœuds exécutés avant.
3. `POST /workflows` (ou `PUT`) envoie le `WorkflowInput` du contrat. Le serveur valide : un refus `INVALID_WORKFLOW` revient avec le chemin du nœud fautif, que le web affiche sur le bon champ. `SUBSCRIPTION_REQUIRED` renvoie vers l'écran des services.
4. L'activation (`PATCH`) et l'historique (`GET /workflows/{id}/runs`, `GET /runs/{id}`) se consultent sans que le web ne participe à l'exécution : les hooks et le moteur tournent sans client ouvert.

---

## 6. Vérification

- `npm run lint`, `npm test` et `npm run build` tournent dans le build de l'image Docker : une erreur bloque l'image.
- Les tests simulent le serveur route par route et vérifient les requêtes envoyées, les erreurs 400, 401, 403, 404, 409 et 500, le focus, et un audit axe-core de chaque écran.
- Audit en navigateur : [`docs/accessibility/web-audit-intermediaire.md`](../accessibility/web-audit-intermediaire.md).
