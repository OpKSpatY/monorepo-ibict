import { PrismaService } from '../src/database/prisma.service.js';
import { RECURSOS } from '../prisma/seed/dados.js';
import { semear } from '../prisma/seed/semear.js';

describe('Seed do catálogo (e2e)', () => {
  const prisma = new PrismaService();

  beforeAll(async () => {
    await prisma.onModuleInit();
  });

  afterAll(async () => {
    await prisma.onModuleDestroy();
  });

  async function retrato() {
    const recursos = await prisma.recurso.findMany({
      where: { slug: { in: RECURSOS.map((r) => r.slug) } },
      select: { id: true, slug: true, temas: { select: { tema: { select: { slug: true } } } } },
      orderBy: { slug: 'asc' },
    });
    const ligacoes = await prisma.recursoTema.count();
    return { recursos, ligacoes };
  }

  it('rodar duas vezes não duplica nem troca registros', async () => {
    const primeiro = await semear(prisma);
    const antes = await retrato();

    const segundo = await semear(prisma);
    const depois = await retrato();

    expect(segundo).toEqual(primeiro);
    expect(depois).toEqual(antes);
    expect(depois.recursos).toHaveLength(RECURSOS.length);
  });

  it('grava os temas de cada recurso como estão nos dados', async () => {
    await semear(prisma);
    const { recursos } = await retrato();

    for (const dados of RECURSOS) {
      const gravado = recursos.find((r) => r.slug === dados.slug);
      expect(gravado?.temas.map((t) => t.tema.slug).sort(), dados.slug).toEqual([...dados.temas].sort());
    }
  });
});
