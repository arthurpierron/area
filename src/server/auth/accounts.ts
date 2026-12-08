import { requireDb, type Deps } from '../core/deps.js';
import { AppError } from '../core/errors.js';
import { hashToken, newToken } from '../core/tokens.js';
import { isUniqueViolation } from '../db/pool.js';
import { hashPassword } from './passwords.js';

export const CONFIRMATION_TTL_HOURS = 24;

export interface RegisterInput {
  email: string;
  password: string;
}

export interface Account {
  id: string;
  email: string;
}

// Crée un compte local non confirmé et envoie le lien de confirmation.
// Le compte et son jeton sont écrits par une seule requête : l'un n'existe jamais sans l'autre.
export async function registerAccount(deps: Deps, input: RegisterInput): Promise<Account> {
  const db = requireDb(deps);
  const passwordHash = await hashPassword(input.password);
  const token = newToken();

  let account: Account;
  try {
    const { rows } = await db.query<Account>(
      `WITH created AS (
         INSERT INTO users (email, password_hash) VALUES ($1, $2) RETURNING id, email
       ), confirmation AS (
         INSERT INTO email_confirmations (token_hash, user_id, expires_at)
         SELECT $3, id, now() + make_interval(hours => $4) FROM created
       )
       SELECT id, email FROM created`,
      [input.email, passwordHash, hashToken(token), CONFIRMATION_TTL_HOURS],
    );
    account = rows[0];
  } catch (err) {
    if (isUniqueViolation(err)) throw new AppError('CONFLICT', 'An account already exists for this email');
    throw err;
  }

  const link = `${deps.webPublicUrl}/confirm?token=${token}`;
  await deps.mailer.send({
    to: account.email,
    subject: 'AREA : confirmez votre adresse / confirm your email address',
    text:
      `Confirmez votre adresse en ouvrant ce lien :\nConfirm your email address by opening this link:\n\n${link}\n\n` +
      `Ce lien expire dans ${CONFIRMATION_TTL_HOURS} heures. / This link expires in ${CONFIRMATION_TTL_HOURS} hours.`,
  });
  return account;
}

// Confirme l'adresse du compte qui possède ce jeton. Le jeton est supprimé : il ne sert qu'une fois.
export async function confirmEmail(deps: Deps, token: string): Promise<Account> {
  const db = requireDb(deps);
  const { rows } = await db.query<Account>(
    `WITH used AS (
       DELETE FROM email_confirmations WHERE token_hash = $1 AND expires_at > now() RETURNING user_id
     )
     UPDATE users SET email_confirmed_at = coalesce(email_confirmed_at, now())
     FROM used WHERE users.id = used.user_id
     RETURNING users.id, users.email`,
    [hashToken(token)],
  );
  if (rows.length === 0) throw new AppError('INVALID_TOKEN', 'Confirmation token is invalid or expired');
  return rows[0];
}
