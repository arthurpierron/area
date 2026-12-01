import type { FastifyInstance } from 'fastify';
import { Ajv, type Options } from 'ajv';
import addFormatsModule from 'ajv-formats';

const addFormats = addFormatsModule as unknown as { default: (ajv: Ajv) => Ajv };

const BASE_OPTIONS: Options = {
  strict: false,
  allErrors: true,
  useDefaults: true,
  removeAdditional: false,
};

function createAjv(options: Options): Ajv {
  const ajv = new Ajv({ ...BASE_OPTIONS, ...options });
  addFormats.default(ajv);
  return ajv;
}

// Corps JSON validé sans conversion de type ; chaîne de requête, paramètres et en-têtes convertis depuis le texte.
export function registerValidators(app: FastifyInstance): void {
  const strictAjv = createAjv({ coerceTypes: false });
  const coercingAjv = createAjv({ coerceTypes: 'array' });

  app.setValidatorCompiler(({ schema, httpPart }) =>
    (httpPart === 'body' ? strictAjv : coercingAjv).compile(schema),
  );
}
