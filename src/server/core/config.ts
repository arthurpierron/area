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

  if (problems.length > 0) throw new ConfigError(problems);
  return { port, host, logLevel, ...(databaseUrl ? { databaseUrl } : {}), webPublicUrl: webPublicUrl! };
}
