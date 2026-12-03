export interface DescricaoDosFiltros {
  busca?: string;
  tema?: string;
  formato?: string;
}

export function descreverResultado(total: number, filtros: DescricaoDosFiltros = {}): string {
  const contagem =
    total === 0
      ? 'Nenhum recurso encontrado'
      : total === 1
        ? '1 recurso encontrado'
        : `${total.toLocaleString('pt-BR')} recursos encontrados`;

  const detalhes: string[] = [];
  if (filtros.busca) detalhes.push(`para “${filtros.busca}”`);
  const categorias = [
    filtros.tema ? `no tema ${filtros.tema}` : '',
    filtros.formato ? `no formato ${filtros.formato}` : '',
  ].filter((texto) => texto !== '');
  if (categorias.length > 0) detalhes.push(categorias.join(' e '));

  return [contagem, ...detalhes].join(' ');
}
