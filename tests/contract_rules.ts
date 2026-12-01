import { readFileSync } from 'node:fs';
import { parse } from 'yaml';
import { Ajv2020 } from 'ajv/dist/2020.js';
import addFormatsModule from 'ajv-formats';
import { SPEC_PATH } from '../src/server/api/index.js';

interface ResponseObject {
  $ref?: string;
  content?: Record<string, { schema?: unknown }>;
}

interface Operation {
  responses: Record<string, ResponseObject>;
}

interface Spec {
  paths?: Record<string, Record<string, Operation>>;
  components?: { responses?: Record<string, ResponseObject> };
}

export interface ContractCheck {
  valid: boolean;
  errors: string[];
}

const SPEC_ID = 'openapi';

const spec = parse(readFileSync(SPEC_PATH, 'utf8')) as Spec;
const ajv = new Ajv2020({ strict: false, allErrors: true });
const addFormats = addFormatsModule as unknown as { default: (a: Ajv2020) => Ajv2020 };
addFormats.default(ajv);
ajv.addSchema(spec, SPEC_ID);

function pointer(...segments: string[]): string {
  return segments.map((s) => s.replace(/~/g, '~0').replace(/\//g, '~1')).join('/');
}

// Vérifie qu'une réponse respecte le schéma déclaré par le contrat pour ce chemin, cette méthode et ce statut.
export function validateResponse(openapiPath: string, method: string, status: number, body: unknown): ContractCheck {
  const verb = method.toLowerCase();
  const operation = spec.paths?.[openapiPath]?.[verb];
  if (!operation) return { valid: false, errors: [`operation ${method} ${openapiPath} absent from contract`] };

  const statusKey = String(status) in operation.responses ? String(status) : 'default';
  const response = operation.responses[statusKey];
  if (!response) return { valid: false, errors: [`status ${status} absent from contract`] };

  const refName = response.$ref?.split('/').pop();
  const resolved = refName ? spec.components?.responses?.[refName] : response;
  if (!resolved?.content?.['application/json']) {
    return body === undefined || body === ''
      ? { valid: true, errors: [] }
      : { valid: false, errors: ['unexpected body'] };
  }

  const schemaRef = refName
    ? `${SPEC_ID}#/${pointer('components', 'responses', refName, 'content', 'application/json', 'schema')}`
    : `${SPEC_ID}#/${pointer('paths', openapiPath, verb, 'responses', statusKey, 'content', 'application/json', 'schema')}`;

  const validate = ajv.compile({ $ref: schemaRef });
  const valid = validate(body);
  return {
    valid,
    errors: (validate.errors ?? []).map((e) => `${e.instancePath || '/'} ${e.message ?? ''}`.trim()),
  };
}
