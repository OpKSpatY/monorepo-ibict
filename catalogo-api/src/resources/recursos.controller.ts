import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ApiErroInterno, ApiRespostaProblema } from '../common/problems/api-resposta-problema.js';
import { ConsultaRecursosDto } from './dto/consulta-recursos.dto.js';
import { PaginaRecursosDto, RecursoDto } from './dto/recurso.dto.js';
import { SlugRecursoDto } from './dto/slug-recurso.dto.js';
import { RecursosService } from './recursos.service.js';

@ApiTags('Recursos')
@Controller('recursos')
export class RecursosController {
  constructor(private readonly recursos: RecursosService) {}

  @Get()
  @ApiOperation({
    summary: 'Lista e busca os recursos, com filtros por tema e formato e paginação',
    description:
      'Sem `q`, ordena por título. Com `q`, busca as palavras no título e na descrição (português, sem acento) ' +
      'e ordena pela relevância: termo no título pesa mais que na descrição. Os filtros e a paginação valem nos dois casos. ' +
      'Uma página além da última responde 200 com a lista vazia.',
  })
  @ApiOkResponse({ description: 'Página de recursos.', type: PaginaRecursosDto })
  @ApiRespostaProblema('Parâmetro inválido, desconhecido ou tema e formato inexistentes', {
    status: 400,
    detail: 'Um ou mais parâmetros são inválidos.',
    instance: '/api/v1/recursos?limit=100',
    erros: [{ campo: 'limit', mensagens: ['limit deve ser no máximo 50.'] }],
  })
  @ApiErroInterno('/api/v1/recursos')
  listar(@Query() consulta: ConsultaRecursosDto): Promise<PaginaRecursosDto> {
    return this.recursos.listar(consulta);
  }

  @Get(':slug')
  @ApiOperation({
    summary: 'Mostra o detalhe de um recurso pelo slug',
    description: 'Devolve o recurso no mesmo formato de um item da listagem.',
  })
  @ApiOkResponse({ description: 'O recurso.', type: RecursoDto })
  @ApiRespostaProblema('Slug fora do formato', {
    status: 400,
    detail: 'Um ou mais parâmetros são inválidos.',
    instance: '/api/v1/recursos/Efeito_Estufa',
    erros: [{ campo: 'slug', mensagens: ['slug deve ter só letras minúsculas sem acento, números e hífens.'] }],
  })
  @ApiRespostaProblema('Nenhum recurso com esse slug', {
    status: 404,
    detail: 'O recurso "efeito-estufa-2" não existe.',
    instance: '/api/v1/recursos/efeito-estufa-2',
  })
  @ApiErroInterno('/api/v1/recursos/simulacao-efeito-estufa')
  detalhar(@Param() { slug }: SlugRecursoDto): Promise<RecursoDto> {
    return this.recursos.buscarPorSlug(slug);
  }
}
