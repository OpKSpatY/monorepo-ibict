export interface TemaResumo {
  slug: string;
  nome: string;
}

export interface FormatoResumo {
  slug: string;
  nome: string;
}

export interface Licenca {
  codigo: string;
  nome: string;
  url: string | null;
}

export interface Recurso {
  id: number;
  slug: string;
  titulo: string;
  descricao: string;
  formato: FormatoResumo;
  temas: TemaResumo[];
  idadeMinima: number;
  idadeMaxima: number | null;
  link: string;
  idioma: string;
  licenca: Licenca;
}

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

export interface Lista<T> {
  data: T[];
}

export interface FiltrosDeRecursos {
  q?: string;
  tema?: string;
  formato?: string;
  page?: number;
  limit?: number;
}
