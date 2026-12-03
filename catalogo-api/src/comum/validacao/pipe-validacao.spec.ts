import type { ValidationError } from '@nestjs/common';
import { Type } from 'class-transformer';
import { IsInt, IsOptional, IsString, Max, Min } from 'class-validator';
import { ErroDeValidacao } from '../problemas/erro-de-validacao.js';
import { criarPipeValidacao, errosPorCampo } from './pipe-validacao.js';

class ConsultaExemplo {
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'page deve ser um número inteiro' })
  @Min(1, { message: 'page deve ser no mínimo 1' })
  page?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Max(50, { message: 'limit deve ser no máximo 50' })
  limit?: number;

  @IsOptional()
  @IsString()
  tema?: string;
}

const metadados = { type: 'query' as const, metatype: ConsultaExemplo };

describe('errosPorCampo', () => {
  it('lista cada campo com as suas mensagens', () => {
    const erros = [
      { property: 'page', constraints: { min: 'page deve ser no mínimo 1' }, children: [] },
    ] as ValidationError[];

    expect(errosPorCampo(erros)).toEqual([{ campo: 'page', mensagens: ['page deve ser no mínimo 1'] }]);
  });

  it('monta o caminho completo dos campos aninhados', () => {
    const erros = [
      {
        property: 'filtros',
        children: [{ property: 'tema', constraints: { isString: 'tema deve ser texto' }, children: [] }],
      },
    ] as ValidationError[];

    expect(errosPorCampo(erros)).toEqual([{ campo: 'filtros.tema', mensagens: ['tema deve ser texto'] }]);
  });
});

describe('criarPipeValidacao', () => {
  const pipe = criarPipeValidacao();

  it('converte os tipos da query (page "2" vira 2)', async () => {
    const resultado = await pipe.transform({ page: '2', limit: '10' }, metadados);

    expect(resultado).toBeInstanceOf(ConsultaExemplo);
    expect(resultado).toMatchObject({ page: 2, limit: 10 });
  });

  it('recusa parâmetros fora do intervalo com os erros por campo', async () => {
    const erro = await pipe.transform({ page: '0', limit: '80' }, metadados).catch((e: unknown) => e);

    expect(erro).toBeInstanceOf(ErroDeValidacao);
    expect((erro as ErroDeValidacao).getStatus()).toBe(400);
    expect((erro as ErroDeValidacao).erros).toEqual(
      expect.arrayContaining([
        { campo: 'page', mensagens: ['page deve ser no mínimo 1'] },
        { campo: 'limit', mensagens: ['limit deve ser no máximo 50'] },
      ]),
    );
  });

  it('recusa parâmetros que não existem no DTO', async () => {
    const erro = await pipe.transform({ ordem: 'titulo' }, metadados).catch((e: unknown) => e);

    expect(erro).toBeInstanceOf(ErroDeValidacao);
    expect((erro as ErroDeValidacao).erros.map((e) => e.campo)).toContain('ordem');
  });
});
