import { tituloDoStatus } from './problema.js';

describe('tituloDoStatus', () => {
  it.each([
    [400, 'Requisição inválida'],
    [404, 'Não encontrado'],
    [500, 'Erro interno'],
  ])('dá o título em português do status %i', (status, titulo) => {
    expect(tituloDoStatus(status)).toBe(titulo);
  });

  it('usa um título genérico para status sem tradução', () => {
    expect(tituloDoStatus(418)).toBe('Erro na requisição');
    expect(tituloDoStatus(502)).toBe('Erro interno');
  });
});
