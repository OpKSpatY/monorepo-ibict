import { applyDecorators } from '@nestjs/common';
import { ApiExtraModels, ApiResponse, getSchemaPath } from '@nestjs/swagger';
import { ProblemaDto } from './problema.dto.js';
import { DETALHE_ERRO_INTERNO, TIPO_MIDIA_PROBLEMA, tituloDoStatus, type Problema } from './problema.js';

export function ApiRespostaProblema(
  descricao: string,
  exemplo: Omit<Problema, 'type' | 'title'>,
): MethodDecorator & ClassDecorator {
  return applyDecorators(
    ApiExtraModels(ProblemaDto),
    ApiResponse({
      status: exemplo.status,
      description: `${descricao} (Problem Details, RFC 9457).`,
      content: {
        [TIPO_MIDIA_PROBLEMA]: {
          schema: { $ref: getSchemaPath(ProblemaDto) },
          example: { type: 'about:blank', title: tituloDoStatus(exemplo.status), ...exemplo },
        },
      },
    }),
  );
}

export function ApiErroInterno(instancia: string): MethodDecorator & ClassDecorator {
  return ApiRespostaProblema('Falha inesperada; a causa fica só no log do servidor', {
    status: 500,
    detail: DETALHE_ERRO_INTERNO,
    instance: instancia,
  });
}
