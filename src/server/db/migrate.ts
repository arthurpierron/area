// Point d'entrée en ligne de commande : applique les migrations manquantes, puis s'arrête.
//   MIGRATIONS_DATABASE_URL  connexion du rôle propriétaire du schéma (obligatoire)
//   DB_APP_PASSWORD          mot de passe à donner au rôle applicatif (facultatif)
import { Client } from 'pg';
import { APP_ROLE, loadMigrations, migrate, setAppRolePassword } from './migrations.js';

const log = (message: string) => process.stdout.write(`[migrate] ${message}\n`);

const url = process.env.MIGRATIONS_DATABASE_URL;
if (!url) {
  process.stderr.write('[migrate] MIGRATIONS_DATABASE_URL is required\n');
  process.exit(1);
}

const client = new Client({ connectionString: url });
try {
  await client.connect();
  const applied = await migrate(client, await loadMigrations(), log);
  log(applied.length === 0 ? 'schema already up to date' : `${applied.length} migration(s) applied`);

  const password = process.env.DB_APP_PASSWORD;
  if (password) {
    await setAppRolePassword(client, password);
    log(`role ${APP_ROLE} can log in`);
  }
} catch (err) {
  // Le message seul : l'objet d'erreur du pilote peut contenir la chaîne de connexion.
  process.stderr.write(`[migrate] ${err instanceof Error ? err.message : String(err)}\n`);
  process.exitCode = 1;
} finally {
  await client.end().catch(() => {});
}
