import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import type { ErroDeCampo, Problema } from './problema.js';

export class ErroDeCampoDto implements ErroDeCampo {
  @ApiProperty({ example: 'limit' })
  campo: string;

  @ApiProperty({ type: [String], example: ['limit deve ser no máximo 50.'] })
  mensagens: string[];
}

export class ProblemaDto implements Problema {
  @ApiProperty({ example: 'about:blank' })
  type: string;

  @ApiProperty({ example: 'Requisição inválida' })
  title: string;

  @ApiProperty({ example: 400 })
  status: number;

  @ApiProperty({ example: 'Um ou mais parâmetros são inválidos.' })
  detail: string;

  @ApiProperty({ example: '/api/v1/recursos?limit=100' })
  instance: string;

  @ApiPropertyOptional({ type: [ErroDeCampoDto], description: 'Problemas por campo, quando a entrada é inválida.' })
  erros?: ErroDeCampoDto[];
}
