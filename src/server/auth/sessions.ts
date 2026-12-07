import { requireDb, type Deps } from '../core/deps.js';
import { AppError } from '../core/errors.js';
import { hashToken, newToken } from '../core/tokens.js';
import type { Account } from './accounts.js';
import { dummyHash, verifyPassword } from './passwords.js';

export const SESSION_TTL_DAYS = 7;

export interface LoginInput {
  email: string;
  password: string;
}

export interface Session {
  token: string;
  expiresAt: string;
  user: Account;
}

interface UserRow {
  id: string;
  email: string;
  password_hash: string | null;
  email_confirmed_at: Date | null;
}

// Ouvre une session pour un compte local confirmé.
// Adresse inconnue et mauvais mot de passe donnent la même erreur, dans le même temps.
export async function login(deps: Deps, input: LoginInput): Promise<Session> {
  const db = requireDb(deps);
  const { rows } = await db.query<UserRow>(
    'SELECT id, email, password_hash, email_confirmed_at FROM users WHERE lower(email) = lower($1)',
    [input.email],
  );
  const user = rows[0];
  const passwordOk = await verifyPassword(input.password, user?.password_hash ?? (await dummyHash()));
  if (!user || !user.password_hash || !passwordOk) {
    throw new AppError('UNAUTHORIZED', 'Invalid email or password');
  }
  if (!user.email_confirmed_at) {
    throw new AppError('EMAIL_NOT_CONFIRMED', 'Email address is not confirmed');
  }

  await db.query('DELETE FROM sessions WHERE user_id = $1 AND expires_at <= now()', [user.id]);
  const token = newToken();
  const created = await db.query<{ expires_at: Date }>(
    `INSERT INTO sessions (token_hash, user_id, expires_at)
     VALUES ($1, $2, now() + make_interval(days => $3))
     RETURNING expires_at`,
    [hashToken(token), user.id, SESSION_TTL_DAYS],
  );
  return {
    token,
    expiresAt: created.rows[0].expires_at.toISOString(),
    user: { id: user.id, email: user.email },
  };
}

// Renvoie le compte d'une session valide, ou null si le jeton est inconnu ou expiré.
export async function authenticate(deps: Deps, token: string): Promise<Account | null> {
  const db = requireDb(deps);
  const { rows } = await db.query<Account>(
    `SELECT users.id, users.email FROM sessions
     JOIN users ON users.id = sessions.user_id
     WHERE sessions.token_hash = $1 AND sessions.expires_at > now()`,
    [hashToken(token)],
  );
  return rows[0] ?? null;
}

// Ferme la session : le jeton cesse immédiatement d'être accepté.
export async function logout(deps: Deps, token: string): Promise<void> {
  const db = requireDb(deps);
  await db.query('DELETE FROM sessions WHERE token_hash = $1', [hashToken(token)]);
}
