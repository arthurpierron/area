import Fastify, { type FastifyInstance } from 'fastify';
import { registerApi } from './api/index.js';
import type { LogLevel } from './core/config.js';
import { loggerOptions, type LogStream } from './core/logger.js';

export interface AppOptions {
  logLevel?: LogLevel;
  logStream?: LogStream;
}

// Construit le serveur sans l'ouvrir sur le réseau.
export async function buildApp(options: AppOptions = {}): Promise<FastifyInstance> {
  const app = Fastify({
    logger: loggerOptions(options.logLevel ?? 'info', options.logStream),
  });

  await registerApi(app);
  return app;
}
