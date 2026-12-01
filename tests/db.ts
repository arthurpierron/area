import { randomBytes } from 'node:crypto';
import { Client } from 'pg';

// Adresse d'un PostgreSQL jetable, connecté avec un rôle qui peut créer des bases (`make test-db`).
// Sans elle, les tests de la base sont ignorés.
export const TEST_DATABASE_URL = process.env.TEST_DATABASE_URL;

export interface TestDatabase {
  // Connexion du rôle propriétaire à la base vide
  client: Client;
  // Adresse de cette base pour le même rôle
  url: string;
  // Adresse de la même base pour un autre rôle
  urlFor(user: string, password: string): string;
  drop(): Promise<void>;
}

// Crée une base vide au nom aléatoire : chaque test part d'une base sans aucune table.
export async function createTestDatabase(): Promise<TestDatabase> {
  if (!TEST_DATABASE_URL) throw new Error('TEST_DATABASE_URL is not set');
  const name = `area_test_${randomBytes(6).toString('hex')}`;

  const admin = new Client({ connectionString: TEST_DATABASE_URL });
  await admin.connect();
  await admin.query(`CREATE DATABASE ${name}`);

  const url = new URL(TEST_DATABASE_URL);
  url.pathname = `/${name}`;
  const client = new Client({ connectionString: url.toString() });
  await client.connect();

  return {
    client,
    url: url.toString(),
    urlFor(user, password) {
      const other = new URL(url);
      other.username = user;
      other.password = password;
      return other.toString();
    },
    async drop() {
      await client.end();
      await admin.query(`DROP DATABASE ${name} WITH (FORCE)`);
      await admin.end();
    },
  };
}
