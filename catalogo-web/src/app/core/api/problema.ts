import { HttpErrorResponse } from '@angular/common/http';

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

export type FalhaDaApi =
  | { readonly tipo: 'problema'; readonly problema: Problema }
  | { readonly tipo: 'rede' }
  | { readonly tipo: 'inesperada'; readonly status: number };

export function ehProblema(corpo: unknown): corpo is Problema {
  if (typeof corpo !== 'object' || corpo === null) return false;
  const candidato = corpo as Record<string, unknown>;
  return (
    typeof candidato['type'] === 'string' &&
    typeof candidato['title'] === 'string' &&
    typeof candidato['status'] === 'number'
  );
}

export function converterFalha(erro: HttpErrorResponse): FalhaDaApi {
  if (erro.status === 0) return { tipo: 'rede' };
  if (ehProblema(erro.error)) return { tipo: 'problema', problema: erro.error };
  return { tipo: 'inesperada', status: erro.status };
}
