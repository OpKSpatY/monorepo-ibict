import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ApiErroInterno } from '../common/problems/api-resposta-problema.js';
import { ListaFormatosDto, ListaTemasDto } from './dto/vocabulario.dto.js';
import { VocabulariosService } from './vocabularios.service.js';

@ApiTags('Filtros')
@Controller()
export class VocabulariosController {
  constructor(private readonly vocabularios: VocabulariosService) {}

  @Get('temas')
  @ApiOperation({
    summary: 'Lista os temas do catálogo',
    description: 'Opções do filtro `tema` da listagem de recursos, em ordem alfabética do português.',
  })
  @ApiOkResponse({ description: 'Todos os temas.', type: ListaTemasDto })
  @ApiErroInterno('/api/v1/temas')
  listarTemas(): Promise<ListaTemasDto> {
    return this.vocabularios.listarTemas();
  }

  @Get('formatos')
  @ApiOperation({
    summary: 'Lista os formatos do catálogo',
    description: 'Opções do filtro `formato` da listagem de recursos, em ordem alfabética do português.',
  })
  @ApiOkResponse({ description: 'Todos os formatos.', type: ListaFormatosDto })
  @ApiErroInterno('/api/v1/formatos')
  listarFormatos(): Promise<ListaFormatosDto> {
    return this.vocabularios.listarFormatos();
  }
}
