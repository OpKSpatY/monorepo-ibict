import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import { Router, TitleStrategy, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { App } from './app';
import { routes } from './app.routes';
import { TituloDaPagina } from './core/titles/titulo-da-pagina';

describe('App', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [App],
      providers: [
        provideRouter(routes),
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: TitleStrategy, useClass: TituloDaPagina },
      ],
    });
  });

  it('tem o link de pular como primeiro elemento focável, apontando para o main', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const raiz = fixture.nativeElement as HTMLElement;

    const primeiroFocavel = raiz.querySelector('a, button, input, select, textarea, [tabindex]');
    expect(primeiroFocavel?.textContent?.trim()).toBe('Pular para o conteúdo');
    expect(primeiroFocavel?.getAttribute('href')).toBe('#conteudo');

    const principal = raiz.querySelector('main');
    expect(principal?.id).toBe('conteudo');
    expect(principal?.getAttribute('tabindex')).toBe('-1');
  });

  it('move o foco para o main ao ativar o link de pular', async () => {
    const fixture = TestBed.createComponent(App);
    document.body.appendChild(fixture.nativeElement);
    await fixture.whenStable();
    const raiz = fixture.nativeElement as HTMLElement;

    raiz.querySelector<HTMLAnchorElement>('.pular-conteudo')?.click();

    expect(document.activeElement).toBe(raiz.querySelector('main'));
    fixture.nativeElement.remove();
  });

  it('tem cabeçalho, conteúdo principal e rodapé, com a logo decorativa', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const raiz = fixture.nativeElement as HTMLElement;

    expect(raiz.querySelector('header')?.textContent).toContain('Catálogo de Recursos');
    expect(raiz.querySelector('header img')?.getAttribute('alt')).toBe('');
    expect(raiz.querySelector('footer')?.textContent).toContain('licença indicada');
  });

  it('mostra o h1 da página inicial e define o título da página', async () => {
    const harness = await RouterTestingHarness.create('/');

    expect(harness.routeNativeElement?.querySelector('h1')?.textContent).toContain(
      'Encontre recursos',
    );
    expect(TestBed.inject(Title).getTitle()).toBe('Encontre recursos | Catálogo de Recursos');
  });

  it('mostra a página não encontrada num endereço desconhecido', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/endereco-que-nao-existe');

    expect(TestBed.inject(Router).url).toBe('/endereco-que-nao-existe');
    expect(harness.routeNativeElement?.querySelector('h1')?.textContent).toContain(
      'Página não encontrada',
    );
  });
});
