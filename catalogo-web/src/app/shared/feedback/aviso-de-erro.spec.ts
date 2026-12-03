import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AvisoDeErro } from './aviso-de-erro';

@Component({
  imports: [AvisoDeErro],
  template: `
    <app-aviso-de-erro>
      <h2 tituloDoAviso>Não foi possível carregar.</h2>
      <p>Tente de novo.</p>
    </app-aviso-de-erro>
  `,
})
class Hospedeiro {}

describe('AvisoDeErro', () => {
  it('anuncia o conteúdo como alerta, com o título ao lado de um ícone decorativo', async () => {
    const fixture = TestBed.createComponent(Hospedeiro);
    await fixture.whenStable();
    const elemento = fixture.nativeElement as HTMLElement;

    const alerta = elemento.querySelector('[role="alert"]');
    expect(alerta?.querySelector('h2')?.textContent?.trim()).toBe('Não foi possível carregar.');
    expect(alerta?.querySelector('p')?.textContent?.trim()).toBe('Tente de novo.');
    const icone = alerta?.querySelector('svg');
    expect(icone?.getAttribute('aria-hidden')).toBe('true');
    expect(icone?.nextElementSibling?.tagName).toBe('H2');
  });
});
