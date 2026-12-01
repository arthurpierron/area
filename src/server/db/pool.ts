import { Pool } from 'pg';

// Ouvre le groupe de connexions du serveur. L'adresse est celle du rôle applicatif (DATABASE_URL).
export function createPool(databaseUrl: string): Pool {
  return new Pool({ connectionString: databaseUrl });
}
