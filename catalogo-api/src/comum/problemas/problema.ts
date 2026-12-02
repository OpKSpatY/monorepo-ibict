/**
 * Corpo de erro no formato Problem Details (RFC 9457).
 * https://www.rfc-editor.org/rfc/rfc9457.html
 */
export interface ErroDeCampo {
  campo: string;
  mensagens: string[];
}

export interface Problema {
  /** URI que identifica o tipo do problema; "about:blank" quando o status HTTP basta. */
  type: string;
  /** Resumo curto do tipo do problema. */
  title: string;
  /** Status HTTP. */
  status: number;
  /** Explicação desta ocorrência, legível por pessoas. */
  detail: string;
  /** Caminho da requisição que gerou o problema. */
  instance: string;
  /** Extensão: erros de validação por campo, quando houver. */
  erros?: ErroDeCampo[];
}

export const TIPO_MIDIA_PROBLEMA = 'application/problem+json';

const TITULOS: Record<number, string> = {
  400: 'Requisição inválida',
  404: 'Não encontrado',
  405: 'Método não permitido',
  409: 'Conflito',
  422: 'Entidade não processável',
  429: 'Muitas requisições',
  500: 'Erro interno',
  503: 'Serviço indisponível',
};

export function tituloDoStatus(status: number): string {
  return TITULOS[status] ?? (status >= 500 ? 'Erro interno' : 'Erro na requisição');
}
