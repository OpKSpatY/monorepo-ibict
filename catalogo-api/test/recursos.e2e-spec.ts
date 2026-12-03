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

    expect(operacao.parameters.map((p: { name: string }) => p.name).sort()).toEqual(['formato', 'limit', 'page', 'tema']);
    expect(Object.keys(operacao.responses)).toEqual(expect.arrayContaining(['200', '400', '500']));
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
