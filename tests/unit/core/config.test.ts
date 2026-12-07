import { describe, expect, it } from 'vitest';
import { ConfigError, loadConfig } from '../../../src/server/core/config.js';

describe('loadConfig', () => {
  it('applique les valeurs par défaut', () => {
    expect(loadConfig({})).toEqual({
      port: 8080,
      host: '0.0.0.0',
      logLevel: 'info',
      webPublicUrl: 'http://localhost:8081',
      serverPublicUrl: 'http://localhost:8080',
      oauthClients: {},
    });
  });

  it('lit les variables fournies', () => {
    expect(
      loadConfig({ PORT: '3000', HOST: '127.0.0.1', LOG_LEVEL: 'debug', WEB_PUBLIC_URL: 'https://area.example/' }),
    ).toEqual({
      port: 3000,
      host: '127.0.0.1',
      logLevel: 'debug',
      webPublicUrl: 'https://area.example',
      serverPublicUrl: 'http://localhost:8080',
      oauthClients: {},
    });
  });

  it('liste toutes les valeurs invalides en une fois', () => {
    try {
      loadConfig({ PORT: 'abc', HOST: ' ', LOG_LEVEL: 'bavard' });
      expect.unreachable();
    } catch (err) {
      expect(err).toBeInstanceOf(ConfigError);
      expect((err as ConfigError).problems).toHaveLength(3);
    }
  });

  it('refuse une adresse du client web qui n\'est pas en http(s)', () => {
    expect(() => loadConfig({ WEB_PUBLIC_URL: 'ftp://area.example' })).toThrow(ConfigError);
    expect(() => loadConfig({ WEB_PUBLIC_URL: 'pas une adresse' })).toThrow(ConfigError);
  });

  it('lit les applications OAuth2 configurées et ignore celles sans identifiants', () => {
    const config = loadConfig({ GITHUB_CLIENT_ID: 'id', GITHUB_CLIENT_SECRET: 'secret', NOTION_CLIENT_ID: '' });
    expect(config.oauthClients).toEqual({ github: { clientId: 'id', clientSecret: 'secret' } });
  });

  it('refuse un identifiant OAuth2 sans son secret, sans afficher la valeur', () => {
    try {
      loadConfig({ GMAIL_CLIENT_ID: 'identifiant-visible' });
      expect.unreachable();
    } catch (err) {
      expect((err as ConfigError).problems).toEqual(['GMAIL_CLIENT_ID and GMAIL_CLIENT_SECRET must be set together']);
    }
  });

  it('refuse un port hors limites', () => {
    expect(() => loadConfig({ PORT: '70000' })).toThrow(ConfigError);
  });
});
