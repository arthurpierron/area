-- Abonnements aux services et identifiants délégués (rôle B).
--
-- Il n'y a pas de table des services : le catalogue est déclaré par le code du serveur
-- (registre, about.json). La colonne `service` porte l'identifiant du registre, par exemple 'github'.
-- Ajouter un service ne demande donc aucune migration.
CREATE TABLE subscriptions (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  service    text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, service)
);

-- Ce qu'un service a remis pour agir plus tard au nom de l'utilisateur (OAuth2).
-- Table séparée : les services par bot (Telegram, Discord) ont un abonnement sans identifiants.
-- v1 : les tokens sont stockés en clair. Le chiffrement authentifié arrive avec SEC-CRYPTO (F-B1) ;
-- l'état « avant » sert de preuve (M-B8).
CREATE TABLE delegated_credentials (
  subscription_id uuid PRIMARY KEY REFERENCES subscriptions (id) ON DELETE CASCADE,
  access_token    text NOT NULL,
  -- NULL : le service n'en délivre pas
  refresh_token   text,
  -- NULL : le token d'accès n'expire pas
  expires_at      timestamptz,
  updated_at      timestamptz NOT NULL DEFAULT now()
);
