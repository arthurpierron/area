-- Comptes (rôle B).
-- Un utilisateur se connecte par mot de passe, par une identité externe, ou par les deux.
CREATE TABLE users (
  id                 uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email              text NOT NULL,
  -- NULL : compte créé par une identité externe, sans mot de passe local
  password_hash      text,
  -- NULL : adresse pas encore confirmée
  email_confirmed_at timestamptz,
  created_at         timestamptz NOT NULL DEFAULT now()
);

-- Une adresse, un compte, sans tenir compte de la casse
CREATE UNIQUE INDEX users_email_key ON users (lower(email));

-- Identités externes (OIDC) rattachées à un compte local.
CREATE TABLE identities (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  -- Fournisseur d'identité, par exemple 'google'
  provider   text NOT NULL,
  -- Identifiant stable de l'utilisateur chez ce fournisseur (claim « sub »)
  subject    text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  -- Une identité externe ne se rattache qu'à un seul compte
  UNIQUE (provider, subject)
);

CREATE INDEX identities_user_id_idx ON identities (user_id);
