import { describe, expect, it } from 'vitest';
import { hashToken, newToken } from '../../../src/server/core/tokens.js';

describe('jetons', () => {
  it('produit des jetons de 256 bits, différents à chaque appel', () => {
    const token = newToken();
    expect(token).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(newToken()).not.toBe(token);
  });

  it('stocke une empreinte stable qui ne contient pas le jeton', () => {
    const token = newToken();
    expect(hashToken(token)).toBe(hashToken(token));
    expect(hashToken(token)).toMatch(/^[0-9a-f]{64}$/);
    expect(hashToken(token)).not.toContain(token);
  });
});
