import { provideHttpClient, withFetch } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { CatalogoApi } from './catalogo-api';
import { Pagina, Recurso } from './modelos';
import { FalhaDaApi, Problema } from './problema';
import { URL_BASE_DA_API } from './url-base-da-api';

const recurso: Recurso = {
  id: 1,
  slug: 'simulacao-efeito-estufa',
  titulo: 'Efeito Estufa',
  descricao: 'Simulação interativa sobre gases de efeito estufa.',
  formato: { slug: 'simulacao', nome: 'Simulação interativa' },
  temas: [{ slug: 'clima', nome: 'Clima' }],
  idadeMinima: 11,
  idadeMaxima: null,
  link: 'https://phet.colorado.edu/pt_BR/simulations/greenhouse-effect',
  idioma: 'pt-BR',
  licenca: { codigo: 'CC-BY-4.0', nome: 'Creative Commons Atribuição 4.0', url: null },
};

const pagina: Pagina<Recurso> = {
  data: [recurso],
  meta: { page: 1, limit: 12, total: 1, totalPages: 1 },
};

async function capturarFalha(promessa: Promise<unknown>): Promise<FalhaDaApi> {
  try {
    await promessa;
  } catch (falha) {
    return falha as FalhaDaApi;
  }
  throw new Error('A requisição deveria ter falhado.');
}

describe('CatalogoApi', () => {
  let api: CatalogoApi;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withFetch()),
        provideHttpClientTesting(),
        { provide: URL_BASE_DA_API, useValue: '/base' },
      ],
    });
    api = TestBed.inject(CatalogoApi);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('lista recursos sem parâmetros quando não há filtros', async () => {
    const resposta = firstValueFrom(api.listarRecursos());

    const requisicao = http.expectOne('/base/recursos');
    expect(requisicao.request.method).toBe('GET');
    expect(requisicao.request.params.keys()).toEqual([]);
    requisicao.flush(pagina);

    expect(await resposta).toEqual(pagina);
  });

  it('envia só os filtros preenchidos, com o texto aparado', async () => {
    const resposta = firstValueFrom(
      api.listarRecursos({ q: '  água ', tema: 'agua', formato: '', page: 2, limit: undefined }),
    );

    const requisicao = http.expectOne((r) => r.url === '/base/recursos');
    const parametros = requisicao.request.params;
    expect(parametros.keys().sort()).toEqual(['page', 'q', 'tema']);
    expect(parametros.get('q')).toBe('água');
    expect(parametros.get('tema')).toBe('agua');
    expect(parametros.get('page')).toBe('2');
    requisicao.flush(pagina);

    await resposta;
  });

  it('detalha um recurso pelo slug', async () => {
    const resposta = firstValueFrom(api.detalharRecurso('simulacao-efeito-estufa'));

    http.expectOne('/base/recursos/simulacao-efeito-estufa').flush(recurso);

    expect(await resposta).toEqual(recurso);
  });

  it('codifica o slug na URL do detalhe', async () => {
    const resposta = firstValueFrom(api.detalharRecurso('a/b?c'));

    http.expectOne('/base/recursos/a%2Fb%3Fc').flush(recurso);

    await resposta;
  });

  it('converte o 404 em Problem Details num problema', async () => {
    const problema: Problema = {
      type: 'about:blank',
      title: 'Not Found',
      status: 404,
      detail: 'Recurso "inexistente" não encontrado.',
      instance: '/api/v1/recursos/inexistente',
    };
    const resposta = firstValueFrom(api.detalharRecurso('inexistente'));

    http
      .expectOne('/base/recursos/inexistente')
      .flush(problema, {
        status: 404,
        statusText: 'Not Found',
        headers: { 'Content-Type': 'application/problem+json' },
      });

    expect(await capturarFalha(resposta)).toEqual({ tipo: 'problema', problema });
  });

  it('mantém os erros por campo de um 400', async () => {
    const problema: Problema = {
      type: 'about:blank',
      title: 'Bad Request',
      status: 400,
      detail: 'A requisição tem parâmetros inválidos.',
      instance: '/api/v1/recursos?tema=oceano',
      erros: [{ campo: 'tema', mensagens: ['tema "oceano" não existe'] }],
    };
    const resposta = firstValueFrom(api.listarRecursos({ tema: 'oceano' }));

    http
      .expectOne((r) => r.url === '/base/recursos')
      .flush(problema, { status: 400, statusText: 'Bad Request' });

    const falha = await capturarFalha(resposta);
    expect(falha.tipo === 'problema' && falha.problema.erros).toEqual(problema.erros);
  });

  it('distingue o erro de rede', async () => {
    const resposta = firstValueFrom(api.listarRecursos());

    http.expectOne('/base/recursos').error(new ProgressEvent('error'), { status: 0 });

    expect(await capturarFalha(resposta)).toEqual({ tipo: 'rede' });
  });

  it('marca como inesperada a resposta de erro que não é Problem Details', async () => {
    const resposta = firstValueFrom(api.listarRecursos());

    http
      .expectOne('/base/recursos')
      .flush('Bad Gateway', { status: 502, statusText: 'Bad Gateway' });

    expect(await capturarFalha(resposta)).toEqual({ tipo: 'inesperada', status: 502 });
  });

  it('lista os temas para o filtro', async () => {
    const temas = { data: [{ slug: 'agua', nome: 'Água' }] };
    const resposta = firstValueFrom(api.listarTemas());

    const requisicao = http.expectOne('/base/temas');
    expect(requisicao.request.method).toBe('GET');
    requisicao.flush(temas);

    expect(await resposta).toEqual(temas);
  });

  it('lista os formatos para o filtro', async () => {
    const formatos = { data: [{ slug: 'video', nome: 'Vídeo' }] };
    const resposta = firstValueFrom(api.listarFormatos());

    http.expectOne('/base/formatos').flush(formatos);

    expect(await resposta).toEqual(formatos);
  });

  it('converte a falha ao listar temas', async () => {
    const resposta = firstValueFrom(api.listarTemas());

    http.expectOne('/base/temas').error(new ProgressEvent('error'), { status: 0 });

    expect(await capturarFalha(resposta)).toEqual({ tipo: 'rede' });
  });
});
