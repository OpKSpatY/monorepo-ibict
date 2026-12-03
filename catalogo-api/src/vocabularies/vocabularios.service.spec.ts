import type { PrismaService } from '../database/prisma.service.js';
import { ordenarPorNome, VocabulariosService } from './vocabularios.service.js';

function criarService() {
  const prisma = {
    tema: {
      findMany: vi.fn().mockResolvedValue([
        { slug: 'residuos', nome: 'Resíduos' },
        { slug: 'agua', nome: 'Água' },
        { slug: 'clima', nome: 'Clima' },
      ]),
    },
    formato: {
      findMany: vi.fn().mockResolvedValue([
        { slug: 'video', nome: 'Vídeo' },
        { slug: 'artigo', nome: 'Artigo' },
      ]),
    },
  };
  return { prisma, service: new VocabulariosService(prisma as unknown as PrismaService) };
}

describe('ordenarPorNome', () => {
  it('ordena como em português: acento e maiúscula não mandam para o fim', () => {
    const nomes = ordenarPorNome([{ nome: 'Zebra' }, { nome: 'Água' }, { nome: 'abelha' }, { nome: 'Bola' }]);

    expect(nomes.map((n) => n.nome)).toEqual(['abelha', 'Água', 'Bola', 'Zebra']);
  });
});

describe('VocabulariosService', () => {
  it('lista os temas só com slug e nome, em ordem alfabética', async () => {
    const { prisma, service } = criarService();

    const temas = await service.listarTemas();

    expect(prisma.tema.findMany).toHaveBeenCalledWith({ select: { slug: true, nome: true } });
    expect(temas.data.map((t) => t.slug)).toEqual(['agua', 'clima', 'residuos']);
  });

  it('lista os formatos só com slug e nome, em ordem alfabética', async () => {
    const { prisma, service } = criarService();

    const formatos = await service.listarFormatos();

    expect(prisma.formato.findMany).toHaveBeenCalledWith({ select: { slug: true, nome: true } });
    expect(formatos).toEqual({
      data: [
        { slug: 'artigo', nome: 'Artigo' },
        { slug: 'video', nome: 'Vídeo' },
      ],
    });
  });
});
