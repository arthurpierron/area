import { describe, expect, it } from 'vitest';
import { ConfigError, loadConfig } from '../../../src/server/core/config.js';

describe('loadConfig', () => {
  it('applique les valeurs par défaut', () => {
    expect(loadConfig({})).toEqual({ port: 8080, host: '0.0.0.0', logLevel: 'info' });
  });

  it('lit les variables fournies', () => {
    expect(loadConfig({ PORT: '3000', HOST: '127.0.0.1', LOG_LEVEL: 'debug' })).toEqual({
      port: 3000,
      host: '127.0.0.1',
      logLevel: 'debug',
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

  it('refuse un port hors limites', () => {
    expect(() => loadConfig({ PORT: '70000' })).toThrow(ConfigError);
  });
});
