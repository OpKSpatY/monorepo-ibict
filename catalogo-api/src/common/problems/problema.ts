export interface ErroDeCampo {
  campo: string;
  mensagens: string[];
}

export interface Problema {
  type: string;
  title: string;
  status: number;
  detail: string;
  instance: string;
  erros?: ErroDeCampo[];
}

export const TIPO_MIDIA_PROBLEMA = 'application/problem+json';

export const DETALHE_ERRO_INTERNO = 'Ocorreu um erro inesperado. Tente de novo em instantes.';

const TITULOS: Record<number, string> = {
  400: 'Requisição inválida',
  404: 'Não encontrado',
  405: 'Método não permitido',
  500: 'Erro interno',
};

export function tituloDoStatus(status: number): string {
  return TITULOS[status] ?? (status >= 500 ? 'Erro interno' : 'Erro na requisição');
}
