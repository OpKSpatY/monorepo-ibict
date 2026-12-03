import { Injectable, computed, inject, signal } from '@angular/core';
import { Router, UrlTree } from '@angular/router';

export const ATRIBUTO_DO_CARD = 'data-recurso-slug';

@Injectable({ providedIn: 'root' })
export class RetornoALista {
  private readonly router = inject(Router);
  private readonly urlDaLista = signal('/');
  private slugDeOrigem: string | null = null;

  readonly destino = computed<UrlTree>(() => this.router.parseUrl(this.urlDaLista()));

  lembrarLista(url: string): void {
    if (url.startsWith('/') && !url.startsWith('//')) this.urlDaLista.set(url);
  }

  registrarAbertura(slug: string): void {
    this.slugDeOrigem = slug;
  }

  devolverFoco(raiz: ParentNode): boolean {
    const slug = this.slugDeOrigem;
    this.slugDeOrigem = null;
    if (slug === null) return false;

    const alvo = Array.from(raiz.querySelectorAll<HTMLElement>(`[${ATRIBUTO_DO_CARD}]`)).find(
      (elemento) => elemento.getAttribute(ATRIBUTO_DO_CARD) === slug,
    );
    if (!alvo) return false;

    alvo.focus();
    return true;
  }
}
