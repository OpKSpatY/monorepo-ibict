import { NotFoundException } from '@nestjs/common';
import type { PrismaService } from '../database/prisma.service.js';
import { ErroDeValidacao } from '../common/problems/erro-de-validacao.js';
import type { ConsultaRecursosDto } from './dto/consulta-recursos.dto.js';
import { condicoesDaBusca, filtroDaConsulta, origemDaBusca, paraRecursoDto, RecursosService } from './recursos.service.js';

const recursoDoBanco = {
  id: 7,
  slug: 'simulacao-efeito-estufa',
  titulo: 'Efeito Estufa',
  descricao: 'Simulação do PhET.',
  idadeMinima: 11,
  idadeMaxima: 17,
  link: 'https://phet.colorado.edu/pt_BR/simulations/greenhouse-effect',
  idioma: 'pt-BR',
  formato: { slug: 'simulacao', nome: 'Simulação interativa' },
  licenca: { codigo: 'CC-BY-NC-4.0', nome: 'CC BY-NC 4.0', url: null },
  temas: [{ tema: { slug: 'clima', nome: 'Clima' } }, { tema: { slug: 'energia', nome: 'Energia' } }],
};

function criarPrisma(
  opcoes: { total?: number; temaExiste?: boolean; formatoExiste?: boolean; recursoExiste?: boolean } = {},
) {
  const { total = 1, temaExiste = true, formatoExiste = true, recursoExiste = true } = opcoes;
  const prisma = {
    recurso: {
      count: vi.fn().mockResolvedValue(total),
      findMany: vi.fn().mockResolvedValue([recursoDoBanco]),
      findUnique: vi.fn().mockResolvedValue(recursoExiste ? recursoDoBanco : null),
    },
    $queryRaw: vi.fn(),
    tema: { findUnique: vi.fn().mockResolvedValue(temaExiste ? { id: 1 } : null) },
    formato: { findUnique: vi.fn().mockResolvedValue(formatoExiste ? { id: 1 } : null) },
  };
  return { prisma, service: new RecursosService(prisma as unknown as PrismaService) };
}

const consulta = (parcial: Partial<ConsultaRecursosDto> = {}): ConsultaRecursosDto => ({ page: 1, limit: 12, ...parcial });

describe('paraRecursoDto', () => {
  it('achata os temas do recurso', () => {
    expect(paraRecursoDto(recursoDoBanco).temas).toEqual([
      { slug: 'clima', nome: 'Clima' },
      { slug: 'energia', nome: 'Energia' },
    ]);
  });
});

describe('filtroDaConsulta', () => {
  it('não filtra quando não há tema nem formato', () => {
    expect(filtroDaConsulta(consulta())).toEqual({});
  });

  it('combina tema e formato', () => {
    expect(filtroDaConsulta(consulta({ tema: 'agua', formato: 'video' }))).toEqual({
      formato: { slug: 'video' },
      temas: { some: { tema: { slug: 'agua' } } },
    });
  });
});

describe('RecursosService.listar', () => {
  it('devolve a página com os metadados de paginação', async () => {
    const { service } = criarPrisma({ total: 25 });

    const pagina = await service.listar(consulta({ page: 2, limit: 10 }));

    expect(pagina.meta).toEqual({ page: 2, limit: 10, total: 25, totalPages: 3 });
    expect(pagina.data[0].slug).toBe('simulacao-efeito-estufa');
  });

  it('pula as páginas anteriores, limita e ordena por título', async () => {
    const { prisma, service } = criarPrisma();

    await service.listar(consulta({ page: 3, limit: 5, tema: 'agua' }));

    expect(prisma.recurso.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { temas: { some: { tema: { slug: 'agua' } } } },
        orderBy: [{ titulo: 'asc' }, { id: 'asc' }],
        skip: 10,
        take: 5,
      }),
    );
    expect(prisma.recurso.count).toHaveBeenCalledWith({ where: { temas: { some: { tema: { slug: 'agua' } } } } });
  });

  it('não consulta os vocabulários sem filtro', async () => {
    const { prisma, service } = criarPrisma();

    await service.listar(consulta());

    expect(prisma.tema.findUnique).not.toHaveBeenCalled();
    expect(prisma.formato.findUnique).not.toHaveBeenCalled();
  });

  it('recusa tema e formato inexistentes, com um erro por campo', async () => {
    const { prisma, service } = criarPrisma({ temaExiste: false, formatoExiste: false });

    const erro = await service.listar(consulta({ tema: 'oceano', formato: 'podcast' })).catch((e: unknown) => e);

    expect(erro).toBeInstanceOf(ErroDeValidacao);
    expect((erro as ErroDeValidacao).erros).toEqual([
      { campo: 'tema', mensagens: ['O tema "oceano" não existe.'] },
      { campo: 'formato', mensagens: ['O formato "podcast" não existe.'] },
    ]);
    expect(prisma.recurso.findMany).not.toHaveBeenCalled();
  });
});

describe('RecursosService.buscarPorSlug', () => {
  it('devolve o recurso com os temas achatados', async () => {
    const { prisma, service } = criarPrisma();

    const recurso = await service.buscarPorSlug('simulacao-efeito-estufa');

    expect(recurso.temas.map((t) => t.slug)).toEqual(['clima', 'energia']);
    expect(prisma.recurso.findUnique).toHaveBeenCalledWith(
      expect.objectContaining({ where: { slug: 'simulacao-efeito-estufa' } }),
    );
  });

  it('responde 404 quando o slug não existe', async () => {
    const { service } = criarPrisma({ recursoExiste: false });

    const erro = await service.buscarPorSlug('nao-existe').catch((e: unknown) => e);

    expect(erro).toBeInstanceOf(NotFoundException);
    expect((erro as NotFoundException).message).toBe('O recurso "nao-existe" não existe.');
  });
});

describe('condicoesDaBusca', () => {
  it('passa o termo e os filtros como parâmetros, nunca no texto do SQL', () => {
    const origem = origemDaBusca("agua'; --");
    const condicoes = condicoesDaBusca(consulta({ tema: 'agua', formato: 'video' }));

    expect(origem.sql + condicoes.sql).not.toContain('agua');
    expect([...origem.values, ...condicoes.values]).toEqual(expect.arrayContaining(["agua'; --", 'video', 'agua']));
  });

  it('sem filtros, usa só a condição da busca', () => {
    expect(condicoesDaBusca(consulta()).values).toEqual([]);
  });
});

describe('RecursosService.listar com busca', () => {
  it('mantém a ordem de relevância vinda do banco', async () => {
    const { prisma, service } = criarPrisma();
    const outro = { ...recursoDoBanco, id: 3, slug: 'outro' };
    prisma.$queryRaw.mockResolvedValueOnce([{ total: 2 }]).mockResolvedValueOnce([{ id: 3 }, { id: 7 }]);
    prisma.recurso.findMany.mockResolvedValue([recursoDoBanco, outro]);

    const pagina = await service.listar(consulta({ q: 'agua' }));

    expect(pagina.data.map((r) => r.slug)).toEqual(['outro', 'simulacao-efeito-estufa']);
    expect(pagina.meta).toEqual({ page: 1, limit: 12, total: 2, totalPages: 1 });
    expect(prisma.recurso.count).not.toHaveBeenCalled();
  });

  it('ignora um id que sumiu entre a busca e a leitura dos dados', async () => {
    const { prisma, service } = criarPrisma();
    prisma.$queryRaw.mockResolvedValueOnce([{ total: 2 }]).mockResolvedValueOnce([{ id: 99 }, { id: 7 }]);
    prisma.recurso.findMany.mockResolvedValue([recursoDoBanco]);

    const pagina = await service.listar(consulta({ q: 'agua' }));

    expect(pagina.data.map((r) => r.id)).toEqual([7]);
  });
});
