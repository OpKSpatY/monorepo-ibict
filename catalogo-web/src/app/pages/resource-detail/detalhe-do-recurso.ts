import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  afterRenderEffect,
  computed,
  effect,
  inject,
  viewChild,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute, RouterLink } from '@angular/router';
import {
  Observable,
  Subject,
  catchError,
  combineLatest,
  map,
  of,
  startWith,
  switchMap,
} from 'rxjs';
import { CatalogoApi } from '../../core/api/catalogo-api';
import { Recurso } from '../../core/api/modelos';
import { FalhaDaApi } from '../../core/api/problema';
import { RetornoALista } from '../../core/navigation/retorno-a-lista';
import { NOME_DO_SITE } from '../../core/titles/titulo-da-pagina';
import { AvisoDeErro } from '../../shared/feedback/aviso-de-erro';
import { formatarFaixaEtaria } from '../../shared/formatting/faixa-etaria';
import { PaginaNaoEncontrada } from '../not-found/pagina-nao-encontrada';

type EstadoDoDetalhe =
  | { readonly tipo: 'carregando' }
  | { readonly tipo: 'pronto'; readonly recurso: Recurso }
  | { readonly tipo: 'nao-encontrado' }
  | { readonly tipo: 'erro'; readonly semConexao: boolean };

const CARREGANDO: EstadoDoDetalhe = { tipo: 'carregando' };

function classificarFalha(falha: FalhaDaApi): EstadoDoDetalhe {
  if (falha.tipo === 'problema' && [400, 404].includes(falha.problema.status)) {
    return { tipo: 'nao-encontrado' };
  }
  return { tipo: 'erro', semConexao: falha.tipo === 'rede' };
}

@Component({
  selector: 'app-detalhe-do-recurso',
  imports: [RouterLink, PaginaNaoEncontrada, AvisoDeErro],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './detalhe-do-recurso.html',
})
export class DetalheDoRecurso {
  private readonly api = inject(CatalogoApi);
  private readonly rota = inject(ActivatedRoute);
  private readonly tituloDaPagina = inject(Title);
  protected readonly retorno = inject(RetornoALista);

  private readonly tentarDeNovo$ = new Subject<void>();
  private readonly titulo = viewChild<ElementRef<HTMLHeadingElement>>('titulo');

  protected readonly estado = toSignal(this.carregarEstado(), { initialValue: CARREGANDO });

  protected readonly recurso = computed(() => {
    const estado = this.estado();
    return estado.tipo === 'pronto' ? estado.recurso : null;
  });

  protected readonly semConexao = computed(() => {
    const estado = this.estado();
    return estado.tipo === 'erro' && estado.semConexao;
  });

  protected readonly paragrafos = computed(
    () =>
      this.recurso()
        ?.descricao.split(/\n\s*\n/)
        .map((paragrafo) => paragrafo.trim())
        .filter((paragrafo) => paragrafo !== '') ?? [],
  );

  protected readonly faixaEtaria = computed(() => {
    const recurso = this.recurso();
    return recurso ? formatarFaixaEtaria(recurso.idadeMinima, recurso.idadeMaxima) : '';
  });

  protected readonly nomesDosTemas = computed(
    () =>
      this.recurso()
        ?.temas.map((tema) => tema.nome)
        .join(', ') ?? '',
  );

  constructor() {
    effect(() => {
      const estado = this.estado();
      if (estado.tipo === 'pronto') {
        this.retorno.registrarAbertura(estado.recurso.slug);
        this.tituloDaPagina.setTitle(`${estado.recurso.titulo} | ${NOME_DO_SITE}`);
      } else if (estado.tipo === 'nao-encontrado') {
        this.tituloDaPagina.setTitle(`Recurso não encontrado | ${NOME_DO_SITE}`);
      } else if (estado.tipo === 'erro') {
        this.tituloDaPagina.setTitle(`Erro ao carregar o recurso | ${NOME_DO_SITE}`);
      }
    });

    afterRenderEffect(() => {
      this.titulo()?.nativeElement.focus();
    });
  }

  protected tentarDeNovo(): void {
    this.tentarDeNovo$.next();
  }

  private carregarEstado(): Observable<EstadoDoDetalhe> {
    const slug$ = this.rota.paramMap.pipe(map((parametros) => parametros.get('slug') ?? ''));
    return combineLatest([slug$, this.tentarDeNovo$.pipe(startWith(undefined))]).pipe(
      switchMap(([slug]) =>
        this.api.detalharRecurso(slug).pipe(
          map((recurso): EstadoDoDetalhe => ({ tipo: 'pronto', recurso })),
          catchError((falha: FalhaDaApi) => of(classificarFalha(falha))),
          startWith(CARREGANDO),
        ),
      ),
    );
  }
}
