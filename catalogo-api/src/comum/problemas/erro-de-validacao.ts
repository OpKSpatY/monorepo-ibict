import { BadRequestException } from '@nestjs/common';
import type { ErroDeCampo } from './problema.js';

export class ErroDeValidacao extends BadRequestException {
  constructor(readonly erros: ErroDeCampo[]) {
    super('Um ou mais parâmetros são inválidos.');
  }
}
