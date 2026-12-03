import { Logger } from '@nestjs/common';
import { PrismaService } from '../src/database/prisma.service.js';
import { carregarEnv } from '../src/carregar-env.js';
import { semear } from './seed/semear.js';

carregarEnv();

const prisma = new PrismaService();
try {
  const resumo = await semear(prisma);
  new Logger('Seed').log(
    `Catálogo pronto: ${resumo.recursos} recursos, ${resumo.temas} temas, ${resumo.formatos} formatos, ` +
      `${resumo.licencas} licenças e ${resumo.ods} ODS.`,
  );
} finally {
  await prisma.$disconnect();
}
