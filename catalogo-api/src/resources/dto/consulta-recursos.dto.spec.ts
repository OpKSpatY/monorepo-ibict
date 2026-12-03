import { ErroDeValidacao } from '../../common/problems/erro-de-validacao.js';
import { criarPipeValidacao } from '../../common/validation/pipe-validacao.js';
import { ConsultaRecursosDto, LIMITE_PADRAO } from './consulta-recursos.dto.js';

const pipe = criarPipeValidacao();
const validar = (query: Record<string, unknown>) =>
  pipe.transform(query, { type: 'query', metatype: ConsultaRecursosDto }) as Promise<ConsultaRecursosDto>;

async function camposInvalidos(query: Record<string, unknown>): Promise<string[]> {
  const erro = await validar(query).catch((e: unknown) => e);
  expect(erro).toBeInstanceOf(ErroDeValidacao);
  return (erro as ErroDeValidacao).erros.map((e) => e.campo);
}

describe('ConsultaRecursosDto', () => {
  it('usa página 1 e o limite padrão quando nada é informado', async () => {
    expect(await validar({})).toMatchObject({ page: 1, limit: LIMITE_PADRAO });
  });

  it('converte page e limit da query string em números', async () => {
    expect(await validar({ tema: 'agua', formato: 'video', page: '2', limit: '5' })).toMatchObject({
      tema: 'agua',
      formato: 'video',
      page: 2,
      limit: 5,
    });
  });

  it.each([
    [{ page: '0' }, 'page'],
    [{ page: '1.5' }, 'page'],
    [{ page: 'abc' }, 'page'],
    [{ page: '10001' }, 'page'],
    [{ limit: '0' }, 'limit'],
    [{ limit: '51' }, 'limit'],
    [{ tema: 'Água' }, 'tema'],
    [{ tema: 'agua limpa' }, 'tema'],
    [{ tema: ['agua', 'clima'] }, 'tema'],
    [{ formato: '-video' }, 'formato'],
    [{ formato: 'x'.repeat(41) }, 'formato'],
  ])('recusa %o', async (query, campo) => {
    expect(await camposInvalidos(query)).toContain(campo);
  });

  it.each([
    [{ page: '1e2' }, 'page'],
    [{ page: '0x10' }, 'page'],
    [{ page: ' 3' }, 'page'],
    [{ limit: '1.0' }, 'limit'],
    [{ page: ['1', '2'] }, 'page'],
    [{ limit: ['5', '6'] }, 'limit'],
    [{ formato: ['video', 'jogo'] }, 'formato'],
  ])('aceita só dígitos e um valor por parâmetro: recusa %o', async (query, campo) => {
    expect(await camposInvalidos(query)).toEqual([campo]);
  });

  it('dá uma única mensagem por campo', async () => {
    const erro = (await validar({ tema: ['agua', 'clima'] }).catch((e: unknown) => e)) as ErroDeValidacao;

    expect(erro.erros).toEqual([{ campo: 'tema', mensagens: ['tema deve ser informado uma única vez.'] }]);
  });

  it('trata filtro vazio como ausente', async () => {
    const consulta = await validar({ tema: '', formato: '' });

    expect(consulta.tema).toBeUndefined();
    expect(consulta.formato).toBeUndefined();
  });

  it('recusa parâmetro desconhecido', async () => {
    expect(await camposInvalidos({ ordem: 'titulo' })).toContain('ordem');
  });
});
