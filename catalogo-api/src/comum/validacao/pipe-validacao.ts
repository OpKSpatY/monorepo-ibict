import { BadRequestException, ValidationPipe, type ValidationError } from '@nestjs/common';
import type { ErroDeCampo } from '../problemas/problema.js';

/** Achata os erros do class-validator em uma lista por campo, com o caminho completo (ex.: "filtros.tema"). */
export function errosPorCampo(erros: ValidationError[], prefixo = ''): ErroDeCampo[] {
  return erros.flatMap((erro) => {
    const campo = prefixo ? `${prefixo}.${erro.property}` : erro.property;
    const proprios: ErroDeCampo[] = erro.constraints
      ? [{ campo, mensagens: Object.values(erro.constraints) }]
      : [];
    return [...proprios, ...errosPorCampo(erro.children ?? [], campo)];
  });
}

/** Exceção de validação que leva os erros por campo até o filtro de problemas. */
export class ErroDeValidacao extends BadRequestException {
  constructor(readonly erros: ErroDeCampo[]) {
    super('Um ou mais parâmetros são inválidos.');
  }
}

/**
 * Pipe global: aceita só os campos declarados nos DTOs (whitelist), recusa campos desconhecidos
 * e converte os tipos (ex.: page "2" vira 2).
 */
export function criarPipeValidacao(): ValidationPipe {
  return new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
    exceptionFactory: (erros) => new ErroDeValidacao(errosPorCampo(erros)),
  });
}
