import { Client } from 'pg';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  APP_ROLE,
  checksum,
  loadMigrations,
  migrate,
  MigrationError,
  setAppRolePassword,
  type Migration,
} from '../../../src/server/db/migrations.js';
import { createTestDatabase, TEST_DATABASE_URL, type TestDatabase } from '../../db.js';

const SCHEMA_V1 = [
  'delegated_credentials',
  'email_confirmations',
  'hook_events',
  'identities',
  'oauth_states',
  'run_steps',
  'runs',
  'sessions',
  'subscriptions',
  'users',
  'workflow_nodes',
  'workflows',
];

function migration(name: string, sql: string): Migration {
  return { name, sql, checksum: checksum(sql) };
}

async function tables(client: Client): Promise<string[]> {
  const { rows } = await client.query<{ tablename: string }>(
    "SELECT tablename FROM pg_tables WHERE schemaname = 'public' ORDER BY tablename",
  );
  return rows.map((row) => row.tablename);
}

// Code d'erreur PostgreSQL d'une requête qui doit échouer
async function sqlState(query: Promise<unknown>): Promise<string | undefined> {
  try {
    await query;
  } catch (err) {
    return (err as { code?: string }).code;
  }
  return undefined;
}

// Un utilisateur et un workflow, dont dépendent les nœuds, les événements et les runs
async function insertWorkflow(client: Client): Promise<string> {
  const user = await client.query<{ id: string }>(
    "INSERT INTO users (email) VALUES ('ada@example.com') RETURNING id",
  );
  const workflow = await client.query<{ id: string }>(
    "INSERT INTO workflows (user_id, name) VALUES ($1, 'Issues vers Telegram') RETURNING id",
    [user.rows[0].id],
  );
  return workflow.rows[0].id;
}

// Chaque test part d'une base vide : les migrations y sont donc rejouées à chaque fois.
describe.skipIf(!TEST_DATABASE_URL)('base de données', () => {
  let db: TestDatabase;

  beforeEach(async () => {
    db = await createTestDatabase();
  });

  afterEach(async () => {
    await db.drop();
  });

  describe('outillage de migrations', () => {
    it('applique toutes les migrations sur une base vide', async () => {
      const migrations = await loadMigrations();

      const applied = await migrate(db.client, migrations);

      expect(applied).toEqual(migrations.map((m) => m.name));
      expect(await tables(db.client)).toEqual([...SCHEMA_V1, 'schema_migrations'].sort());
    });

    it('ne réapplique rien quand le schéma est à jour', async () => {
      const migrations = await loadMigrations();
      await migrate(db.client, migrations);

      expect(await migrate(db.client, migrations)).toEqual([]);
    });

    it('n’applique que les migrations ajoutées depuis la dernière exécution', async () => {
      const first = migration('0001_a.sql', 'CREATE TABLE a (id integer);');
      const second = migration('0002_b.sql', 'CREATE TABLE b (id integer);');
      await migrate(db.client, [first]);

      expect(await migrate(db.client, [first, second])).toEqual(['0002_b.sql']);
      expect(await tables(db.client)).toEqual(['a', 'b', 'schema_migrations']);
    });

    it('ne laisse rien d’une migration dont la dernière instruction échoue', async () => {
      const good = migration('0001_a.sql', 'CREATE TABLE a (id integer);');
      const broken = migration(
        '0002_broken.sql',
        'CREATE TABLE b (id integer); INSERT INTO b VALUES (1); SELECT * FROM missing_table;',
      );

      await expect(migrate(db.client, [good, broken])).rejects.toThrow(MigrationError);
      await expect(migrate(db.client, [good, broken])).rejects.toThrow(/0002_broken\.sql/);

      // La table b, créée par la première instruction de la migration ratée, n'existe pas
      expect(await tables(db.client)).toEqual(['a', 'schema_migrations']);
      const { rows } = await db.client.query('SELECT name FROM schema_migrations');
      expect(rows).toEqual([{ name: '0001_a.sql' }]);
    });

    it('refuse une migration modifiée après avoir été appliquée', async () => {
      await migrate(db.client, [migration('0001_a.sql', 'CREATE TABLE a (id integer);')]);
      const edited = migration('0001_a.sql', 'CREATE TABLE a (id integer, name text);');

      await expect(migrate(db.client, [edited])).rejects.toThrow(/modified after being applied/);
    });

    it('fait attendre deux exécutions simultanées au lieu de les laisser se croiser', async () => {
      const migrations = await loadMigrations();
      const second = new Client({ connectionString: db.url });
      await second.connect();
      try {
        const [a, b] = await Promise.all([
          migrate(db.client, migrations),
          migrate(second, migrations),
        ]);

        // L'une applique tout, l'autre ne trouve plus rien à faire
        expect([a.length, b.length].sort()).toEqual([0, migrations.length]);
      } finally {
        await second.end();
      }
    });
  });

  describe('schéma v1', () => {
    beforeEach(async () => {
      await migrate(db.client, await loadMigrations());
    });

    it('n’enregistre qu’une fois la même occurrence d’un hook', async () => {
      const workflowId = await insertWorkflow(db.client);
      const insert = () =>
        db.client.query(
          `INSERT INTO hook_events (workflow_id, dedup_key, payload)
           VALUES ($1, 'issue-42', '{"title": "Bug"}')
           ON CONFLICT DO NOTHING`,
          [workflowId],
        );

      const first = await insert();
      const replayed = await insert();

      expect(first.rowCount).toBe(1);
      expect(replayed.rowCount).toBe(0);
      const { rows } = await db.client.query('SELECT count(*)::int AS count FROM hook_events');
      expect(rows[0].count).toBe(1);
    });

    it('range dans la même table des nœuds aux paramètres différents', async () => {
      const workflowId = await insertWorkflow(db.client);
      await db.client.query(
        `INSERT INTO workflow_nodes (workflow_id, type, params, position) VALUES
           ($1, 'github.new_issue', '{"repository": "area/demo"}', 0),
           ($1, 'telegram.send_message', '{"chat": 1234, "text": "{{trigger.title}}"}', 1)`,
        [workflowId],
      );

      const { rows } = await db.client.query(
        'SELECT type, params FROM workflow_nodes WHERE workflow_id = $1 ORDER BY position',
        [workflowId],
      );

      expect(rows).toEqual([
        { type: 'github.new_issue', params: { repository: 'area/demo' } },
        { type: 'telegram.send_message', params: { chat: 1234, text: '{{trigger.title}}' } },
      ]);
    });

    it('accepte plus de quatre réactions et une condition à deux branches', async () => {
      const workflowId = await insertWorkflow(db.client);
      await db.client.query(
        `INSERT INTO workflow_nodes (workflow_id, type, branch, position)
         SELECT $1, 'demo.reaction', 'main', n FROM generate_series(0, 6) AS n`,
        [workflowId],
      );
      await db.client.query(
        `INSERT INTO workflow_nodes (workflow_id, type, branch, position) VALUES
           ($1, 'demo.reaction', 'then', 0),
           ($1, 'demo.reaction', 'else', 0)`,
        [workflowId],
      );

      const { rows } = await db.client.query(
        'SELECT count(*)::int AS count FROM workflow_nodes WHERE workflow_id = $1',
        [workflowId],
      );
      expect(rows[0].count).toBe(9);
    });

    it('refuse deux nœuds à la même place et des paramètres qui ne sont pas un objet', async () => {
      const workflowId = await insertWorkflow(db.client);
      const insert = (params: string) =>
        db.client.query(
          "INSERT INTO workflow_nodes (workflow_id, type, params, position) VALUES ($1, 'demo.reaction', $2, 0)",
          [workflowId, params],
        );
      await insert('{}');

      expect(await sqlState(insert('{}'))).toBe('23505');
      expect(await sqlState(insert('[1, 2]'))).toBe('23514');
    });

    it('ne rattache une identité externe qu’à un seul compte', async () => {
      const { rows } = await db.client.query<{ id: string }>(
        "INSERT INTO users (email) VALUES ('ada@example.com'), ('bob@example.com') RETURNING id",
      );
      const link = (userId: string) =>
        db.client.query(
          "INSERT INTO identities (user_id, provider, subject) VALUES ($1, 'google', 'sub-1')",
          [userId],
        );
      await link(rows[0].id);

      expect(await sqlState(link(rows[1].id))).toBe('23505');
    });

    it('refuse deux comptes pour la même adresse, quelle que soit la casse', async () => {
      await db.client.query("INSERT INTO users (email) VALUES ('ada@example.com')");

      expect(
        await sqlState(db.client.query("INSERT INTO users (email) VALUES ('Ada@Example.com')")),
      ).toBe('23505');
    });

    it('supprime avec un compte ses workflows, leurs nœuds, leurs événements et leurs runs', async () => {
      const workflowId = await insertWorkflow(db.client);
      const node = await db.client.query<{ id: string }>(
        "INSERT INTO workflow_nodes (workflow_id, type, position) VALUES ($1, 'demo.trigger', 0) RETURNING id",
        [workflowId],
      );
      const run = await db.client.query<{ id: string }>(
        'INSERT INTO runs (workflow_id) VALUES ($1) RETURNING id',
        [workflowId],
      );
      await db.client.query(
        "INSERT INTO run_steps (run_id, node_id, node_type) VALUES ($1, $2, 'demo.trigger')",
        [run.rows[0].id, node.rows[0].id],
      );
      await db.client.query(
        "INSERT INTO hook_events (workflow_id, dedup_key) VALUES ($1, 'issue-42')",
        [workflowId],
      );

      await db.client.query('DELETE FROM users');

      for (const table of ['workflows', 'workflow_nodes', 'hook_events', 'runs', 'run_steps']) {
        const { rows } = await db.client.query(`SELECT count(*)::int AS count FROM ${table}`);
        expect(rows[0].count, table).toBe(0);
      }
    });

    it('garde l’historique d’un run quand son nœud est supprimé du workflow', async () => {
      const workflowId = await insertWorkflow(db.client);
      const node = await db.client.query<{ id: string }>(
        "INSERT INTO workflow_nodes (workflow_id, type, position) VALUES ($1, 'demo.trigger', 0) RETURNING id",
        [workflowId],
      );
      const run = await db.client.query<{ id: string }>(
        'INSERT INTO runs (workflow_id) VALUES ($1) RETURNING id',
        [workflowId],
      );
      await db.client.query(
        "INSERT INTO run_steps (run_id, node_id, node_type, status) VALUES ($1, $2, 'demo.trigger', 'succeeded')",
        [run.rows[0].id, node.rows[0].id],
      );

      await db.client.query('DELETE FROM workflow_nodes');

      const { rows } = await db.client.query('SELECT node_id, node_type, status FROM run_steps');
      expect(rows).toEqual([{ node_id: null, node_type: 'demo.trigger', status: 'succeeded' }]);
    });

    it('refuse un état de run inconnu', async () => {
      const workflowId = await insertWorkflow(db.client);

      expect(
        await sqlState(
          db.client.query("INSERT INTO runs (workflow_id, status) VALUES ($1, 'exploded')", [
            workflowId,
          ]),
        ),
      ).toBe('23514');
    });
  });

  describe('rôle applicatif', () => {
    let app: Client;

    beforeEach(async () => {
      await migrate(db.client, await loadMigrations());
      await setAppRolePassword(db.client, "app-pass'word");
      app = new Client({ connectionString: db.urlFor(APP_ROLE, "app-pass'word") });
      await app.connect();
    });

    afterEach(async () => {
      await app.end();
    });

    it('lit et écrit les données', async () => {
      await app.query("INSERT INTO users (email) VALUES ('ada@example.com')");
      await app.query("UPDATE users SET email = 'ada@example.org'");

      const { rows } = await app.query('SELECT email FROM users');
      expect(rows).toEqual([{ email: 'ada@example.org' }]);

      await app.query('DELETE FROM users');
    });

    it('ne peut ni supprimer, ni modifier, ni créer une table', async () => {
      expect(await sqlState(app.query('DROP TABLE users'))).toBe('42501');
      expect(await sqlState(app.query('ALTER TABLE users ADD COLUMN admin boolean'))).toBe('42501');
      expect(await sqlState(app.query('CREATE TABLE loot (id integer)'))).toBe('42501');
      expect(await sqlState(app.query('TRUNCATE users CASCADE'))).toBe('42501');
    });

    it('ne peut pas réécrire le journal des migrations', async () => {
      expect(await sqlState(app.query('DELETE FROM schema_migrations'))).toBe('42501');
    });
  });
});
