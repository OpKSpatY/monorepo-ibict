import { Controller, Get, Query } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiExtraModels,
  ApiInternalServerErrorResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  getSchemaPath,
} from '@nestjs/swagger';
import { ProblemaDto } from '../common/problems/problema.dto.js';
import { ConsultaRecursosDto } from './dto/consulta-recursos.dto.js';
import { PaginaRecursosDto } from './dto/recurso.dto.js';
import { RecursosService } from './recursos.service.js';

@ApiTags('Recursos')
@ApiExtraModels(ProblemaDto)
@Controller('recursos')
export class RecursosController {
  constructor(private readonly recursos: RecursosService) {}

  @Get()
  @ApiOperation({
    summary: 'Lista os recursos, com filtros por tema e formato e paginação',
    description: 'Ordena por título. Uma página além da última responde 200 com a lista vazia.',
  })
  @ApiOkResponse({ description: 'Página de recursos.', type: PaginaRecursosDto })
  @ApiBadRequestResponse({
    description: 'Parâmetro inválido, desconhecido ou tema e formato inexistentes (Problem Details).',
    content: {
      'application/problem+json': {
        schema: { $ref: getSchemaPath(ProblemaDto) },
        example: {
          type: 'about:blank',
          title: 'Requisição inválida',
          status: 400,
          detail: 'Um ou mais parâmetros são inválidos.',
          instance: '/api/v1/recursos?limit=100',
          erros: [{ campo: 'limit', mensagens: ['limit deve ser no máximo 50.'] }],
        },
      },
    },
  })
  @ApiInternalServerErrorResponse({
    description: 'Falha inesperada; a causa fica só no log do servidor (Problem Details).',
    content: {
      'application/problem+json': {
        schema: { $ref: getSchemaPath(ProblemaDto) },
        example: {
          type: 'about:blank',
          title: 'Erro interno',
          status: 500,
          detail: 'Ocorreu um erro inesperado. Tente de novo em instantes.',
          instance: '/api/v1/recursos',
        },
      },
    },
  })
  listar(@Query() consulta: ConsultaRecursosDto): Promise<PaginaRecursosDto> {
    return this.recursos.listar(consulta);
  }
}
