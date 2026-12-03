import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-pagina-inicial',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex max-w-[47.5rem] flex-col gap-2">
      <h1 class="text-2xl leading-tight font-extrabold lg:text-[2.125rem]">Encontre recursos</h1>
      <p class="text-secundario lg:text-lg">
        Vídeos, jogos, textos e atividades sobre sustentabilidade para jovens, famílias e
        educadores.
      </p>
    </div>
  `,
})
export class PaginaInicial {}
