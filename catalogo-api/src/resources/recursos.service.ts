import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service.js';
import { deslocamento, montarMeta, type Pagina } from '../common/pagination/paginacao.js';
import type { ErroDeCampo } from '../common/problems/problema.js';
import { ErroDeValidacao } from '../common/problems/erro-de-validacao.js';
import { Prisma } from '../generated/prisma/client.js';
import type { ConsultaRecursosDto } from './dto/consulta-recursos.dto.js';
import type { RecursoDto } from './dto/recurso.dto.js';

const SELECAO_RECURSO = {
  id: true,
  slug: true,
  titulo: true,
  descricao: true,
  idadeMinima: true,
  idadeMaxima: true,
  link: true,
  idioma: true,
  formato: { select: { slug: true, nome: true } },
  licenca: { select: { codigo: true, nome: true, url: true } },
  temas: {
    select: { tema: { select: { slug: true, nome: true } } },
    orderBy: { tema: { nome: 'asc' } },
  },
} satisfies Prisma.RecursoSelect;

type RecursoSelecionado = Prisma.RecursoGetPayload<{ select: typeof SELECAO_RECURSO }>;

export function paraRecursoDto({ temas, ...recurso }: RecursoSelecionado): RecursoDto {
  return { ...recurso, temas: temas.map(({ tema }) => tema) };
}

export function filtroDaConsulta({ tema, formato }: ConsultaRecursosDto): Prisma.RecursoWhereInput {
  return {
    ...(formato && { formato: { slug: formato } }),
    ...(tema && { temas: { some: { tema: { slug: tema } } } }),
  };
}

export function origemDaBusca(q: string): Prisma.Sql {
  return Prisma.sql`recurso r
    JOIN formato f ON f.id = r.formato_id
    CROSS JOIN websearch_to_tsquery('portugues_sem_acento'::regconfig, ${q}) AS consulta`;
}

export function condicoesDaBusca({ tema, formato }: ConsultaRecursosDto): Prisma.Sql {
  const condicoes = [Prisma.sql`r.busca @@ consulta`];
  if (formato) condicoes.push(Prisma.sql`f.slug = ${formato}`);
  if (tema) {
    condicoes.push(Prisma.sql`EXISTS (
      SELECT 1 FROM recurso_tema rt JOIN tema t ON t.id = rt.tema_id
      WHERE rt.recurso_id = r.id AND t.slug = ${tema})`);
  }
  return Prisma.join(condicoes, ' AND ');
}

@Injectable()
export class RecursosService {
  constructor(private readonly prisma: PrismaService) {}

  async listar(consulta: ConsultaRecursosDto): Promise<Pagina<RecursoDto>> {
    await this.exigirFiltrosExistentes(consulta);
    if (consulta.q) return this.listarPorRelevancia(consulta);
    const { page, limit } = consulta;
    const where = filtroDaConsulta(consulta);
    const [total, recursos] = await Promise.all([
      this.prisma.recurso.count({ where }),
      this.prisma.recurso.findMany({
        where,
        select: SELECAO_RECURSO,
        orderBy: [{ titulo: 'asc' }, { id: 'asc' }],
        skip: deslocamento(page, limit),
        take: limit,
      }),
    ]);
    return { data: recursos.map(paraRecursoDto), meta: montarMeta(page, limit, total) };
  }

  private async listarPorRelevancia(consulta: ConsultaRecursosDto): Promise<Pagina<RecursoDto>> {
    const { q = '', page, limit } = consulta;
    const origem = origemDaBusca(q);
    const condicoes = condicoesDaBusca(consulta);
    const [[{ total }], pagina] = await Promise.all([
      this.prisma.$queryRaw<{ total: number }[]>`
        SELECT count(*)::int AS total FROM ${origem} WHERE ${condicoes}`,
      this.prisma.$queryRaw<{ id: number }[]>`
        SELECT r.id FROM ${origem} WHERE ${condicoes}
        ORDER BY ts_rank(r.busca, consulta) DESC, r.titulo, r.id
        LIMIT ${limit} OFFSET ${deslocamento(page, limit)}`,
    ]);
    const ids = pagina.map(({ id }) => id);
    const recursos = await this.prisma.recurso.findMany({ where: { id: { in: ids } }, select: SELECAO_RECURSO });
    const porId = new Map(recursos.map((recurso) => [recurso.id, recurso]));
    const ordenados = ids.flatMap((id) => porId.get(id) ?? []);
    return { data: ordenados.map(paraRecursoDto), meta: montarMeta(page, limit, total) };
  }

  async buscarPorSlug(slug: string): Promise<RecursoDto> {
    const recurso = await this.prisma.recurso.findUnique({ where: { slug }, select: SELECAO_RECURSO });
    if (!recurso) throw new NotFoundException(`O recurso "${slug}" não existe.`);
    return paraRecursoDto(recurso);
  }

  private async exigirFiltrosExistentes({ tema, formato }: ConsultaRecursosDto): Promise<void> {
    const [temaEncontrado, formatoEncontrado] = await Promise.all([
      tema ? this.prisma.tema.findUnique({ where: { slug: tema }, select: { id: true } }) : null,
      formato ? this.prisma.formato.findUnique({ where: { slug: formato }, select: { id: true } }) : null,
    ]);
    const erros: ErroDeCampo[] = [];
    if (tema && !temaEncontrado) erros.push({ campo: 'tema', mensagens: [`O tema "${tema}" não existe.`] });
    if (formato && !formatoEncontrado) {
      erros.push({ campo: 'formato', mensagens: [`O formato "${formato}" não existe.`] });
    }
    if (erros.length > 0) throw new ErroDeValidacao(erros);
  }
}
