import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { checksum, loadMigrations, MigrationError } from '../../../src/server/db/migrations.js';

describe('loadMigrations', () => {
  let dir: string;

  beforeEach(async () => {
    dir = await mkdtemp(join(tmpdir(), 'area-migrations-'));
  });

  afterEach(async () => {
    await rm(dir, { recursive: true, force: true });
  });

  it('renvoie les migrations triées par nom, avec leur empreinte', async () => {
    await writeFile(join(dir, '0002_second.sql'), 'SELECT 2;');
    await writeFile(join(dir, '0001_first.sql'), 'SELECT 1;');
    await writeFile(join(dir, 'README.md'), 'ignoré');

    const migrations = await loadMigrations(dir);

    expect(migrations.map((m) => m.name)).toEqual(['0001_first.sql', '0002_second.sql']);
    expect(migrations[0]).toEqual({
      name: '0001_first.sql',
      sql: 'SELECT 1;',
      checksum: checksum('SELECT 1;'),
    });
  });

  it('refuse un fichier .sql mal nommé au lieu de l’ignorer', async () => {
    await writeFile(join(dir, '0001_first.sql'), 'SELECT 1;');
    await writeFile(join(dir, 'add-users.sql'), 'SELECT 2;');

    await expect(loadMigrations(dir)).rejects.toThrow(MigrationError);
    await expect(loadMigrations(dir)).rejects.toThrow(/add-users\.sql/);
  });

  it('charge les migrations du dépôt', async () => {
    const migrations = await loadMigrations();

    expect(migrations.length).toBeGreaterThan(0);
    expect(migrations[0].name).toBe('0001_privileges.sql');
  });
});

describe('checksum', () => {
  it('ne dépend pas des fins de ligne', () => {
    expect(checksum('CREATE TABLE a ();\r\nSELECT 1;\r\n')).toBe(
      checksum('CREATE TABLE a ();\nSELECT 1;\n'),
    );
  });

  it('change quand le contenu change', () => {
    expect(checksum('SELECT 1;')).not.toBe(checksum('SELECT 2;'));
  });
});
