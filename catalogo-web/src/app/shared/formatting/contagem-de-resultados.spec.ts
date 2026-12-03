import { descreverFiltros, descreverResultado } from './contagem-de-resultados';

describe('descreverResultado', () => {
  it('usa o plural a partir de dois recursos', () => {
    expect(descreverResultado(18)).toBe('18 recursos encontrados');
  });

  it('usa o singular para um recurso', () => {
    expect(descreverResultado(1)).toBe('1 recurso encontrado');
  });

  it('diz que nenhum recurso foi encontrado quando o total é zero', () => {
    expect(descreverResultado(0)).toBe('Nenhum recurso encontrado');
  });

  it('descreve o tema aplicado como no protótipo', () => {
    expect(descreverResultado(2, { tema: 'Água' })).toBe('2 recursos encontrados no tema Água');
  });

  it('descreve a busca, o tema e o formato juntos', () => {
    expect(descreverResultado(1, { busca: 'chuva', tema: 'Água', formato: 'Vídeo' })).toBe(
      '1 recurso encontrado para “chuva” no tema Água e no formato Vídeo',
    );
  });
});

describe('descreverFiltros', () => {
  it('fica vazio sem filtros', () => {
    expect(descreverFiltros()).toBe('');
  });

  it('descreve a busca, o tema e o formato para o estado vazio', () => {
    expect(descreverFiltros({ busca: 'eólica', tema: 'Água', formato: 'Jogo' })).toBe(
      'para “eólica” no tema Água e no formato Jogo',
    );
  });
});
