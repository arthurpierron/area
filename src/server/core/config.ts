import { OAUTH_SERVICE_IDS, type OAuthServiceId } from '../connectors/oauth-providers.js';
import type { OAuthClient } from '../connectors/oauth.js';

const LOG_LEVELS = ['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent'] as const;

export type LogLevel = (typeof LOG_LEVELS)[number];

export interface Config {
  port: number;
  host: string;
  logLevel: LogLevel;
  // Connexion du rôle applicatif à PostgreSQL ; absente, le serveur démarre sans base
  databaseUrl?: string;
  // Adresse du client web, sans barre finale
  webPublicUrl: string;
  // Adresse publique du serveur, sans barre finale : base des adresses de retour OAuth2
  serverPublicUrl: string;
  // Applications OAuth2 enregistrées ; un service sans identifiants n'est pas proposé
  oauthClients: Partial<Record<OAuthServiceId, OAuthClient>>;
}

// Valide une adresse http(s) et retire la barre finale ; renvoie undefined si elle est invalide.
function httpUrl(value: string): string | undefined {
  try {
    const url = new URL(value);
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return undefined;
    return url.toString().replace(/\/+$/, '');
  } catch {
    return undefined;
  }
}

export class ConfigError extends Error {
  constructor(readonly problems: string[]) {
    super(`Invalid configuration:\n- ${problems.join('\n- ')}`);
    this.name = 'ConfigError';
  }
}

// Lit et valide les variables d'environnement ; lève ConfigError en listant toutes les valeurs invalides.
export function loadConfig(env: NodeJS.ProcessEnv = process.env): Config {
  const problems: string[] = [];

  const port = Number(env.PORT ?? '8080');
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    problems.push(`PORT must be an integer between 1 and 65535 (got "${env.PORT}")`);
  }

  const host = env.HOST ?? '0.0.0.0';
  if (host.trim() === '') problems.push('HOST must not be empty');

  const logLevel = (env.LOG_LEVEL ?? 'info') as LogLevel;
  if (!LOG_LEVELS.includes(logLevel)) {
    problems.push(`LOG_LEVEL must be one of ${LOG_LEVELS.join(', ')} (got "${env.LOG_LEVEL}")`);
  }

  // La valeur n'est jamais reprise dans le message : elle contient un mot de passe
  const databaseUrl = env.DATABASE_URL;
  if (databaseUrl !== undefined && !/^postgres(ql)?:\/\//.test(databaseUrl)) {
    problems.push('DATABASE_URL must start with postgres:// or postgresql://');
  }

  const webPublicUrl = httpUrl(env.WEB_PUBLIC_URL || 'http://localhost:8081');
  if (!webPublicUrl) problems.push(`WEB_PUBLIC_URL must be an http(s) URL (got "${env.WEB_PUBLIC_URL}")`);

  const serverPublicUrl = httpUrl(env.SERVER_PUBLIC_URL || 'http://localhost:8080');
  if (!serverPublicUrl) problems.push(`SERVER_PUBLIC_URL must be an http(s) URL (got "${env.SERVER_PUBLIC_URL}")`);

  // Les secrets ne sont jamais repris dans les messages
  const oauthClients: Partial<Record<OAuthServiceId, OAuthClient>> = {};
  for (const service of OAUTH_SERVICE_IDS) {
    const prefix = service.toUpperCase();
    const clientId = env[`${prefix}_CLIENT_ID`];
    const clientSecret = env[`${prefix}_CLIENT_SECRET`];
    if (clientId && clientSecret) oauthClients[service] = { clientId, clientSecret };
    else if (clientId || clientSecret) {
      problems.push(`${prefix}_CLIENT_ID and ${prefix}_CLIENT_SECRET must be set together`);
    }
  }

  if (problems.length > 0) throw new ConfigError(problems);
  return {
    port,
    host,
    logLevel,
    ...(databaseUrl ? { databaseUrl } : {}),
    webPublicUrl: webPublicUrl!,
    serverPublicUrl: serverPublicUrl!,
    oauthClients,
  };
}
