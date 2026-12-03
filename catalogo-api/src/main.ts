import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { carregarEnv } from './carregar-env.js';
import { CAMINHO_DOCS, configurarApp } from './configurar-app.js';

carregarEnv();

async function iniciar() {
  const app = configurarApp(await NestFactory.create(AppModule));
  const porta = Number(process.env.PORT ?? 3000);
  await app.listen(porta);
  new Logger('Iniciar').log(`API em http://localhost:${porta}/api/v1 | documentação em http://localhost:${porta}/${CAMINHO_DOCS}`);
}
await iniciar();
