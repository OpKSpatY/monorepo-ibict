import { formatarFaixaEtaria } from './faixa-etaria';

describe('formatarFaixaEtaria', () => {
  it('mostra o intervalo quando há idade máxima', () => {
    expect(formatarFaixaEtaria(10, 14)).toBe('10 a 14 anos');
  });

  it('mostra só a idade mínima quando não há máxima', () => {
    expect(formatarFaixaEtaria(10, null)).toBe('A partir de 10 anos');
  });

  it('mostra uma idade só quando mínima e máxima são iguais', () => {
    expect(formatarFaixaEtaria(12, 12)).toBe('12 anos');
  });
});
