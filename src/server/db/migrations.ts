import { createHash } from 'node:crypto';
import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Client } from 'pg';

// Rôle PostgreSQL du serveur : il lit et écrit les données, sans aucun droit sur le schéma.
// Le même nom est écrit en dur dans la migration 0001_privileges.sql.
export const APP_ROLE = 'area_app';

export const MIGRATIONS_DIR = fileURLToPath(new URL('./migrations/', import.meta.url));

// Quatre chiffres, puis un nom en minuscules : 0007_hook_schedules.sql
const FILE_NAME = /^\d{4}_[a-z0-9_]+\.sql$/;

export interface Migration {
  name: string;
  sql: string;
  checksum: string;
}

export class MigrationError extends Error {
  constructor(message: string, options?: ErrorOptions) {
    super(message, options);
    this.name = 'MigrationError';
  }
}

// Empreinte du contenu, insensible aux fins de ligne : un clone Windows et un conteneur Linux donnent la même.
export function checksum(sql: string): string {
  return createHash('sha256').update(sql.replace(/\r\n/g, '\n')).digest('hex');
}

// Lit les migrations d'un dossier, triées par nom. Refuse un fichier .sql mal nommé plutôt que de l'ignorer.
export async function loadMigrations(dir: string = MIGRATIONS_DIR): Promise<Migration[]> {
  const names = (await readdir(dir)).filter((name) => name.endsWith('.sql')).sort();
  const invalid = names.filter((name) => !FILE_NAME.test(name));
  if (invalid.length > 0) {
    throw new MigrationError(
      `Invalid migration file name: ${invalid.join(', ')} (expected NNNN_snake_case.sql)`,
    );
  }
  return Promise.all(
    names.map(async (name) => {
      const sql = await readFile(join(dir, name), 'utf8');
      return { name, sql, checksum: checksum(sql) };
    }),
  );
}

// Applique les migrations qui manquent, dans l'ordre des noms, et renvoie celles qui viennent d'être appliquées.
// Chaque migration s'exécute dans sa propre transaction, avec son inscription au journal :
// si une instruction échoue, rien de cette migration ne reste dans la base.
export async function migrate(
  client: Client,
  migrations: Migration[],
  log: (message: string) => void = () => {},
): Promise<string[]> {
  // Verrou de session : deux exécutions simultanées s'attendent au lieu de se croiser.
  await client.query("SELECT pg_advisory_lock(hashtext('area:migrations'))");
  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS schema_migrations (
        name       text PRIMARY KEY,
        checksum   text NOT NULL,
        applied_at timestamptz NOT NULL DEFAULT now()
      )`);
    const { rows } = await client.query<{ name: string; checksum: string }>(
      'SELECT name, checksum FROM schema_migrations',
    );
    const applied = new Map(rows.map((row) => [row.name, row.checksum]));

    for (const migration of migrations) {
      const known = applied.get(migration.name);
      if (known !== undefined && known !== migration.checksum) {
        throw new MigrationError(
          `Migration ${migration.name} was modified after being applied: write a new migration instead`,
        );
      }
    }

    const done: string[] = [];
    for (const migration of migrations) {
      if (applied.has(migration.name)) continue;
      await client.query('BEGIN');
      try {
        await client.query(migration.sql);
        await client.query('INSERT INTO schema_migrations (name, checksum) VALUES ($1, $2)', [
          migration.name,
          migration.checksum,
        ]);
        await client.query('COMMIT');
      } catch (err) {
        await client.query('ROLLBACK');
        const reason = err instanceof Error ? err.message : String(err);
        throw new MigrationError(`Migration ${migration.name} failed and was rolled back: ${reason}`, {
          cause: err,
        });
      }
      log(`applied ${migration.name}`);
      done.push(migration.name);
    }
    return done;
  } finally {
    await client.query("SELECT pg_advisory_unlock(hashtext('area:migrations'))");
  }
}

// Donne au rôle applicatif le droit de se connecter, avec ce mot de passe.
// Le rôle lui-même et ses droits sont créés par la migration 0001_privileges.sql.
export async function setAppRolePassword(client: Client, password: string): Promise<void> {
  // ALTER ROLE n'accepte pas de paramètre lié : le mot de passe est échappé par le pilote.
  await client.query(`ALTER ROLE ${APP_ROLE} LOGIN PASSWORD ${client.escapeLiteral(password)}`);
}
