import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  afterNextRender,
  inject,
  input,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { RetornoALista } from '../../core/navigation/retorno-a-lista';

@Component({
  selector: 'app-pagina-nao-encontrada',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex max-w-[42.5rem] flex-col gap-3 lg:gap-4">
      <h1
        #titulo
        tabindex="-1"
        class="text-2xl leading-tight font-extrabold focus:outline-none lg:text-[2.125rem]"
      >
        {{ tituloDoAviso() }}
      </h1>
      <p class="lg:text-lg">{{ explicacao() }}</p>
      <p class="text-[0.9375rem] text-secundario">
        Confira o link ou volte para a lista e use a busca.
      </p>
      <a class="botao-primario mt-1 w-full lg:w-fit" [routerLink]="retorno.destino()">
        Ver todos os recursos
      </a>
    </div>
  `,
})
export class PaginaNaoEncontrada {
  readonly tituloDoAviso = input('Página não encontrada');
  readonly explicacao = input('O endereço pode estar incompleto ou a página não existe.');

  protected readonly retorno = inject(RetornoALista);
  private readonly titulo = viewChild.required<ElementRef<HTMLHeadingElement>>('titulo');

  constructor() {
    afterNextRender(() => this.titulo().nativeElement.focus());
  }
}
