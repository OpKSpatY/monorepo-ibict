import { ApiProperty } from '@nestjs/swagger';
import type { MetaPaginacao } from './paginacao.js';

export class MetaPaginacaoDto implements MetaPaginacao {
  @ApiProperty({ description: 'Página atual, a partir de 1.', example: 1 })
  page: number;

  @ApiProperty({ description: 'Itens por página.', example: 12 })
  limit: number;

  @ApiProperty({ description: 'Total de itens que atendem aos filtros.', example: 20 })
  total: number;

  @ApiProperty({ description: 'Total de páginas; 0 quando nada é encontrado.', example: 2 })
  totalPages: number;
}
