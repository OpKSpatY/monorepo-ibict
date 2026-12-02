// Problem Details for HTTP APIs: https://www.rfc-editor.org/rfc/rfc9457.html
export interface ErroDeCampo {
  campo: string;
  mensagens: string[];
}

export interface Problema {
  // "about:blank" quando o status HTTP já descreve o problema (RFC 9457, seção 3.1.1).
  type: string;
  title: string;
  status: number;
  detail: string;
  instance: string;
  erros?: ErroDeCampo[];
}

export const TIPO_MIDIA_PROBLEMA = 'application/problem+json';

const TITULOS: Record<number, string> = {
  400: 'Requisição inválida',
  404: 'Não encontrado',
  405: 'Método não permitido',
  500: 'Erro interno',
};

export function tituloDoStatus(status: number): string {
  return TITULOS[status] ?? (status >= 500 ? 'Erro interno' : 'Erro na requisição');
}
