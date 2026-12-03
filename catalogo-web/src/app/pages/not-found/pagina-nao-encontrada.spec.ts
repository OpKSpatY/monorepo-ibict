import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import { TitleStrategy, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from '../../app.routes';
import { TituloDaPagina } from '../../core/titles/titulo-da-pagina';

describe('PaginaNaoEncontrada', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter(routes),
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: TitleStrategy, useClass: TituloDaPagina },
      ],
    });
  });

  it('mostra a página não encontrada num endereço desconhecido, com o h1 focado', async () => {
    const harness = await RouterTestingHarness.create();
    document.body.appendChild(harness.fixture.nativeElement);
    await harness.navigateByUrl('/qualquer-coisa');
    await harness.fixture.whenStable();
    const pagina = harness.routeNativeElement as HTMLElement;

    const h1 = pagina.querySelector('h1');
    expect(h1?.textContent?.trim()).toBe('Página não encontrada');
    expect(document.activeElement).toBe(h1);
    const link = pagina.querySelector('a');
    expect(link?.textContent?.trim()).toBe('Ver todos os recursos');
    expect(link?.getAttribute('href')).toBe('/');
    expect(TestBed.inject(Title).getTitle()).toBe('Página não encontrada | Catálogo de Recursos');

    harness.fixture.nativeElement.remove();
  });
});
