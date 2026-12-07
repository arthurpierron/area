import type { FetchFn } from '../../src/server/connectors/oauth.js';

export interface RecordedRequest {
  url: string;
  headers: Record<string, string>;
  body: string;
}

// Point d'échange OAuth2 simulé : enregistre chaque requête et renvoie les réponses prévues, dans l'ordre.
export function fakeTokenEndpoint(...responses: Array<{ status?: number; body: unknown }>) {
  const requests: RecordedRequest[] = [];
  const fetch: FetchFn = async (input, init) => {
    requests.push({
      url: String(input),
      headers: (init?.headers ?? {}) as Record<string, string>,
      body: String(init?.body ?? ''),
    });
    const next = responses.shift();
    if (!next) throw new Error('unexpected request to the token endpoint');
    return new Response(typeof next.body === 'string' ? next.body : JSON.stringify(next.body), {
      status: next.status ?? 200,
      headers: { 'content-type': 'application/json' },
    });
  };
  return { fetch, requests };
}
