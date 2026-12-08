# AREA — Identifiants délégués : abonnement aux services et cycle de vie des tokens

> Documentation d'architecture (tâche M-B3 de [PLANNING.md](../../ressources/PLANNING.md), exigences BASE-05 et BASE-06 de [PROJECT.md](../../ressources/PROJECT.md)).

| | |
|---|---|
| **Responsable** | Thomas (rôle B, authentification, services et hooks) |
| **Date** | 08/12/2026 |
| **Code** | [`src/server/connectors/oauth.ts`](../../src/server/connectors/oauth.ts), [`src/server/connectors/oauth-providers.ts`](../../src/server/connectors/oauth-providers.ts), [`src/server/subscriptions/`](../../src/server/subscriptions/) |
| **Tests** | [`tests/unit/connectors/oauth.test.ts`](../../tests/unit/connectors/oauth.test.ts), [`tests/integration/subscriptions/subscriptions.test.ts`](../../tests/integration/subscriptions/subscriptions.test.ts) |

---

## 1. En bref

- Un **identifiant délégué** est ce qu'un service remet à AREA pour agir plus tard au nom d'un utilisateur : un token d'accès, et parfois un token de rafraîchissement.
- Les hooks et les réactions tournent **sans client ouvert**. Les tokens doivent donc être stockés côté serveur et renouvelés sans l'utilisateur.
- GitHub, Gmail et Notion passent par **OAuth 2.0 avec code d'autorisation**. Un seul code générique gère les trois ; chaque service ne déclare que ses adresses, ses scopes et ses particularités.
- Les services par bot (Telegram, Discord) ont un abonnement **sans** identifiant délégué : ils ne sont pas concernés par ce document.

---

## 2. Obtenir l'accès : le parcours d'autorisation

```mermaid
sequenceDiagram
    actor U as Utilisateur
    participant C as Client web ou mobile
    participant S as Serveur AREA
    participant P as Service (GitHub…)

    C->>S: POST /services/github/authorize (session)
    S->>S: state et secret PKCE à usage unique, valables 10 min
    S-->>C: authorizationUrl
    C->>P: ouvre l'adresse dans le navigateur
    U->>P: accorde l'accès
    P->>S: GET /services/github/callback?code&state
    S->>S: consomme le state, retrouve l'utilisateur
    S->>P: échange le code (+ secret PKCE, secret du client)
    P-->>S: token d'accès, token de rafraîchissement, durée
    S->>S: abonnement + tokens enregistrés
    S-->>C: redirection /services?service=github&status=connected
```

| Protection | Contre quoi |
|---|---|
| **`state` aléatoire, à usage unique, lié à l'utilisateur et au service, valable 10 minutes** | Un attaquant qui ferait rattacher son propre compte GitHub au compte AREA d'une victime (CSRF sur le retour) |
| **PKCE (S256)** pour GitHub et Gmail | Un code d'autorisation intercepté, inutilisable sans le secret resté sur le serveur |
| **Échange du code côté serveur** | Le secret du client et les tokens ne passent jamais par le navigateur ni par le client mobile |
| **Retour toujours redirigé vers le client web**, avec un code de résultat seulement | Aucune donnée sensible dans l'adresse finale |
| **Masquage de `code`, `state` et des tokens dans les logs** | Une fuite des journaux. Vérifié par un test |

Le retour se termine par l'un de ces résultats, lus par le client web :

| `status` | `reason` | Cause |
|---|---|---|
| `connected` | — | Accès accordé, tokens enregistrés |
| `error` | `denied` | L'utilisateur a refusé chez le service |
| `error` | `invalid_state` | State inconnu, déjà utilisé, expiré ou émis pour un autre service |
| `error` | `exchange_failed` | Le service a refusé le code ou n'a pas répondu ; la cause est journalisée |

Adresse de retour à déclarer chez chaque service (tâche P-09) : `<SERVER_PUBLIC_URL>/services/<service>/callback`, par exemple `http://localhost:8080/services/github/callback` en local.

---

## 3. Stocker

Table `delegated_credentials`, une ligne par abonnement ([migration 0003](../../src/server/db/migrations/0003_subscriptions.sql)) :

| Colonne | Contenu |
|---|---|
| `access_token` | Token présenté à l'API du service |
| `refresh_token` | Token de renouvellement ; vide si le service n'en délivre pas |
| `expires_at` | Fin de validité du token d'accès ; vide s'il n'expire pas |

Un nouvel accord pour le même service **remplace** les tokens. Le token de rafraîchissement existant est gardé quand le service n'en délivre pas de nouveau.

**Limite assumée jusqu'au 23/12/2026** : les tokens sont stockés **en clair**. Le chiffrement authentifié arrive avec SEC-CRYPTO (F-B1). L'état actuel sert de preuve « avant chiffrement » (M-B8).

---

## 4. Utiliser et renouveler

Les hooks et les réactions obtiennent un token par `getAccessToken(utilisateur, service)` ([credentials.ts](../../src/server/subscriptions/credentials.ts)) :

1. Le token d'accès n'expire pas, ou expire dans plus de 60 secondes : il est renvoyé tel quel, **sans appel au service**.
2. Il expire bientôt et un token de rafraîchissement existe : le serveur en obtient un nouveau, l'enregistre et le renvoie.
3. Sinon, ou si le service refuse le rafraîchissement : erreur `REAUTHORIZATION_REQUIRED`. L'abonnement apparaît alors en `reauthorization_required` dans `GET /subscriptions`, et l'utilisateur relance l'autorisation.

---

## 5. Cycle de vie par service

| Service | Durée du token d'accès | Rafraîchissement | Ce qui met fin à l'accès |
|---|---|---|---|
| **GitHub** (OAuth App) | Pas d'expiration | Aucun | Révocation par l'utilisateur dans ses paramètres GitHub ; un an sans utilisation |
| **Gmail** (client OAuth Google) | 1 heure | Oui, demandé par `access_type=offline` et `prompt=consent` | Révocation dans le compte Google ; changement de mot de passe ; **7 jours tant que l'application Google est en mode test** |
| **Notion** (intégration publique) | Pas d'expiration | Aucun | Retrait de l'intégration dans l'espace Notion |

La limite de 7 jours de Google en mode test est le point le plus visible pour l'équipe : l'accès Gmail demandera une nouvelle autorisation chaque semaine tant que l'application n'est pas publiée. Voir [liste-areas.md, section 6](../planning/liste-areas.md#6-points-à-vérifier-le-01122026).

---

## 6. Fin de l'accès

| Événement | Effet dans AREA |
|---|---|
| L'utilisateur se désabonne (`DELETE /subscriptions/{service}`) | Abonnement et tokens supprimés. **L'accès reste accordé chez le service** : l'utilisateur le révoque lui-même, comme indiqué par le client |
| L'utilisateur révoque l'accès chez le service | Détecté au prochain appel ou rafraîchissement refusé : `REAUTHORIZATION_REQUIRED` |
| Le compte AREA est supprimé | Abonnements et tokens supprimés par la base (`ON DELETE CASCADE`) |

---

## 7. Limites connues

- **Pas de révocation chez le service au désabonnement.** Chaque service a son propre point de révocation ; à ajouter si le temps le permet.
- **Deux rafraîchissements simultanés** du même abonnement sont possibles. Les tokens de rafraîchissement de Google restent valides après usage, donc le dernier enregistré l'emporte sans perte d'accès.
- **Le retour mène toujours au client web.** Le client mobile ouvre l'autorisation dans le navigateur et relit `GET /subscriptions` à son retour.
