import { BadRequestException, ValidationPipe, type ValidationError } from '@nestjs/common';
import type { ErroDeCampo } from '../problemas/problema.js';

export function errosPorCampo(erros: ValidationError[], prefixo = ''): ErroDeCampo[] {
  return erros.flatMap((erro) => {
    const campo = prefixo ? `${prefixo}.${erro.property}` : erro.property;
    const proprios: ErroDeCampo[] = erro.constraints
      ? [{ campo, mensagens: Object.values(erro.constraints) }]
      : [];
    return [...proprios, ...errosPorCampo(erro.children ?? [], campo)];
  });
}

export class ErroDeValidacao extends BadRequestException {
  constructor(readonly erros: ErroDeCampo[]) {
    super('Um ou mais parâmetros são inválidos.');
  }
}

export function criarPipeValidacao(): ValidationPipe {
  return new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
    exceptionFactory: (erros) => new ErroDeValidacao(errosPorCampo(erros)),
  });
}
