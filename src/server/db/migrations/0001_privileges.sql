-- Rôle applicatif : celui du serveur. Il lit et écrit les données, sans aucun droit sur le schéma.
-- Il est créé sans droit de connexion ; la commande de migration lui donne un mot de passe (DB_APP_PASSWORD).
DO $$
BEGIN
  CREATE ROLE area_app NOLOGIN;
EXCEPTION WHEN duplicate_object OR unique_violation THEN
  NULL; -- les rôles sont communs à toutes les bases d'un serveur PostgreSQL : il peut déjà exister
END
$$;

-- Toute table créée ensuite par une migration reçoit ces droits :
-- les migrations suivantes n'ont aucun GRANT à écrire.
ALTER DEFAULT PRIVILEGES IN SCHEMA public
  GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO area_app;
ALTER DEFAULT PRIVILEGES IN SCHEMA public
  GRANT USAGE, SELECT ON SEQUENCES TO area_app;
