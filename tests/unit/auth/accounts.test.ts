import { describe, expect, it } from 'vitest';
import { registerAccount } from '../../../src/server/auth/accounts.js';
import { AppError } from '../../../src/server/core/errors.js';

describe('registerAccount', () => {
  it('lève une erreur métier NOT_IMPLEMENTED, sans dépendre de HTTP', async () => {
    const promise = registerAccount({ email: 'alice@example.com', password: 'motdepasse-long-123' });
    await expect(promise).rejects.toBeInstanceOf(AppError);
    await expect(promise).rejects.toMatchObject({ code: 'NOT_IMPLEMENTED' });
  });
});
