import type { INestApplication } from '@nestjs/common';
import { HttpAdapterHost } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { FiltroProblemas } from './comum/problemas/filtro-problemas.js';
import { criarPipeValidacao } from './comum/validacao/pipe-validacao.js';

export const PREFIXO_API = 'api/v1';
export const CAMINHO_DOCS = 'docs';

/**
 * Configuração comum da aplicação, usada pelo main.ts e pelos testes e2e,
 * para que os testes rodem com o mesmo prefixo, validação, filtro de erros e Swagger.
 */
export function configurarApp(app: INestApplication): INestApplication {
  app.setGlobalPrefix(PREFIXO_API);
  app.useGlobalPipes(criarPipeValidacao());
  app.useGlobalFilters(new FiltroProblemas(app.get(HttpAdapterHost)));

  const config = new DocumentBuilder()
    .setTitle('Catálogo de Recursos: API')
    .setDescription(
      'API REST do catálogo de recursos educacionais sobre sustentabilidade. ' +
        'Erros seguem o formato Problem Details (RFC 9457), com o tipo de mídia application/problem+json.',
    )
    .setVersion('0.1.0')
    .build();
  // A documentação faz parte da entrega e a API é só de leitura, por isso fica disponível em todos os ambientes.
  SwaggerModule.setup(CAMINHO_DOCS, app, () => SwaggerModule.createDocument(app, config), {
    jsonDocumentUrl: `${CAMINHO_DOCS}/json`,
  });
  return app;
}
