import type { FastifyInstance } from 'fastify';
import { buildApp } from '../src/server/app.js';
import type { Deps } from '../src/server/core/deps.js';
import type { MailMessage } from '../src/server/core/mailer.js';

export interface TestApp {
  app: FastifyInstance;
  logs: string[];
  // Messages que le serveur aurait envoyés par e-mail
  mails: MailMessage[];
}

// Construit le serveur en mémoire, capture chaque ligne de log émise et chaque e-mail envoyé.
export async function buildTestApp(deps: Partial<Deps> = {}): Promise<TestApp> {
  const logs: string[] = [];
  const mails: MailMessage[] = [];
  const app = await buildApp({
    logLevel: 'info',
    logStream: { write: (line) => logs.push(line) },
    deps: {
      mailer: { send: async (message) => void mails.push(message) },
      webPublicUrl: 'http://web.test',
      ...deps,
    },
  });
  await app.ready();
  return { app, logs, mails };
}
