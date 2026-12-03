import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { FORMATOS, TEMAS } from '../prisma/seed/dados.js';
import { AppModule } from '../src/app.module.js';
import { configurarApp } from '../src/configurar-app.js';

const emOrdem = (itens: { slug: string; nome: string }[]) =>
  [...itens].sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR')).map(({ slug, nome }) => ({ slug, nome }));

describe('Temas e formatos (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const modulo = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = configurarApp(modulo.createNestApplication());
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /api/v1/temas lista todos os temas do seed em ordem alfabética', async () => {
    const resposta = await request(app.getHttpServer()).get('/api/v1/temas').expect(200);

    expect(resposta.body).toEqual({ data: emOrdem(TEMAS) });
  });

  it('GET /api/v1/formatos lista todos os formatos do seed em ordem alfabética', async () => {
    const resposta = await request(app.getHttpServer()).get('/api/v1/formatos').expect(200);

    expect(resposta.body).toEqual({ data: emOrdem(FORMATOS) });
  });

  it('todo tema e formato listado filtra a listagem de recursos sem erro', async () => {
    const servidor = app.getHttpServer();
    const [temas, formatos] = await Promise.all([
      request(servidor).get('/api/v1/temas'),
      request(servidor).get('/api/v1/formatos'),
    ]);

    expect(temas.body.data.length).toBeGreaterThan(0);
    expect(formatos.body.data.length).toBeGreaterThan(0);
    for (const { slug } of temas.body.data as { slug: string }[]) {
      const resposta = await request(servidor).get('/api/v1/recursos').query({ tema: slug }).expect(200);
      expect(resposta.body.meta.total).toBeGreaterThan(0);
    }
    for (const { slug } of formatos.body.data as { slug: string }[]) {
      const resposta = await request(servidor).get('/api/v1/recursos').query({ formato: slug }).expect(200);
      expect(resposta.body.meta.total).toBeGreaterThan(0);
    }
  });

  it('documenta as duas rotas no Swagger com 200 e 500', async () => {
    const documento = (await request(app.getHttpServer()).get('/docs/json').expect(200)).body;

    for (const rota of ['/api/v1/temas', '/api/v1/formatos']) {
      expect(Object.keys(documento.paths[rota].get.responses).sort()).toEqual(['200', '500']);
    }
  });
});
