import type { OAuthProvider } from './oauth.js';

// Services dont l'accès délégué passe par OAuth2. L'identifiant est celui du registre et de la table subscriptions.
export const OAUTH_SERVICE_IDS = ['github', 'gmail', 'notion'] as const;

export type OAuthServiceId = (typeof OAUTH_SERVICE_IDS)[number];

export const OAUTH_PROVIDERS: Record<OAuthServiceId, OAuthProvider> = {
  // Application OAuth GitHub : tokens sans expiration ni token de rafraîchissement.
  // Le scope repo permet de lire les issues et d'en créer ou commenter, y compris dans un dépôt privé.
  github: {
    authorizeUrl: 'https://github.com/login/oauth/authorize',
    tokenUrl: 'https://github.com/login/oauth/access_token',
    scopes: ['repo'],
    clientAuthentication: 'body',
    tokenRequestFormat: 'form',
    pkce: true,
  },
  // Google : token d'accès d'une heure ; access_type=offline et prompt=consent font délivrer un token de rafraîchissement.
  gmail: {
    authorizeUrl: 'https://accounts.google.com/o/oauth2/v2/auth',
    tokenUrl: 'https://oauth2.googleapis.com/token',
    scopes: ['https://www.googleapis.com/auth/gmail.readonly', 'https://www.googleapis.com/auth/gmail.send'],
    authorizeParams: { access_type: 'offline', prompt: 'consent' },
    clientAuthentication: 'body',
    tokenRequestFormat: 'form',
    pkce: true,
  },
  // Intégration publique Notion : pas de scope, les pages accessibles sont choisies par l'utilisateur chez Notion.
  notion: {
    authorizeUrl: 'https://api.notion.com/v1/oauth/authorize',
    tokenUrl: 'https://api.notion.com/v1/oauth/token',
    scopes: [],
    authorizeParams: { owner: 'user' },
    clientAuthentication: 'basic',
    tokenRequestFormat: 'json',
    pkce: false,
  },
};

export function isOAuthService(service: string): service is OAuthServiceId {
  return (OAUTH_SERVICE_IDS as readonly string[]).includes(service);
}
