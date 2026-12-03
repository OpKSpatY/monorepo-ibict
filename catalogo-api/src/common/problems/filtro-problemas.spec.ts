import {
  HttpException,
  HttpStatus,
  Logger,
  NotFoundException,
  type ArgumentsHost,
} from '@nestjs/common';
import type { HttpAdapterHost } from '@nestjs/core';
import { ErroDeValidacao } from './erro-de-validacao.js';
import { FiltroProblemas, montarProblema } from './filtro-problemas.js';
import { TIPO_MIDIA_PROBLEMA } from './problema.js';

describe('montarProblema', () => {
  it('transforma um 404 em Problem Details com a mensagem da exceção', () => {
    const problema = montarProblema(new NotFoundException('Recurso "horta" não encontrado.'), '/api/v1/recursos/horta');

    expect(problema).toEqual({
      type: 'about:blank',
      title: 'Não encontrado',
      status: 404,
      detail: 'Recurso "horta" não encontrado.',
      instance: '/api/v1/recursos/horta',
    });
  });

  it('inclui os erros por campo quando a exceção é de validação', () => {
    const erros = [{ campo: 'page', mensagens: ['page deve ser no mínimo 1'] }];

    const problema = montarProblema(new ErroDeValidacao(erros), '/api/v1/recursos?page=0');

    expect(problema.status).toBe(400);
    expect(problema.title).toBe('Requisição inválida');
    expect(problema.erros).toEqual(erros);
  });

  it('não expõe detalhes internos de um erro inesperado', () => {
    const problema = montarProblema(new Error('connection refused at 10.0.0.5:5432'), '/api/v1/recursos');

    expect(problema.status).toBe(500);
    expect(problema.detail).not.toContain('10.0.0.5');
    expect(problema.detail).toBe('Ocorreu um erro inesperado. Tente de novo em instantes.');
  });

  it('também esconde a mensagem de HttpException com status 5xx', () => {
    const problema = montarProblema(new HttpException('pool esgotado', HttpStatus.SERVICE_UNAVAILABLE), '/x');

    expect(problema.status).toBe(503);
    expect(problema.detail).not.toContain('pool');
  });

  it('traduz a mensagem de rota inexistente do Nest', () => {
    const problema = montarProblema(new NotFoundException('Cannot GET /api/v1/x'), '/api/v1/x');

    expect(problema.detail).toBe('A rota GET /api/v1/x não existe.');
  });

  it('usa a mensagem da exceção quando a resposta não traz message', () => {
    const problema = montarProblema(new HttpException({ codigo: 'X' }, 409), '/x');

    expect(problema.status).toBe(409);
    expect(problema.detail).toBe('Http Exception');
  });

  it('junta mensagens em lista de uma HttpException', () => {
    const problema = montarProblema(new HttpException({ message: ['a', 'b'] }, 400), '/x');

    expect(problema.detail).toBe('a; b');
  });
});

describe('FiltroProblemas', () => {
  const resposta = {};
  const host = {
    switchToHttp: () => ({ getRequest: () => ({}), getResponse: () => resposta }),
  } as unknown as ArgumentsHost;

  function criarFiltro() {
    const adapter = {
      getRequestUrl: vi.fn().mockReturnValue('/api/v1/nada'),
      setHeader: vi.fn(),
      reply: vi.fn(),
    };
    return { adapter, filtro: new FiltroProblemas({ httpAdapter: adapter } as unknown as HttpAdapterHost) };
  }

  it('responde com application/problem+json e o status do problema', () => {
    const { adapter, filtro } = criarFiltro();

    filtro.catch(new NotFoundException('Rota não encontrada.'), host);

    expect(adapter.setHeader).toHaveBeenCalledWith(resposta, 'Content-Type', TIPO_MIDIA_PROBLEMA);
    expect(adapter.reply).toHaveBeenCalledWith(
      resposta,
      expect.objectContaining({ status: 404, instance: '/api/v1/nada' }),
      404,
    );
  });

  it('registra no log a causa de um erro 500, sem enviá-la na resposta', () => {
    const { adapter, filtro } = criarFiltro();
    const log = vi.spyOn(Logger.prototype, 'error').mockImplementation(() => undefined);

    filtro.catch('falha sem Error', host);

    expect(log).toHaveBeenCalledWith('falha sem Error');
    expect(adapter.reply).toHaveBeenCalledWith(resposta, expect.objectContaining({ status: 500 }), 500);
    expect(JSON.stringify(adapter.reply.mock.calls[0][1])).not.toContain('falha sem Error');
    log.mockRestore();
  });
});
