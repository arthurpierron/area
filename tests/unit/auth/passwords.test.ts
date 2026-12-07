import { describe, expect, it } from 'vitest';
import { dummyHash, hashPassword, verifyPassword } from '../../../src/server/auth/passwords.js';

describe('mots de passe', () => {
  it('stocke une empreinte scrypt salée, jamais le mot de passe', async () => {
    const hash = await hashPassword('motdepasse-long-123');
    expect(hash).toMatch(/^scrypt\$15\$8\$1\$[A-Za-z0-9+/=]+\$[A-Za-z0-9+/=]+$/);
    expect(hash).not.toContain('motdepasse-long-123');
    expect(await hashPassword('motdepasse-long-123')).not.toBe(hash);
  });

  it('accepte le bon mot de passe et refuse un autre', async () => {
    const hash = await hashPassword('motdepasse-long-123');
    expect(await verifyPassword('motdepasse-long-123', hash)).toBe(true);
    expect(await verifyPassword('motdepasse-long-124', hash)).toBe(false);
  });

  it('refuse une empreinte illisible au lieu de lever une erreur', async () => {
    expect(await verifyPassword('x', 'pas-une-empreinte')).toBe(false);
    expect(await verifyPassword('x', 'scrypt$a$b$c$d$e')).toBe(false);
  });

  it('fournit une empreinte factice qui ne correspond à aucun mot de passe courant', async () => {
    expect(await verifyPassword('', await dummyHash())).toBe(false);
  });
});
