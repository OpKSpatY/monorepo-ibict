import { LiveAnnouncer } from '@angular/cdk/a11y';
import { provideHttpClient, withFetch } from '@angular/common/http';
import {
  HttpTestingController,
  TestRequest,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import { Router, TitleStrategy, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from '../../app.routes';
import { MetaPaginacao, Pagina, Recurso } from '../../core/api/modelos';
import { Problema } from '../../core/api/problema';
import { URL_BASE_DA_API } from '../../core/api/url-base-da-api';
import { RetornoALista } from '../../core/navigation/retorno-a-lista';
import { TituloDaPagina } from '../../core/titles/titulo-da-pagina';

const temas = [
  { slug: 'agua', nome: 'Água' },
  { slug: 'energia', nome: 'Energia' },
];

const formatos = [
  { slug: 'video', nome: 'Vídeo' },
  { slug: 'jogo', nome: 'Jogo' },
];

const agua: Recurso = {
  id: 1,
  slug: 'agua-de-onde-vem',
  titulo: 'Água: de onde vem e para onde vai',
  descricao: 'Vídeo curto sobre o ciclo da água.',
  formato: { slug: 'video', nome: 'Vídeo' },
  temas: [{ slug: 'agua', nome: 'Água' }],
  idadeMinima: 10,
  idadeMaxima: 14,
  link: 'https://exemplo.org/agua',
  idioma: 'pt-BR',
  licenca: {
    codigo: 'CC-BY-4.0',
    nome: 'Creative Commons Atribuição 4.0 Internacional',
    url: 'https://creativecommons.org/licenses/by/4.0/deed.pt-br',
  },
};

const sol: Recurso = {
  ...agua,
  id: 2,
  slug: 'energia-do-sol',
  titulo: 'Energia que vem do sol',
  descricao: 'Episódio de áudio sobre painéis solares.',
  formato: { slug: 'audio', nome: 'Áudio' },
  temas: [{ slug: 'energia', nome: 'Energia' }],
  idadeMinima: 12,
  idadeMaxima: null,
};

function paginaDe(data: Recurso[], meta: Partial<MetaPaginacao> = {}): Pagina<Recurso> {
  return {
    data,
    meta: { page: 1, limit: 12, total: data.length, totalPages: 1, ...meta },
  };
}

describe('ListaDeRecursos', () => {
  let http: HttpTestingController;
  let harness: RouterTestingHarness;
  let anunciar: ReturnType<typeof vi.spyOn>;

  function textoDe(elemento: Element | null | undefined): string {
    return elemento?.textContent?.replace(/\s+/g, ' ').trim() ?? '';
  }

  function pedidoDeRecursos(): TestRequest {
    return http.expectOne((pedido) => pedido.url === '/base/recursos');
  }

  function parametrosDe(pedido: TestRequest): Record<string, string> {
    const parametros = pedido.request.params;
    return Object.fromEntries(parametros.keys().map((nome) => [nome, parametros.get(nome) ?? '']));
  }

  async function renderizar(): Promise<HTMLElement> {
    await harness.fixture.whenStable();
    return harness.routeNativeElement as HTMLElement;
  }

  async function abrir(url: string, resposta: Pagina<Recurso>): Promise<HTMLElement> {
    harness = await RouterTestingHarness.create();
    document.body.appendChild(harness.fixture.nativeElement);
    await harness.navigateByUrl(url);
    http.expectOne('/base/temas').flush({ data: temas });
    http.expectOne('/base/formatos').flush({ data: formatos });
    pedidoDeRecursos().flush(resposta);
    return renderizar();
  }

  function digitar(campo: HTMLInputElement | HTMLSelectElement, valor: string): void {
    campo.value = valor;
    campo.dispatchEvent(new Event(campo instanceof HTMLSelectElement ? 'change' : 'input'));
  }

  function botao(pagina: HTMLElement, texto: string): HTMLButtonElement | undefined {
    return Array.from(pagina.querySelectorAll('button')).find((item) => textoDe(item) === texto);
  }

  function linkDaPaginacao(pagina: HTMLElement, texto: string): HTMLAnchorElement | undefined {
    return Array.from(pagina.querySelectorAll<HTMLAnchorElement>('nav a')).find(
      (item) => textoDe(item) === texto,
    );
  }

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter(routes),
        provideHttpClient(withFetch()),
        provideHttpClientTesting(),
        { provide: URL_BASE_DA_API, useValue: '/base' },
        { provide: TitleStrategy, useClass: TituloDaPagina },
      ],
    });
    http = TestBed.inject(HttpTestingController);
    anunciar = vi.spyOn(TestBed.inject(LiveAnnouncer), 'announce').mockResolvedValue();
  });

  afterEach(() => {
    http.verify();
    harness?.fixture.nativeElement.remove();
  });

  it('monta os filtros e a lista com os dados da API, sem anunciar o primeiro carregamento', async () => {
    harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/');
    http.expectOne('/base/temas').flush({ data: temas });
    http.expectOne('/base/formatos').flush({ data: formatos });
    const pedido = pedidoDeRecursos();
    expect(parametrosDe(pedido)).toEqual({ page: '1', limit: '12' });
    pedido.flush(paginaDe([agua, sol]));
    const pagina = await renderizar();

    expect(TestBed.inject(Title).getTitle()).toBe('Encontre recursos | Catálogo de Recursos');
    expect(textoDe(pagina.querySelector('h1'))).toBe('Encontre recursos');
    expect(pagina.querySelector('form')?.getAttribute('role')).toBe('search');
    expect(textoDe(pagina.querySelector('label[for="busca"]'))).toBe('Buscar por palavra-chave');
    expect(pagina.querySelector('#busca')?.getAttribute('type')).toBe('search');
    expect(Array.from(pagina.querySelectorAll('#tema option')).map(textoDe)).toEqual([
      'Todos os temas',
      'Água',
      'Energia',
    ]);
    expect(Array.from(pagina.querySelectorAll('#formato option')).map(textoDe)).toEqual([
      'Todos os formatos',
      'Vídeo',
      'Jogo',
    ]);
    expect(botao(pagina, 'Limpar filtros')).toBeUndefined();

    expect(textoDe(pagina.querySelector('h2#resultado'))).toBe('2 recursos encontrados');
    expect(anunciar).not.toHaveBeenCalled();
  });

  it('mostra cada card com título em link, temas, formato, faixa etária e licença', async () => {
    const pagina = await abrir('/', paginaDe([agua, sol]));

    const cards = pagina.querySelectorAll('section > ul > li');
    expect(cards).toHaveLength(2);

    const link = cards[0].querySelector('h3 > a');
    expect(textoDe(link)).toBe(agua.titulo);
    expect(link?.getAttribute('href')).toBe('/recursos/agua-de-onde-vem');
    expect(link?.getAttribute('data-recurso-slug')).toBe('agua-de-onde-vem');
    expect(Array.from(cards[0].querySelectorAll('ul li')).map(textoDe)).toEqual([
      'Tema: Água',
      'Formato: Vídeo',
    ]);
    expect(textoDe(cards[0])).toContain('10 a 14 anos');
    expect(textoDe(cards[0])).toContain('Licença Creative Commons Atribuição 4.0 Internacional');
    expect(textoDe(cards[1])).toContain('A partir de 12 anos');
  });

  it('lê os filtros e a página da URL e envia os mesmos parâmetros à API', async () => {
    harness = await RouterTestingHarness.create();
    document.body.appendChild(harness.fixture.nativeElement);
    await harness.navigateByUrl('/?q=chuva&tema=agua&formato=video&page=2');
    http.expectOne('/base/temas').flush({ data: temas });
    http.expectOne('/base/formatos').flush({ data: formatos });
    const pedido = pedidoDeRecursos();
    expect(parametrosDe(pedido)).toEqual({
      q: 'chuva',
      tema: 'agua',
      formato: 'video',
      page: '2',
      limit: '12',
    });
    pedido.flush(paginaDe([agua], { page: 2, total: 13, totalPages: 2 }));
    const pagina = await renderizar();

    expect(pagina.querySelector<HTMLInputElement>('#busca')?.value).toBe('chuva');
    expect(pagina.querySelector<HTMLSelectElement>('#tema')?.value).toBe('agua');
    expect(pagina.querySelector<HTMLSelectElement>('#formato')?.value).toBe('video');
    expect(textoDe(pagina.querySelector('h2#resultado'))).toBe(
      '13 recursos encontrados para “chuva” no tema Água e no formato Vídeo',
    );
    expect(botao(pagina, 'Limpar filtros')).toBeDefined();
  });

  it('aplica os filtros ao enviar o formulário, volta à página 1 e anuncia o resultado', async () => {
    let pagina = await abrir('/?page=2', paginaDe([agua, sol], { page: 2, totalPages: 2 }));

    digitar(pagina.querySelector<HTMLInputElement>('#busca')!, '  chuva ');
    digitar(pagina.querySelector<HTMLSelectElement>('#tema')!, 'agua');
    expect(anunciar).not.toHaveBeenCalled();
    botao(pagina, 'Aplicar filtros')!.click();
    await renderizar();

    expect(TestBed.inject(Router).url).toBe('/?q=chuva&tema=agua');
    const pedido = pedidoDeRecursos();
    expect(parametrosDe(pedido)).toEqual({ q: 'chuva', tema: 'agua', page: '1', limit: '12' });
    pedido.flush(paginaDe([agua]));
    pagina = await renderizar();

    expect(textoDe(pagina.querySelector('h2#resultado'))).toBe(
      '1 recurso encontrado para “chuva” no tema Água',
    );
    expect(anunciar).toHaveBeenCalledWith(
      '1 recurso encontrado para “chuva” no tema Água.',
      'polite',
    );
    expect(botao(pagina, 'Limpar filtros')).toBeDefined();
  });

  it('anuncia de novo o resultado ao aplicar os mesmos filtros, sem nova chamada', async () => {
    const pagina = await abrir('/?tema=agua', paginaDe([]));

    botao(pagina, 'Aplicar filtros')!.click();
    await renderizar();

    expect(anunciar).toHaveBeenCalledWith('Nenhum recurso encontrado no tema Água.', 'polite');
    expect(textoDe(pagina)).toContain('Tente outras palavras');
  });

  it('limpa os filtros, tira os parâmetros da URL e leva o foco à busca', async () => {
    let pagina = await abrir('/?q=sol&formato=video', paginaDe([sol]));

    botao(pagina, 'Limpar filtros')!.click();
    pagina = await renderizar();

    expect(TestBed.inject(Router).url).toBe('/');
    expect(document.activeElement).toBe(pagina.querySelector('#busca'));
    pedidoDeRecursos().flush(paginaDe([agua, sol]));
    pagina = await renderizar();

    expect(pagina.querySelector<HTMLInputElement>('#busca')?.value).toBe('');
    expect(botao(pagina, 'Limpar filtros')).toBeUndefined();
    expect(anunciar).toHaveBeenCalledWith('2 recursos encontrados.', 'polite');
  });

  it('pagina com Anterior e Próxima, desativa o fim da lista e leva o foco à contagem', async () => {
    let pagina = await abrir('/?tema=agua', paginaDe([agua], { total: 13, totalPages: 2 }));

    const navegacao = pagina.querySelector('nav');
    expect(navegacao?.getAttribute('aria-label')).toBe('Paginação');
    expect(textoDe(navegacao)).toContain('Página 1 de 2');
    const anterior = linkDaPaginacao(pagina, 'Anterior');
    expect(anterior?.getAttribute('aria-disabled')).toBe('true');
    expect(anterior?.hasAttribute('href')).toBe(false);
    const proxima = linkDaPaginacao(pagina, 'Próxima');
    expect(proxima?.getAttribute('href')).toBe('/?tema=agua&page=2');

    proxima!.click();
    pagina = await renderizar();
    expect(TestBed.inject(Router).url).toBe('/?tema=agua&page=2');
    expect(document.activeElement).toBe(pagina.querySelector('h2#resultado'));

    const pedido = pedidoDeRecursos();
    expect(parametrosDe(pedido)).toEqual({ tema: 'agua', page: '2', limit: '12' });
    pedido.flush(paginaDe([sol], { page: 2, total: 13, totalPages: 2 }));
    pagina = await renderizar();

    expect(document.activeElement).toBe(pagina.querySelector('h2#resultado'));
    expect(anunciar).toHaveBeenCalledWith(
      '13 recursos encontrados no tema Água, página 2 de 2.',
      'polite',
    );
    expect(linkDaPaginacao(pagina, 'Próxima')?.getAttribute('aria-disabled')).toBe('true');
    expect(linkDaPaginacao(pagina, 'Próxima')?.hasAttribute('href')).toBe(false);
    expect(linkDaPaginacao(pagina, 'Anterior')?.getAttribute('href')).toBe('/?tema=agua');
  });

  it('lembra a URL da lista e devolve o foco ao card do recurso aberto', async () => {
    const retorno = TestBed.inject(RetornoALista);
    retorno.registrarAbertura('energia-do-sol');

    const pagina = await abrir('/?tema=energia&page=2', paginaDe([agua, sol], { page: 2 }));

    const router = TestBed.inject(Router);
    expect(router.serializeUrl(retorno.destino())).toBe('/?tema=energia&page=2');
    expect(document.activeElement).toBe(
      pagina.querySelector('[data-recurso-slug="energia-do-sol"]'),
    );
  });

  it('mostra em texto o filtro inválido vindo da URL, sem quebrar a página', async () => {
    harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/?tema=xyz');
    http.expectOne('/base/temas').flush({ data: temas });
    http.expectOne('/base/formatos').flush({ data: formatos });
    const problema: Problema = {
      type: 'about:blank',
      title: 'Requisição inválida',
      status: 400,
      detail: 'Um ou mais parâmetros são inválidos.',
      instance: '/api/v1/recursos?tema=xyz',
      erros: [{ campo: 'tema', mensagens: ['O tema "xyz" não existe.'] }],
    };
    pedidoDeRecursos().flush(problema, { status: 400, statusText: 'Bad Request' });
    const pagina = await renderizar();

    const alerta = pagina.querySelector('[role="alert"]');
    expect(textoDe(alerta)).toContain('Não foi possível aplicar os filtros.');
    expect(textoDe(alerta)).toContain('O tema "xyz" não existe.');
    expect(botao(pagina, 'Limpar filtros')).toBeDefined();
  });

  it('mostra o erro de rede e refaz a chamada ao tentar de novo', async () => {
    harness = await RouterTestingHarness.create();
    document.body.appendChild(harness.fixture.nativeElement);
    await harness.navigateByUrl('/');
    http.expectOne('/base/temas').flush({ data: temas });
    http.expectOne('/base/formatos').flush({ data: formatos });
    pedidoDeRecursos().error(new ProgressEvent('error'), { status: 0 });
    let pagina = await renderizar();

    const alerta = pagina.querySelector('[role="alert"]');
    expect(textoDe(alerta)).toContain('Verifique sua conexão com a internet');
    botao(pagina, 'Tentar de novo')!.click();
    pagina = await renderizar();
    expect(document.activeElement).toBe(pagina.querySelector('h2#resultado'));

    pedidoDeRecursos().flush(paginaDe([agua]));
    pagina = await renderizar();
    expect(textoDe(pagina.querySelector('h2#resultado'))).toBe('1 recurso encontrado');
    expect(document.activeElement).toBe(pagina.querySelector('h2#resultado'));
  });
});
