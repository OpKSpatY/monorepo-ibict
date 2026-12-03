import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ATRIBUTO_DO_CARD, RetornoALista } from './retorno-a-lista';

function montarLista(...slugs: string[]): HTMLElement {
  const lista = document.createElement('ul');
  for (const slug of slugs) {
    const item = document.createElement('li');
    const link = document.createElement('a');
    link.href = `/recursos/${slug}`;
    link.setAttribute(ATRIBUTO_DO_CARD, slug);
    link.textContent = slug;
    item.appendChild(link);
    lista.appendChild(item);
  }
  document.body.appendChild(lista);
  return lista;
}

describe('RetornoALista', () => {
  let retorno: RetornoALista;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    retorno = TestBed.inject(RetornoALista);
  });

  afterEach(() => {
    document.body.replaceChildren();
  });

  it('aponta para a raiz quando a lista ainda não foi visitada', () => {
    expect(retorno.destino().toString()).toBe('/');
  });

  it('lembra a URL da lista com os filtros', () => {
    retorno.lembrarLista('/?tema=agua&formato=video&page=2');

    const destino = retorno.destino();
    expect(destino.queryParams).toEqual({ tema: 'agua', formato: 'video', page: '2' });
    expect(destino.toString()).toBe('/?tema=agua&formato=video&page=2');
  });

  it('ignora URL que não é interna', () => {
    retorno.lembrarLista('/?tema=agua');
    retorno.lembrarLista('https://exemplo.com/');
    retorno.lembrarLista('//exemplo.com/');

    expect(retorno.destino().toString()).toBe('/?tema=agua');
  });

  it('devolve o foco ao card do recurso aberto e esquece o slug', () => {
    const lista = montarLista('agua-de-onde-vem', 'simulacao-efeito-estufa');
    retorno.registrarAbertura('simulacao-efeito-estufa');

    expect(retorno.devolverFoco(lista)).toBe(true);
    expect(document.activeElement?.getAttribute(ATRIBUTO_DO_CARD)).toBe('simulacao-efeito-estufa');

    (document.activeElement as HTMLElement).blur();
    expect(retorno.devolverFoco(lista)).toBe(false);
    expect(document.activeElement).toBe(document.body);
  });

  it('não move o foco quando nenhum recurso foi aberto', () => {
    const lista = montarLista('agua-de-onde-vem');

    expect(retorno.devolverFoco(lista)).toBe(false);
    expect(document.activeElement).toBe(document.body);
  });

  it('não move o foco quando o card não está na lista renderizada', () => {
    const lista = montarLista('agua-de-onde-vem');
    retorno.registrarAbertura('outro-recurso');

    expect(retorno.devolverFoco(lista)).toBe(false);
    expect(document.activeElement).toBe(document.body);
  });

  it('compara o slug sem interpretá-lo como seletor CSS', () => {
    const lista = montarLista('a"]b');
    retorno.registrarAbertura('a"]b');

    expect(retorno.devolverFoco(lista)).toBe(true);
  });
});
