import Fastify, { type FastifyInstance } from 'fastify';
import { registerApi } from './api/index.js';
import type { LogLevel } from './core/config.js';
import type { Deps } from './core/deps.js';
import { loggerOptions, type LogStream } from './core/logger.js';
import { consoleMailer } from './core/mailer.js';
import { createDefaultRegistry } from './nodes/index.js';

export interface AppOptions {
  logLevel?: LogLevel;
  logStream?: LogStream;
  deps?: Partial<Deps>;
}

// Construit le serveur sans l'ouvrir sur le réseau.
export async function buildApp(options: AppOptions = {}): Promise<FastifyInstance> {
  const app = Fastify({
    logger: loggerOptions(options.logLevel ?? 'info', options.logStream),
  });

  const deps: Deps = {
    mailer: consoleMailer(),
    webPublicUrl: 'http://localhost:8081',
    serverPublicUrl: 'http://localhost:8080',
    oauthClients: {},
    fetch: globalThis.fetch,
    ...options.deps,
    // Construit ici, sauf si un registre est fourni : un enregistrement invalide empêche le démarrage
    nodes: options.deps?.nodes ?? createDefaultRegistry(),
  };
  app.log.info(
    { services: deps.nodes.services().length, nodes: deps.nodes.nodes().length },
    'node registry loaded',
  );
  await registerApi(app, deps);
  return app;
}
