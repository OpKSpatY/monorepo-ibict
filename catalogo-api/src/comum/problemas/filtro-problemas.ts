import {
  Catch,
  HttpException,
  HttpStatus,
  Logger,
  type ArgumentsHost,
  type ExceptionFilter,
} from '@nestjs/common';
import { HttpAdapterHost } from '@nestjs/core';
import { ErroDeValidacao } from '../validacao/pipe-validacao.js';
import { TIPO_MIDIA_PROBLEMA, tituloDoStatus, type Problema } from './problema.js';

const DETALHE_ERRO_INTERNO = 'Ocorreu um erro inesperado. Tente de novo em instantes.';

/** Lê a mensagem de uma HttpException, que pode vir como texto ou como lista. */
function mensagemDe(excecao: HttpException): string {
  const resposta = excecao.getResponse();
  if (typeof resposta === 'string') return traduzir(resposta);
  const mensagem = (resposta as { message?: unknown }).message;
  if (Array.isArray(mensagem)) return mensagem.join('; ');
  if (typeof mensagem === 'string') return traduzir(mensagem);
  return traduzir(excecao.message);
}

/** O Nest responde rota inexistente com "Cannot GET /caminho"; a API fala português. */
function traduzir(mensagem: string): string {
  const rota = /^Cannot (\w+) (.+)$/.exec(mensagem);
  return rota ? `A rota ${rota[1]} ${rota[2]} não existe.` : mensagem;
}

/** Monta o Problem Details de qualquer exceção. Erros não previstos viram 500 sem expor detalhes internos. */
export function montarProblema(excecao: unknown, caminho: string): Problema {
  if (!(excecao instanceof HttpException)) {
    return {
      type: 'about:blank',
      title: tituloDoStatus(HttpStatus.INTERNAL_SERVER_ERROR),
      status: HttpStatus.INTERNAL_SERVER_ERROR,
      detail: DETALHE_ERRO_INTERNO,
      instance: caminho,
    };
  }
  const status = excecao.getStatus();
  const problema: Problema = {
    type: 'about:blank',
    title: tituloDoStatus(status),
    status,
    detail: status >= 500 ? DETALHE_ERRO_INTERNO : mensagemDe(excecao),
    instance: caminho,
  };
  if (excecao instanceof ErroDeValidacao) problema.erros = excecao.erros;
  return problema;
}

/** Filtro global: toda resposta de erro da API sai como application/problem+json (RFC 9457). */
@Catch()
export class FiltroProblemas implements ExceptionFilter {
  private readonly logger = new Logger(FiltroProblemas.name);

  constructor(private readonly httpAdapterHost: HttpAdapterHost) {}

  catch(excecao: unknown, host: ArgumentsHost): void {
    const { httpAdapter } = this.httpAdapterHost;
    const ctx = host.switchToHttp();
    const caminho = String(httpAdapter.getRequestUrl(ctx.getRequest()));
    const problema = montarProblema(excecao, caminho);

    if (problema.status >= 500) {
      this.logger.error(excecao instanceof Error ? excecao.stack : String(excecao));
    }

    const resposta = ctx.getResponse();
    httpAdapter.setHeader(resposta, 'Content-Type', TIPO_MIDIA_PROBLEMA);
    httpAdapter.reply(resposta, problema, problema.status);
  }
}
