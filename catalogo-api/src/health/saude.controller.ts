import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';

export class RespostaSaude {
  status: 'ok';
}

@ApiTags('Saúde')
@Controller('saude')
export class SaudeController {
  @Get()
  @ApiOperation({ summary: 'Verifica se a API está no ar' })
  @ApiOkResponse({ description: 'A API está respondendo.', schema: { example: { status: 'ok' } } })
  verificar(): RespostaSaude {
    return { status: 'ok' };
  }
}
