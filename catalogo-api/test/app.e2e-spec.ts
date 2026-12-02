import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module.js';
import { configurarApp } from '../src/configurar-app.js';

describe('Base da API (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const modulo = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = configurarApp(modulo.createNestApplication());
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /api/v1/saude responde 200', async () => {
    const resposta = await request(app.getHttpServer()).get('/api/v1/saude').expect(200);

    expect(resposta.body).toEqual({ status: 'ok' });
  });

  it('rota inexistente responde 404 em Problem Details', async () => {
    const resposta = await request(app.getHttpServer()).get('/api/v1/nao-existe').expect(404);

    expect(resposta.headers['content-type']).toContain('application/problem+json');
    expect(resposta.body).toMatchObject({
      type: 'about:blank',
      status: 404,
      detail: 'A rota GET /api/v1/nao-existe não existe.',
      instance: '/api/v1/nao-existe',
    });
  });

  it('publica a documentação OpenAPI em /docs/json', async () => {
    const resposta = await request(app.getHttpServer()).get('/docs/json').expect(200);

    expect(resposta.body.info.title).toBe('Catálogo de Recursos: API');
    expect(Object.keys(resposta.body.paths)).toContain('/api/v1/saude');
  });
});
