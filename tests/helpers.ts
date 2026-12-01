import type { FastifyInstance } from 'fastify';
import { buildApp } from '../src/server/app.js';

export interface TestApp {
  app: FastifyInstance;
  logs: string[];
}

// Construit le serveur en mémoire et capture chaque ligne de log émise.
export async function buildTestApp(): Promise<TestApp> {
  const logs: string[] = [];
  const app = await buildApp({ logLevel: 'info', logStream: { write: (line) => logs.push(line) } });
  await app.ready();
  return { app, logs };
}
