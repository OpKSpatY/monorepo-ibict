import { carregarEnv } from '../src/carregar-env.js';
import { urlDoBanco } from '../src/database/url-do-banco.js';

const BANCO_DOS_TESTES = 'catalogo_desenvolvimento';

carregarEnv();

const banco = new URL(urlDoBanco()).pathname.slice(1);
if (banco !== BANCO_DOS_TESTES) {
  throw new Error(`Os testes e2e só rodam no banco ${BANCO_DOS_TESTES}; a DATABASE_URL aponta para "${banco}".`);
}
