import { urlDoBanco } from './url-do-banco.js';

describe('urlDoBanco', () => {
  it('devolve a DATABASE_URL definida', () => {
    expect(urlDoBanco({ DATABASE_URL: 'postgresql://usuario@localhost/banco' })).toBe(
      'postgresql://usuario@localhost/banco',
    );
  });

  it.each([undefined, '', '   '])('falha com mensagem clara quando a DATABASE_URL é %j', (valor) => {
    expect(() => urlDoBanco({ DATABASE_URL: valor })).toThrow('A variável DATABASE_URL não está definida');
  });
});
