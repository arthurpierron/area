-- Confirmation d'adresse et sessions (rôle B).
-- Seule l'empreinte SHA-256 de chaque jeton est stockée : un dump de la base ne donne aucun jeton utilisable.

-- Un jeton par lien de confirmation envoyé ; supprimé quand il est utilisé.
CREATE TABLE email_confirmations (
  token_hash text PRIMARY KEY,
  user_id    uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  expires_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX email_confirmations_user_id_idx ON email_confirmations (user_id);

-- Une session par connexion réussie ; le client envoie le jeton dans l'en-tête Authorization.
CREATE TABLE sessions (
  token_hash text PRIMARY KEY,
  user_id    uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  expires_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX sessions_user_id_idx ON sessions (user_id);
