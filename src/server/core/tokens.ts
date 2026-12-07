import { createHash, randomBytes } from 'node:crypto';

// Jeton opaque de 256 bits, utilisable tel quel dans une URL ou un en-tête.
export function newToken(): string {
  return randomBytes(32).toString('base64url');
}

// Empreinte SHA-256 stockée en base à la place du jeton : un dump ne donne aucun jeton utilisable.
export function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}
