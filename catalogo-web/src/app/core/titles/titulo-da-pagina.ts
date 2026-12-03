import { Injectable, inject } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { RouterStateSnapshot, TitleStrategy } from '@angular/router';

export const NOME_DO_SITE = 'Catálogo de Recursos';

@Injectable({ providedIn: 'root' })
export class TituloDaPagina extends TitleStrategy {
  private readonly titulo = inject(Title);

  override updateTitle(estado: RouterStateSnapshot): void {
    const tituloDaRota = this.buildTitle(estado);
    this.titulo.setTitle(tituloDaRota ? `${tituloDaRota} | ${NOME_DO_SITE}` : NOME_DO_SITE);
  }
}
