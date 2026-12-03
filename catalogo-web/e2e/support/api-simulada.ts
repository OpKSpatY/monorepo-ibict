import type { Page, Route } from '@playwright/test';
import type {
  FormatoResumo,
  Lista,
  Pagina,
  Recurso,
  TemaResumo,
} from '../../src/app/core/api/modelos';
import type { ErroDeCampo, Problema } from '../../src/app/core/api/problema';
import formatosJson from '../fixtures/formatos.json';
import paginaJson from '../fixtures/recursos-pagina-1.json';
import temasJson from '../fixtures/temas.json';

export const temas = temasJson as Lista<TemaResumo>;
export const formatos = formatosJson as Lista<FormatoResumo>;
export const primeiraPagina = paginaJson as Pagina<Recurso>;

export type Resposta = 'normal' | 'sem-conexao' | 'erro-interno' | 'sem-resposta';

export interface CenarioDaApi {
  readonly recursos?: Resposta;
  readonly detalhe?: Resposta;
}

const PREFIXO = '/api/v1';

export async function simularApi(pagina: Page, cenario: CenarioDaApi = {}): Promise<void> {
  await pagina.route(`**${PREFIXO}/**`, (rota) => responder(rota, cenario));
}

async function responder(rota: Route, cenario: CenarioDaApi): Promise<void> {
  const url = new URL(rota.request().url());
  const caminho = url.pathname.slice(PREFIXO.length);
  const instancia = url.pathname + url.search;

  if (caminho === '/temas') return enviar(rota, 200, temas);
  if (caminho === '/formatos') return enviar(rota, 200, formatos);

  if (caminho === '/recursos') {
    return aplicarCenario(rota, cenario.recursos, instancia, () => listar(url));
  }

  const detalhe = /^\/recursos\/([^/]+)$/.exec(caminho);
  if (detalhe) {
    return aplicarCenario(rota, cenario.detalhe, instancia, () =>
      detalhar(decodeURIComponent(detalhe[1]), instancia),
    );
  }

  return enviar(rota, 404, problema(404, `A rota GET ${url.pathname} não existe.`, instancia));
}

async function aplicarCenario(
  rota: Route,
  resposta: Resposta = 'normal',
  instancia: string,
  normal: () => { status: number; corpo: unknown },
): Promise<void> {
  if (resposta === 'sem-resposta') return;
  if (resposta === 'sem-conexao') return rota.abort('internetdisconnected');
  if (resposta === 'erro-interno') {
    return enviar(
      rota,
      500,
      problema(500, 'Ocorreu um erro inesperado. Tente de novo em instantes.', instancia),
    );
  }
  const { status, corpo } = normal();
  return enviar(rota, status, corpo);
}

function listar(url: URL): { status: number; corpo: unknown } {
  const parametros = url.searchParams;
  const tema = parametros.get('tema') ?? '';
  const formato = parametros.get('formato') ?? '';
  const q = normalizar(parametros.get('q') ?? '');
  const page = Number(parametros.get('page') ?? '1');
  const limit = Number(parametros.get('limit') ?? '12');

  const erros: ErroDeCampo[] = [];
  if (tema && !temas.data.some((item) => item.slug === tema)) {
    erros.push({ campo: 'tema', mensagens: [`O tema "${tema}" não existe.`] });
  }
  if (formato && !formatos.data.some((item) => item.slug === formato)) {
    erros.push({ campo: 'formato', mensagens: [`O formato "${formato}" não existe.`] });
  }
  if (erros.length > 0) {
    return {
      status: 400,
      corpo: {
        ...problema(400, 'Um ou mais parâmetros são inválidos.', url.pathname + url.search),
        erros,
      },
    };
  }

  if (!tema && !formato && !q) {
    const { meta } = primeiraPagina;
    const data = page === 1 ? primeiraPagina.data : [];
    return { status: 200, corpo: { data, meta: { ...meta, page, limit } } };
  }

  const encontrados = primeiraPagina.data.filter(
    (recurso) =>
      (!tema || recurso.temas.some((item) => item.slug === tema)) &&
      (!formato || recurso.formato.slug === formato) &&
      (!q || normalizar(`${recurso.titulo} ${recurso.descricao}`).includes(q)),
  );
  const corpo: Pagina<Recurso> = {
    data: page === 1 ? encontrados : [],
    meta: {
      page,
      limit,
      total: encontrados.length,
      totalPages: Math.ceil(encontrados.length / limit),
    },
  };
  return { status: 200, corpo };
}

function detalhar(slug: string, instancia: string): { status: number; corpo: unknown } {
  const recurso = primeiraPagina.data.find((item) => item.slug === slug);
  if (recurso) return { status: 200, corpo: recurso };
  return { status: 404, corpo: problema(404, `O recurso "${slug}" não existe.`, instancia) };
}

function problema(status: 400 | 404 | 500, detail: string, instance: string): Problema {
  const titulos = { 400: 'Requisição inválida', 404: 'Não encontrado', 500: 'Erro interno' };
  return { type: 'about:blank', title: titulos[status], status, detail, instance };
}

function normalizar(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim();
}

function enviar(rota: Route, status: number, corpo: unknown): Promise<void> {
  return rota.fulfill({
    status,
    contentType: status >= 400 ? 'application/problem+json' : 'application/json',
    body: JSON.stringify(corpo),
  });
}
