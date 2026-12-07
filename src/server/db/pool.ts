import { Pool } from 'pg';

// Ce dont le code métier a besoin pour interroger la base : un groupe de connexions ou une connexion seule.
export type Queryable = Pick<Pool, 'query'>;

// Ouvre le groupe de connexions du serveur. L'adresse est celle du rôle applicatif (DATABASE_URL).
export function createPool(databaseUrl: string): Pool {
  return new Pool({ connectionString: databaseUrl });
}

// Code PostgreSQL d'une violation de contrainte d'unicité.
export function isUniqueViolation(err: unknown): boolean {
  return (err as { code?: string } | null)?.code === '23505';
}
