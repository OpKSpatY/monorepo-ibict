export interface MetaPaginacao {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface Pagina<T> {
  data: T[];
  meta: MetaPaginacao;
}

export function deslocamento(page: number, limit: number): number {
  return (page - 1) * limit;
}

export function montarMeta(page: number, limit: number, total: number): MetaPaginacao {
  return { page, limit, total, totalPages: Math.ceil(total / limit) };
}
