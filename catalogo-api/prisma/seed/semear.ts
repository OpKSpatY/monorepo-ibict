import type { PrismaClient } from '../../src/generated/prisma/client.js';
import { FORMATOS, LICENCAS, ODS, RECURSOS, TEMAS } from './dados.js';

export interface ResumoSeed {
  ods: number;
  temas: number;
  formatos: number;
  licencas: number;
  recursos: number;
}

type Transacao = Parameters<Parameters<PrismaClient['$transaction']>[0]>[0];

async function semearOds(tx: Transacao): Promise<void> {
  for (const { numero, nome } of ODS) {
    await tx.ods.upsert({
      where: { numero },
      create: { id: numero, numero, nome },
      update: { nome },
    });
  }
}

async function semearTemas(tx: Transacao): Promise<Map<string, number>> {
  const ids = new Map<string, number>();
  for (const { slug, nome, descricao, ods } of TEMAS) {
    const ligacoes = { create: ods.map((odsId) => ({ odsId })) };
    const tema = await tx.tema.upsert({
      where: { slug },
      create: { slug, nome, descricao, ods: ligacoes },
      update: { nome, descricao, ods: { deleteMany: {}, ...ligacoes } },
    });
    ids.set(slug, tema.id);
  }
  return ids;
}

async function semearFormatos(tx: Transacao): Promise<Map<string, number>> {
  const ids = new Map<string, number>();
  for (const { slug, nome } of FORMATOS) {
    const formato = await tx.formato.upsert({ where: { slug }, create: { slug, nome }, update: { nome } });
    ids.set(slug, formato.id);
  }
  return ids;
}

async function semearLicencas(tx: Transacao): Promise<Map<string, number>> {
  const ids = new Map<string, number>();
  for (const { codigo, nome, url } of LICENCAS) {
    const licenca = await tx.licenca.upsert({ where: { codigo }, create: { codigo, nome, url }, update: { nome, url } });
    ids.set(codigo, licenca.id);
  }
  return ids;
}

function idDe(ids: Map<string, number>, chave: string, tipo: string): number {
  const id = ids.get(chave);
  if (id === undefined) {
    throw new Error(`O seed referencia ${tipo} inexistente: "${chave}".`);
  }
  return id;
}

async function semearRecursos(
  tx: Transacao,
  temas: Map<string, number>,
  formatos: Map<string, number>,
  licencas: Map<string, number>,
): Promise<void> {
  for (const recurso of RECURSOS) {
    const campos = {
      titulo: recurso.titulo,
      descricao: recurso.descricao,
      formatoId: idDe(formatos, recurso.formato, 'formato'),
      licencaId: idDe(licencas, recurso.licenca, 'licença'),
      idadeMinima: recurso.idadeMinima,
      idadeMaxima: recurso.idadeMaxima,
      link: recurso.link,
      idioma: recurso.idioma,
    };
    const ligacoes = { create: recurso.temas.map((tema) => ({ temaId: idDe(temas, tema, 'tema') })) };
    await tx.recurso.upsert({
      where: { slug: recurso.slug },
      create: { slug: recurso.slug, ...campos, temas: ligacoes },
      update: { ...campos, temas: { deleteMany: {}, ...ligacoes } },
    });
  }
}

export async function semear(prisma: PrismaClient): Promise<ResumoSeed> {
  await prisma.$transaction(
    async (tx) => {
      await semearOds(tx);
      const temas = await semearTemas(tx);
      const formatos = await semearFormatos(tx);
      const licencas = await semearLicencas(tx);
      await semearRecursos(tx, temas, formatos, licencas);
    },
    { timeout: 60_000 },
  );

  const [ods, temas, formatos, licencas, recursos] = await Promise.all([
    prisma.ods.count(),
    prisma.tema.count(),
    prisma.formato.count(),
    prisma.licenca.count(),
    prisma.recurso.count(),
  ]);
  return { ods, temas, formatos, licencas, recursos };
}
