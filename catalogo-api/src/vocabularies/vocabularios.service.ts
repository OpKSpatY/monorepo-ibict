import { Injectable } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service.js';
import type { ListaFormatosDto, ListaTemasDto } from './dto/vocabulario.dto.js';

const ordemPortugues = new Intl.Collator('pt-BR');
const SELECAO = { slug: true, nome: true } as const;

export function ordenarPorNome<T extends { nome: string }>(itens: T[]): T[] {
  return [...itens].sort((a, b) => ordemPortugues.compare(a.nome, b.nome));
}

@Injectable()
export class VocabulariosService {
  constructor(private readonly prisma: PrismaService) {}

  async listarTemas(): Promise<ListaTemasDto> {
    return { data: ordenarPorNome(await this.prisma.tema.findMany({ select: SELECAO })) };
  }

  async listarFormatos(): Promise<ListaFormatosDto> {
    return { data: ordenarPorNome(await this.prisma.formato.findMany({ select: SELECAO })) };
  }
}
