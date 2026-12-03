import { provideHttpClient, withFetch } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import { TitleStrategy, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from '../../app.routes';
import { Recurso } from '../../core/api/modelos';
import { Problema } from '../../core/api/problema';
import { URL_BASE_DA_API } from '../../core/api/url-base-da-api';
import { RetornoALista } from '../../core/navigation/retorno-a-lista';
import { TituloDaPagina } from '../../core/titles/titulo-da-pagina';

const recurso: Recurso = {
  id: 1,
  slug: 'agua-de-onde-vem',
  titulo: 'Água: de onde vem e para onde vai',
  descricao:
    'Vídeo curto sobre o ciclo da água.\n\nMostra hábitos simples para evitar o desperdício.',
  formato: { slug: 'video', nome: 'Vídeo' },
  temas: [
    { slug: 'agua', nome: 'Água' },
    { slug: 'cidades', nome: 'Cidades' },
  ],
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

const naoEncontrado: Problema = {
  type: 'about:blank',
  title: 'Not Found',
  status: 404,
  detail: 'Recurso "nao-existe" não encontrado.',
  instance: '/api/v1/recursos/nao-existe',
};

describe('DetalheDoRecurso', () => {
  let http: HttpTestingController;
  let harness: RouterTestingHarness;

  async function abrir(slug: string): Promise<HTMLElement> {
    harness = await RouterTestingHarness.create();
    document.body.appendChild(harness.fixture.nativeElement);
    await harness.navigateByUrl(`/recursos/${slug}`);
    return harness.routeNativeElement as HTMLElement;
  }

  async function renderizar(): Promise<HTMLElement> {
    await harness.fixture.whenStable();
    return harness.routeNativeElement as HTMLElement;
  }

  function textoDe(elemento: Element | null | undefined): string {
    return elemento?.textContent?.replace(/\s+/g, ' ').trim() ?? '';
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
  });

  afterEach(() => {
    http.verify();
    harness?.fixture.nativeElement.remove();
  });

  it('mostra o carregamento enquanto espera a API', async () => {
    const pagina = await abrir(recurso.slug);

    const carregando = pagina.querySelector('[aria-busy="true"]');
    expect(textoDe(carregando)).toBe('Carregando recurso...');
    expect(carregando?.querySelector('[role="status"]')).not.toBeNull();

    http.expectOne('/base/recursos/agua-de-onde-vem').flush(recurso);
  });

  it('mostra os campos do recurso, foca o h1 e define o título da página', async () => {
    await abrir(recurso.slug);
    http.expectOne('/base/recursos/agua-de-onde-vem').flush(recurso);
    const pagina = await renderizar();

    const h1 = pagina.querySelector('h1');
    expect(textoDe(h1)).toBe(recurso.titulo);
    expect(document.activeElement).toBe(h1);
    expect(TestBed.inject(Title).getTitle()).toBe(
      'Água: de onde vem e para onde vai | Catálogo de Recursos',
    );

    expect(Array.from(pagina.querySelectorAll('article > div ul li')).map(textoDe)).toEqual([
      'Água',
      'Cidades',
      'Vídeo',
    ]);
    expect(Array.from(pagina.querySelectorAll('article p')).slice(0, 2).map(textoDe)).toEqual([
      'Vídeo curto sobre o ciclo da água.',
      'Mostra hábitos simples para evitar o desperdício.',
    ]);

    const informacoes = Array.from(pagina.querySelectorAll('dl > div')).map((linha) => [
      textoDe(linha.querySelector('dt')),
      textoDe(linha.querySelector('dd')),
    ]);
    expect(informacoes).toEqual([
      ['Temas', 'Água, Cidades'],
      ['Formato', 'Vídeo'],
      ['Faixa etária', '10 a 14 anos'],
      ['Licença', 'Creative Commons Atribuição 4.0 Internacional'],
    ]);
    expect(pagina.querySelector('dd a')?.getAttribute('href')).toBe(recurso.licenca.url);
  });

  it('avisa que o link do recurso abre outro site em outra aba', async () => {
    await abrir(recurso.slug);
    http.expectOne('/base/recursos/agua-de-onde-vem').flush(recurso);
    const pagina = await renderizar();

    const link = Array.from(pagina.querySelectorAll('a')).find(
      (a) => textoDe(a) === 'Acessar recurso',
    );
    expect(link?.getAttribute('href')).toBe(recurso.link);
    expect(link?.getAttribute('target')).toBe('_blank');
    expect(link?.getAttribute('rel')).toBe('noopener noreferrer');
    expect(link?.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
    const aviso = pagina.querySelector(`#${link?.getAttribute('aria-describedby')}`);
    expect(textoDe(aviso)).toBe('Abre o site do recurso em outra aba.');
  });

  it('mostra a licença sem link quando ela não tem URL e a idade sem máximo', async () => {
    await abrir(recurso.slug);
    http.expectOne('/base/recursos/agua-de-onde-vem').flush({
      ...recurso,
      temas: [recurso.temas[0]],
      idadeMaxima: null,
      licenca: { codigo: 'DOMINIO-PUBLICO', nome: 'Domínio público', url: null },
    });
    const pagina = await renderizar();

    const linhas = Array.from(pagina.querySelectorAll('dl > div'));
    expect(textoDe(linhas[0].querySelector('dt'))).toBe('Tema');
    expect(textoDe(linhas[2].querySelector('dd'))).toBe('A partir de 10 anos');
    expect(textoDe(linhas[3].querySelector('dd'))).toBe('Domínio público');
    expect(linhas[3].querySelector('a')).toBeNull();
  });

  it('volta para a lista com os filtros lembrados e registra o recurso aberto', async () => {
    const retorno = TestBed.inject(RetornoALista);
    retorno.lembrarLista('/?tema=agua&page=2');
    await abrir(recurso.slug);
    http.expectOne('/base/recursos/agua-de-onde-vem').flush(recurso);
    const pagina = await renderizar();

    const voltar = pagina.querySelector('a');
    expect(textoDe(voltar)).toBe('‹ Voltar para a lista');
    expect(voltar?.getAttribute('href')).toBe('/?tema=agua&page=2');

    const lista = document.createElement('div');
    const card = document.createElement('a');
    card.href = '/recursos/agua-de-onde-vem';
    card.setAttribute('data-recurso-slug', 'agua-de-onde-vem');
    lista.appendChild(card);
    document.body.appendChild(lista);
    expect(retorno.devolverFoco(lista)).toBe(true);
    lista.remove();
  });

  it('mostra a tela de recurso não encontrado quando a API responde 404', async () => {
    await abrir('nao-existe');
    http
      .expectOne('/base/recursos/nao-existe')
      .flush(naoEncontrado, { status: 404, statusText: 'Not Found' });
    const pagina = await renderizar();

    const h1 = pagina.querySelector('h1');
    expect(textoDe(h1)).toBe('Recurso não encontrado');
    expect(document.activeElement).toBe(h1);
    expect(textoDe(pagina)).toContain('o recurso saiu do catálogo');
    expect(textoDe(pagina.querySelector('a'))).toBe('Ver todos os recursos');
    expect(pagina.querySelector('a')?.getAttribute('href')).toBe('/');
    expect(TestBed.inject(Title).getTitle()).toBe('Recurso não encontrado | Catálogo de Recursos');
  });

  it('mostra o erro de rede com alerta e refaz a chamada ao tentar de novo', async () => {
    await abrir(recurso.slug);
    http
      .expectOne('/base/recursos/agua-de-onde-vem')
      .error(new ProgressEvent('error'), { status: 0 });
    let pagina = await renderizar();

    const alerta = pagina.querySelector('[role="alert"]');
    expect(textoDe(alerta)).toContain('Não foi possível carregar o recurso.');
    expect(textoDe(alerta)).toContain('Verifique sua conexão com a internet');
    expect(document.activeElement).toBe(alerta?.querySelector('h1'));
    const botao = alerta?.querySelector('button');
    expect(textoDe(botao)).toBe('Tentar de novo');

    botao?.click();
    pagina = await renderizar();
    expect(textoDe(pagina)).toContain('Carregando recurso...');
    expect(document.activeElement).toBe(pagina.querySelector('[role="status"]'));

    http.expectOne('/base/recursos/agua-de-onde-vem').flush(recurso);
    pagina = await renderizar();
    expect(textoDe(pagina.querySelector('h1'))).toBe(recurso.titulo);
    expect(pagina.querySelector('[role="alert"]')).toBeNull();
    expect(document.activeElement).toBe(pagina.querySelector('h1'));
  });

  it('trata a resposta inesperada como erro, sem culpar a conexão', async () => {
    await abrir(recurso.slug);
    http
      .expectOne('/base/recursos/agua-de-onde-vem')
      .flush('Bad Gateway', { status: 502, statusText: 'Bad Gateway' });
    const pagina = await renderizar();

    const alerta = pagina.querySelector('[role="alert"]');
    expect(textoDe(alerta)).toContain('O catálogo não respondeu como esperado.');
    expect(TestBed.inject(Title).getTitle()).toBe(
      'Erro ao carregar o recurso | Catálogo de Recursos',
    );
  });
});
