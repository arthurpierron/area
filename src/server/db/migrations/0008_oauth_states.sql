-- Autorisations OAuth2 en cours (rôle B).
-- Une ligne est écrite quand l'utilisateur lance l'autorisation, et supprimée au retour du service :
-- le paramètre state ne sert qu'une fois et relie le retour à l'utilisateur qui l'a lancé.
CREATE TABLE oauth_states (
  -- Empreinte SHA-256 du paramètre state envoyé au service
  state_hash    text PRIMARY KEY,
  user_id       uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  service       text NOT NULL,
  -- Secret PKCE, présenté au service avec le code d'autorisation
  code_verifier text NOT NULL,
  expires_at    timestamptz NOT NULL,
  created_at    timestamptz NOT NULL DEFAULT now()
);
