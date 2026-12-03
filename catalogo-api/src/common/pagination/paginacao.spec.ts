import { deslocamento, montarMeta } from './paginacao.js';

describe('paginação', () => {
  it('pula os itens das páginas anteriores', () => {
    expect(deslocamento(1, 12)).toBe(0);
    expect(deslocamento(3, 12)).toBe(24);
  });

  it('arredonda o total de páginas para cima', () => {
    expect(montarMeta(1, 12, 20)).toEqual({ page: 1, limit: 12, total: 20, totalPages: 2 });
    expect(montarMeta(1, 10, 20)).toEqual({ page: 1, limit: 10, total: 20, totalPages: 2 });
  });

  it('informa zero páginas quando nada é encontrado', () => {
    expect(montarMeta(1, 12, 0)).toEqual({ page: 1, limit: 12, total: 0, totalPages: 0 });
  });
});
