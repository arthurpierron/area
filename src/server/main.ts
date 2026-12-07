import { buildApp } from './app.js';
import { ConfigError, loadConfig } from './core/config.js';
import { consoleMailer } from './core/mailer.js';
import { createPool } from './db/pool.js';

let config;
try {
  config = loadConfig();
} catch (err) {
  if (err instanceof ConfigError) {
    process.stderr.write(`${err.message}\n`);
    process.exit(1);
  }
  throw err;
}

const db = config.databaseUrl ? createPool(config.databaseUrl) : undefined;
const app = await buildApp({
  logLevel: config.logLevel,
  deps: {
    db,
    mailer: consoleMailer(),
    webPublicUrl: config.webPublicUrl,
    serverPublicUrl: config.serverPublicUrl,
    oauthClients: config.oauthClients,
    fetch: globalThis.fetch,
  },
});

// La base est jointe avant d'ouvrir le port : un serveur qui écoute a une base utilisable.
if (db) {
  try {
    await db.query('SELECT 1');
    app.log.info('database reachable');
  } catch (err) {
    // Le message seul : l'objet d'erreur du pilote peut contenir la chaîne de connexion
    app.log.fatal(`database unreachable: ${err instanceof Error ? err.message : String(err)}`);
    process.exit(1);
  }
} else {
  app.log.warn('DATABASE_URL is not set: starting without a database');
}

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.on(signal, async () => {
    await app.close();
    await db?.end();
    process.exit(0);
  });
}

try {
  await app.listen({ port: config.port, host: config.host });
} catch (err) {
  app.log.error(err);
  process.exit(1);
}
