import { randomBytes, scrypt as scryptCallback, timingSafeEqual, type ScryptOptions } from 'node:crypto';
import { promisify } from 'node:util';

const scrypt = promisify(scryptCallback) as (
  password: string,
  salt: Buffer,
  keyLength: number,
  options: ScryptOptions,
) => Promise<Buffer>;

// Paramètres scrypt : N = 2^15, r = 8, p = 1, soit 32 Mio de mémoire par calcul.
const COST_LOG2 = 15;
const BLOCK_SIZE = 8;
const PARALLELISM = 1;
const KEY_LENGTH = 64;
const SALT_LENGTH = 16;
const MAX_MEMORY = 64 * 1024 * 1024;

// Format stocké : scrypt$<log2 N>$<r>$<p>$<sel>$<empreinte>, en base64.
// Les paramètres accompagnent l'empreinte : ils peuvent augmenter sans invalider les mots de passe existants.
export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(SALT_LENGTH);
  const hash = await scrypt(password, salt, KEY_LENGTH, {
    N: 2 ** COST_LOG2,
    r: BLOCK_SIZE,
    p: PARALLELISM,
    maxmem: MAX_MEMORY,
  });
  return ['scrypt', COST_LOG2, BLOCK_SIZE, PARALLELISM, salt.toString('base64'), hash.toString('base64')].join('$');
}

// Compare en temps constant ; une empreinte illisible ne correspond à aucun mot de passe.
export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const parts = stored.split('$');
  if (parts.length !== 6 || parts[0] !== 'scrypt') return false;
  const [costLog2, blockSize, parallelism] = parts.slice(1, 4).map(Number);
  if (![costLog2, blockSize, parallelism].every((n) => Number.isInteger(n) && n > 0)) return false;

  const salt = Buffer.from(parts[4], 'base64');
  const expected = Buffer.from(parts[5], 'base64');
  if (expected.length === 0) return false;
  const actual = await scrypt(password, salt, expected.length, {
    N: 2 ** costLog2,
    r: blockSize,
    p: parallelism,
    maxmem: MAX_MEMORY,
  });
  return timingSafeEqual(actual, expected);
}

let dummy: Promise<string> | undefined;

// Empreinte vérifiée quand l'adresse est inconnue : la réponse prend le même temps qu'un mauvais mot de passe.
export function dummyHash(): Promise<string> {
  dummy ??= hashPassword(randomBytes(16).toString('hex'));
  return dummy;
}
