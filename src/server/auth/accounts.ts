import { AppError } from '../core/errors.js';

export interface RegisterInput {
  email: string;
  password: string;
}

export interface Account {
  id: string;
  email: string;
}

// Crée un compte local en attente de confirmation.
export async function registerAccount(_input: RegisterInput): Promise<Account> {
  throw new AppError('NOT_IMPLEMENTED', 'Account creation is not implemented yet');
}
