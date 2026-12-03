import { PrismaService } from '../src/database/prisma.service.js';
import type { Prisma } from '../src/generated/prisma/client.js';

class DesfazerTransacao extends Error {}

describe('Schema do banco (e2e)', () => {
  const prisma = new PrismaService();

  beforeAll(async () => {
    await prisma.onModuleInit();
  });

  afterAll(async () => {
    await prisma.onModuleDestroy();
  });

  async function dentroDeTransacaoDesfeita(teste: (tx: Prisma.TransactionClient) => Promise<void>) {
    await expect(
      prisma.$transaction(async (tx) => {
        await teste(tx);
        throw new DesfazerTransacao();
      }),
    ).rejects.toBeInstanceOf(DesfazerTransacao);
  }

  async function criarRecurso(tx: Prisma.TransactionClient, dados: Partial<Prisma.RecursoUncheckedCreateInput> = {}) {
    const formato = await tx.formato.create({ data: { slug: 'teste-formato', nome: 'Formato de teste' } });
    const licenca = await tx.licenca.create({ data: { codigo: 'TESTE-1.0', nome: 'Licença de teste' } });
    return tx.recurso.create({
      data: {
        slug: 'teste-economia-de-agua',
        titulo: 'Economia de água em casa',
        descricao: 'Como reduzir o consumo e a poluição dos rios.',
        formatoId: formato.id,
        licencaId: licenca.id,
        idadeMinima: 10,
        idadeMaxima: 14,
        link: 'https://example.org/recurso',
        ...dados,
      },
    });
  }

  async function encontra(tx: Prisma.TransactionClient, id: number, termos: string) {
    const linhas = await tx.$queryRaw<{ id: number }[]>`
      SELECT id FROM recurso
      WHERE id = ${id} AND busca @@ websearch_to_tsquery('portugues_sem_acento', ${termos})`;
    return linhas.length === 1;
  }

  it('ordena os títulos como em português: acento e maiúscula não mandam para o fim', async () => {
    await dentroDeTransacaoDesfeita(async (tx) => {
      const { formatoId, licencaId } = await criarRecurso(tx, { slug: 'teste-zebra', titulo: 'Zebra' });
      for (const [slug, titulo] of [['teste-agua', 'Água'], ['teste-abelha', 'abelha'], ['teste-bola', 'Bola']]) {
        await tx.recurso.create({
          data: { slug, titulo, descricao: titulo, formatoId, licencaId, idadeMinima: 0, link: 'https://example.org' },
        });
      }

      const ordem = await tx.recurso.findMany({
        where: { slug: { startsWith: 'teste-' } },
        orderBy: [{ titulo: 'asc' }, { id: 'asc' }],
        select: { titulo: true },
      });

      expect(ordem.map((r) => r.titulo)).toEqual(['abelha', 'Água', 'Bola', 'Zebra']);
    });
  });

  it('encontra o recurso pela busca textual, com ou sem acento', async () => {
    await dentroDeTransacaoDesfeita(async (tx) => {
      const { id } = await criarRecurso(tx);

      expect(await encontra(tx, id, 'agua poluicao')).toBe(true);
      expect(await encontra(tx, id, 'água poluição')).toBe(true);
      expect(await encontra(tx, id, 'reciclagem')).toBe(false);
    });
  });

  it('dá mais peso ao título que à descrição', async () => {
    await dentroDeTransacaoDesfeita(async (tx) => {
      const { id } = await criarRecurso(tx);

      const [pesos] = await tx.$queryRaw<{ titulo: number; descricao: number }[]>`
        SELECT ts_rank(busca, websearch_to_tsquery('portugues_sem_acento', 'economia')) AS titulo,
               ts_rank(busca, websearch_to_tsquery('portugues_sem_acento', 'consumo')) AS descricao
        FROM recurso
        WHERE id = ${id}`;
      expect(pesos.titulo).toBeGreaterThan(pesos.descricao);
    });
  });

  it('recusa faixa etária com idade máxima menor que a mínima', async () => {
    await dentroDeTransacaoDesfeita(async (tx) => {
      await expect(criarRecurso(tx, { idadeMinima: 15, idadeMaxima: 10 })).rejects.toThrow(
        /recurso_faixa_etaria_check/,
      );
    });
  });

  it('recusa idade mínima negativa', async () => {
    await dentroDeTransacaoDesfeita(async (tx) => {
      await expect(criarRecurso(tx, { idadeMinima: -1, idadeMaxima: null })).rejects.toThrow(
        /recurso_idade_minima_check/,
      );
    });
  });

  it('recusa link que não seja http ou https', async () => {
    await dentroDeTransacaoDesfeita(async (tx) => {
      await expect(criarRecurso(tx, { link: 'javascript:alert(1)' })).rejects.toThrow(/recurso_link_http_check/);
    });
  });

  it('grava pt-BR como idioma padrão e recusa código fora do formato BCP 47', async () => {
    await dentroDeTransacaoDesfeita(async (tx) => {
      const recurso = await criarRecurso(tx);
      expect(recurso.idioma).toBe('pt-BR');
      await expect(
        tx.recurso.update({ where: { id: recurso.id }, data: { idioma: 'portugues' } }),
      ).rejects.toThrow(/recurso_idioma_check/);
    });
  });

  it('associa vários temas a um recurso', async () => {
    await dentroDeTransacaoDesfeita(async (tx) => {
      const recurso = await criarRecurso(tx);
      for (const slug of ['teste-agua', 'teste-clima']) {
        const tema = await tx.tema.create({ data: { slug, nome: slug } });
        await tx.recursoTema.create({ data: { recursoId: recurso.id, temaId: tema.id } });
      }

      const comTemas = await tx.recurso.findUniqueOrThrow({
        where: { id: recurso.id },
        include: { temas: { include: { tema: true } } },
      });
      expect(comTemas.temas.map((t) => t.tema.slug).sort()).toEqual(['teste-agua', 'teste-clima']);
    });
  });
});
