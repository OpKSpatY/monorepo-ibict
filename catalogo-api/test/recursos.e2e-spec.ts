import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { RECURSOS } from '../prisma/seed/dados.js';
import { AppModule } from '../src/app.module.js';
import { configurarApp } from '../src/configurar-app.js';
import { LIMITE_PADRAO } from '../src/resources/dto/consulta-recursos.dto.js';

interface ItemListado {
  slug: string;
  titulo: string;
  formato: { slug: string };
  temas: { slug: string }[];
}

const slugsCom = (filtro: (r: (typeof RECURSOS)[number]) => boolean) =>
  RECURSOS.filter(filtro)
    .map((r) => r.slug)
    .sort();

describe('GET /api/v1/recursos (e2e)', () => {
  let app: INestApplication;
  const listar = (query: Record<string, string | string[]> = {}) =>
    request(app.getHttpServer()).get('/api/v1/recursos').query(query);

  beforeAll(async () => {
    const modulo = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = configurarApp(modulo.createNestApplication());
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('lista a primeira página com o limite padrão, ordenada por título', async () => {
    const resposta = await listar().expect(200);

    expect(resposta.body.meta).toEqual({
      page: 1,
      limit: LIMITE_PADRAO,
      total: RECURSOS.length,
      totalPages: Math.ceil(RECURSOS.length / LIMITE_PADRAO),
    });
    const titulos = (resposta.body.data as ItemListado[]).map((r) => r.titulo);
    expect(titulos).toHaveLength(LIMITE_PADRAO);
    expect(titulos).toEqual([...titulos].sort((a, b) => a.localeCompare(b, 'pt-BR')));
  });

  it('devolve cada recurso com formato, temas e licença', async () => {
    const resposta = await listar({ limit: '50' }).expect(200);
    const efeitoEstufa = (resposta.body.data as ItemListado[]).find((r) => r.slug === 'simulacao-efeito-estufa');

    expect(efeitoEstufa).toEqual({
      id: expect.any(Number),
      slug: 'simulacao-efeito-estufa',
      titulo: 'Efeito Estufa',
      descricao: expect.any(String),
      formato: { slug: 'simulacao', nome: 'Simulação interativa' },
      temas: [
        { slug: 'clima', nome: 'Clima' },
        { slug: 'energia', nome: 'Energia' },
      ],
      idadeMinima: 11,
      idadeMaxima: 17,
      link: 'https://phet.colorado.edu/pt_BR/simulations/greenhouse-effect',
      idioma: 'pt-BR',
      licenca: expect.objectContaining({ codigo: 'CC-BY-NC-4.0' }),
    });
  });

  it('percorre todas as páginas sem repetir nem perder recursos', async () => {
    const slugs: string[] = [];
    for (let page = 1; page <= Math.ceil(RECURSOS.length / 7); page++) {
      const resposta = await listar({ page: String(page), limit: '7' }).expect(200);
      slugs.push(...(resposta.body.data as ItemListado[]).map((r) => r.slug));
    }

    expect(slugs.sort()).toEqual(slugsCom(() => true));
  });

  it('responde lista vazia para uma página além da última', async () => {
    const resposta = await listar({ page: '99' }).expect(200);

    expect(resposta.body.data).toEqual([]);
    expect(resposta.body.meta).toMatchObject({ page: 99, total: RECURSOS.length });
  });

  it('filtra por tema', async () => {
    const resposta = await listar({ tema: 'agua', limit: '50' }).expect(200);
    const itens = resposta.body.data as ItemListado[];

    expect(itens.map((r) => r.slug).sort()).toEqual(slugsCom((r) => r.temas.includes('agua')));
    expect(resposta.body.meta.total).toBe(itens.length);
  });

  it('filtra por formato', async () => {
    const resposta = await listar({ formato: 'dados', limit: '50' }).expect(200);

    expect((resposta.body.data as ItemListado[]).map((r) => r.slug).sort()).toEqual(
      slugsCom((r) => r.formato === 'dados'),
    );
  });

  it('combina tema e formato', async () => {
    const resposta = await listar({ tema: 'clima', formato: 'simulacao', limit: '50' }).expect(200);

    expect((resposta.body.data as ItemListado[]).map((r) => r.slug).sort()).toEqual(
      slugsCom((r) => r.temas.includes('clima') && r.formato === 'simulacao'),
    );
  });

  it('responde 400 em Problem Details para parâmetros inválidos', async () => {
    const resposta = await listar({ page: '0', limit: '51', ordem: 'titulo' }).expect(400);

    expect(resposta.headers['content-type']).toContain('application/problem+json');
    expect(resposta.body).toMatchObject({ status: 400, detail: 'Um ou mais parâmetros são inválidos.' });
    expect((resposta.body.erros as { campo: string }[]).map((e) => e.campo).sort()).toEqual(['limit', 'ordem', 'page']);
  });

  it('responde 400 para tema repetido na query string', async () => {
    const resposta = await listar({ tema: ['agua', 'clima'] }).expect(400);

    expect(resposta.body.erros).toEqual([{ campo: 'tema', mensagens: ['tema deve ser informado uma única vez.'] }]);
  });

  it('responde 400 para tema e formato que não existem', async () => {
    const resposta = await listar({ tema: 'oceano', formato: 'podcast' }).expect(400);

    expect(resposta.body.erros).toEqual([
      { campo: 'tema', mensagens: ['O tema "oceano" não existe.'] },
      { campo: 'formato', mensagens: ['O formato "podcast" não existe.'] },
    ]);
  });

  it('documenta a rota no Swagger', async () => {
    const resposta = await request(app.getHttpServer()).get('/docs/json').expect(200);
    const operacao = resposta.body.paths['/api/v1/recursos'].get;

    expect(operacao.parameters.map((p: { name: string }) => p.name).sort()).toEqual(['formato', 'limit', 'page', 'q', 'tema']);
    expect(Object.keys(operacao.responses)).toEqual(expect.arrayContaining(['200', '400', '500']));
    const parametros = operacao.parameters as { name: string; schema: Record<string, unknown> }[];
    for (const nome of ['q', 'tema', 'formato']) {
      expect(parametros.find((p) => p.name === nome)?.schema.example, nome).toBeUndefined();
    }
    for (const nome of ['page', 'limit']) {
      expect(parametros.find((p) => p.name === nome)?.schema.type, nome).toBe('integer');
    }
    expect(operacao.parameters.find((p: { name: string }) => p.name === 'tema').schema).toMatchObject({
      maxLength: 60,
      pattern: expect.any(String),
    });
  });
});

describe('GET /api/v1/recursos/:slug (e2e)', () => {
  let app: INestApplication;
  const detalhar = (slug: string) => request(app.getHttpServer()).get(`/api/v1/recursos/${slug}`);

  beforeAll(async () => {
    const modulo = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = configurarApp(modulo.createNestApplication());
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('devolve o recurso no mesmo formato do item da listagem', async () => {
    const lista = await request(app.getHttpServer()).get('/api/v1/recursos').query({ limit: '50' }).expect(200);
    const itemDaLista = (lista.body.data as ItemListado[]).find((r) => r.slug === 'simulacao-efeito-estufa');

    const resposta = await detalhar('simulacao-efeito-estufa').expect(200);

    expect(resposta.body).toEqual(itemDaLista);
  });

  it('responde 404 em Problem Details para slug que não existe', async () => {
    const resposta = await detalhar('recurso-que-nao-existe').expect(404);

    expect(resposta.headers['content-type']).toContain('application/problem+json');
    expect(resposta.body).toEqual({
      type: 'about:blank',
      title: 'Não encontrado',
      status: 404,
      detail: 'O recurso "recurso-que-nao-existe" não existe.',
      instance: '/api/v1/recursos/recurso-que-nao-existe',
    });
  });

  it.each(['Efeito_Estufa', 'água', 'x'.repeat(161)])('responde 400 para slug fora do formato: %s', async (slug) => {
    const resposta = await detalhar(encodeURIComponent(slug)).expect(400);

    expect((resposta.body.erros as { campo: string }[]).map((e) => e.campo)).toEqual(['slug']);
  });

  it('documenta a rota no Swagger com 200, 400, 404 e 500', async () => {
    const resposta = await request(app.getHttpServer()).get('/docs/json').expect(200);
    const operacao = resposta.body.paths['/api/v1/recursos/{slug}'].get;

    expect(Object.keys(operacao.responses).sort()).toEqual(['200', '400', '404', '500']);
    expect(operacao.responses['404'].content['application/problem+json'].example.status).toBe(404);
  });
});

describe('GET /api/v1/recursos?q= (e2e)', () => {
  let app: INestApplication;
  const buscar = (query: Record<string, string | string[]>) =>
    request(app.getHttpServer()).get('/api/v1/recursos').query(query);
  const slugs = (resposta: request.Response) => (resposta.body.data as ItemListado[]).map((r) => r.slug);

  beforeAll(async () => {
    const modulo = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = configurarApp(modulo.createNestApplication());
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('"agua" encontra "Água", com o termo no título antes do termo só na descrição', async () => {
    const resposta = await buscar({ q: 'agua' }).expect(200);

    const semAcento = (texto: string) => texto.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
    const titulos = new Map(RECURSOS.map((recurso) => [recurso.slug, semAcento(recurso.titulo)]));
    const temNoTitulo = slugs(resposta).map((slug) => titulos.get(slug)?.includes('agua') ?? false);

    expect(temNoTitulo[0]).toBe(true);
    expect(temNoTitulo).toEqual([...temNoTitulo].sort((a, b) => Number(b) - Number(a)));
    expect(slugs(resposta)).toEqual(expect.arrayContaining(['artigo-pegada-hidrica']));
    expect(resposta.body.meta.total).toBe(slugs(resposta).length);
  });

  it('dá o mesmo resultado com e sem acento', async () => {
    const semAcento = await buscar({ q: 'agua' }).expect(200);
    const comAcento = await buscar({ q: 'ÁGUA' }).expect(200);

    expect(slugs(comAcento)).toEqual(slugs(semAcento));
  });

  it('junta as variações da palavra (reciclagem e reciclar)', async () => {
    const resposta = await buscar({ q: 'reciclagem' }).expect(200);

    expect(slugs(resposta)).toEqual(
      expect.arrayContaining(['artigo-reciclagem', 'video-viagem-de-kemi-lixo-urbano']),
    );
  });

  it('combina a busca com os filtros e a paginação', async () => {
    const todos = await buscar({ q: 'sustentavel', limit: '50' }).expect(200);
    const livros = await buscar({ q: 'sustentavel', formato: 'livro', limit: '50' }).expect(200);
    const primeira = await buscar({ q: 'sustentavel', limit: '2' }).expect(200);
    const segunda = await buscar({ q: 'sustentavel', limit: '2', page: '2' }).expect(200);

    expect(slugs(livros).length).toBeGreaterThan(0);
    expect(slugs(livros).every((s) => s.startsWith('livro-'))).toBe(true);
    expect(slugs(todos)).toEqual(expect.arrayContaining(slugs(livros)));
    expect([...slugs(primeira), ...slugs(segunda)]).toEqual(slugs(todos).slice(0, 4));
    expect(primeira.body.meta).toMatchObject({ total: todos.body.meta.total, limit: 2 });
  });

  it('combina a busca com o filtro de tema', async () => {
    const resposta = await buscar({ q: 'agua', tema: 'biodiversidade', limit: '50' }).expect(200);

    expect(resposta.body.data.length).toBeGreaterThan(0);
    for (const item of resposta.body.data as ItemListado[]) {
      expect(item.temas.map((t) => t.slug)).toContain('biodiversidade');
    }
  });

  it('responde lista vazia para termo sem resultado ou só com palavras vazias', async () => {
    for (const q of ['astronauta', 'de a o']) {
      const resposta = await buscar({ q }).expect(200);
      expect(resposta.body).toEqual({ data: [], meta: { page: 1, limit: 12, total: 0, totalPages: 0 } });
    }
  });

  it('trata o termo como texto, nunca como SQL', async () => {
    const resposta = await buscar({ q: "agua'; DROP TABLE recurso; --" }).expect(200);
    const todos = await buscar({}).expect(200);

    expect(resposta.body.data).toEqual([]);
    expect(todos.body.meta.total).toBe(RECURSOS.length);
  });

  it('q vazio ou só com espaços lista tudo, em ordem de título', async () => {
    const resposta = await buscar({ q: '   ', limit: '50' }).expect(200);
    const semBusca = await buscar({ limit: '50' }).expect(200);

    expect(slugs(resposta)).toEqual(slugs(semBusca));
  });

  it.each([
    ['tema', 'agua'],
    ['tema', 'clima'],
    ['formato', 'livro'],
    ['formato', 'dados'],
  ])('aplica o filtro %s=%s do mesmo jeito com e sem busca', async (filtro, valor) => {
    const termoAmplo = 'sustentavel or agua or clima or energia or reciclagem or alimentos or cidade';
    const todosPorBusca = await buscar({ q: termoAmplo, limit: '50' }).expect(200);
    const alcance = new Set(slugs(todosPorBusca));
    const semBusca = await buscar({ [filtro]: valor, limit: '50' }).expect(200);
    const comBusca = await buscar({ q: termoAmplo, [filtro]: valor, limit: '50' }).expect(200);

    expect(slugs(comBusca).length).toBeGreaterThan(0);
    expect(slugs(comBusca).sort()).toEqual(slugs(semBusca).filter((s) => alcance.has(s)).sort());
  });

  it('responde 400 para termo longo demais ou repetido', async () => {
    const longo = await buscar({ q: 'a'.repeat(101) }).expect(400);
    const repetido = await buscar({ q: ['agua', 'clima'] }).expect(400);
    const byteNulo = await buscar({ q: 'agua ' }).expect(400);

    expect(longo.body.erros).toEqual([{ campo: 'q', mensagens: ['q deve ter no máximo 100 caracteres.'] }]);
    expect(repetido.body.erros).toEqual([{ campo: 'q', mensagens: ['q deve ser informado uma única vez.'] }]);
    expect(byteNulo.body.erros).toEqual([{ campo: 'q', mensagens: ['q não pode ter caracteres de controle.'] }]);
  });
});
