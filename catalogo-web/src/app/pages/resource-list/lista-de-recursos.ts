import { LiveAnnouncer } from '@angular/cdk/a11y';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  afterRenderEffect,
  computed,
  effect,
  inject,
  untracked,
  viewChild,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, ParamMap, Params, Router, RouterLink } from '@angular/router';
import {
  Observable,
  Subject,
  catchError,
  combineLatest,
  distinctUntilChanged,
  map,
  of,
  startWith,
  switchMap,
} from 'rxjs';
import { CatalogoApi } from '../../core/api/catalogo-api';
import { FormatoResumo, Lista, Pagina, Recurso, TemaResumo } from '../../core/api/modelos';
import { FalhaDaApi } from '../../core/api/problema';
import { ATRIBUTO_DO_CARD, RetornoALista } from '../../core/navigation/retorno-a-lista';
import { AvisoDeErro } from '../../shared/feedback/aviso-de-erro';
import {
  descreverFiltros,
  descreverResultado,
} from '../../shared/formatting/contagem-de-resultados';
import { formatarFaixaEtaria } from '../../shared/formatting/faixa-etaria';

export const RECURSOS_POR_PAGINA = 12;
export const MENSAGEM_DE_CARREGAMENTO = 'Carregando recursos...';

interface Opcoes<T> {
  readonly itens: T[];
  readonly falhou: boolean;
}

interface Consulta {
  readonly q: string;
  readonly tema: string;
  readonly formato: string;
  readonly page: number;
}

type EstadoDaLista =
  | { readonly tipo: 'carregando' }
  | { readonly tipo: 'pronto'; readonly pagina: Pagina<Recurso> }
  | { readonly tipo: 'filtro-invalido'; readonly mensagens: string[] }
  | { readonly tipo: 'erro'; readonly semConexao: boolean };

type Acao = 'paginar' | 'tentar';

const CARREGANDO: EstadoDaLista = { tipo: 'carregando' };
const ESQUELETOS = [1, 2, 3, 4, 5, 6];

function carregarOpcoes<T>(lista$: Observable<Lista<T>>): Observable<Opcoes<T>> {
  return lista$.pipe(
    map((resposta): Opcoes<T> => ({ itens: resposta.data, falhou: false })),
    catchError(() => of<Opcoes<T>>({ itens: [], falhou: true })),
  );
}

function lerConsulta(parametros: ParamMap): Consulta {
  const pagina = Number(parametros.get('page'));
  return {
    q: (parametros.get('q') ?? '').trim(),
    tema: parametros.get('tema') ?? '',
    formato: parametros.get('formato') ?? '',
    page: Number.isInteger(pagina) && pagina >= 1 ? pagina : 1,
  };
}

function mesmaConsulta(a: Consulta, b: Consulta): boolean {
  return a.q === b.q && a.tema === b.tema && a.formato === b.formato && a.page === b.page;
}

function classificarFalha(falha: FalhaDaApi): EstadoDaLista {
  if (falha.tipo === 'problema' && falha.problema.status === 400) {
    const mensagens = (falha.problema.erros ?? []).flatMap((erro) => erro.mensagens);
    return { tipo: 'filtro-invalido', mensagens };
  }
  return { tipo: 'erro', semConexao: falha.tipo === 'rede' };
}

function prefereMenosMovimento(): boolean {
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
}

@Component({
  selector: 'app-lista-de-recursos',
  imports: [ReactiveFormsModule, RouterLink, AvisoDeErro],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './lista-de-recursos.html',
})
export class ListaDeRecursos {
  private readonly api = inject(CatalogoApi);
  private readonly rota = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly anunciador = inject(LiveAnnouncer);
  private readonly retorno = inject(RetornoALista);

  protected readonly atributoDoCard = ATRIBUTO_DO_CARD;
  protected readonly formatarFaixaEtaria = formatarFaixaEtaria;
  protected readonly esqueletos = ESQUELETOS;
  protected readonly mensagemDeCarregamento = MENSAGEM_DE_CARREGAMENTO;

  private readonly lista = viewChild<ElementRef<HTMLElement>>('lista');
  private readonly resultado = viewChild<ElementRef<HTMLElement>>('resultado');
  private readonly busca = viewChild.required<ElementRef<HTMLInputElement>>('busca');

  private readonly tentarDeNovo$ = new Subject<void>();
  private acao: Acao | null = null;
  private rolarAoResultado = false;
  private primeiraResposta = true;

  protected readonly filtros = new FormGroup({
    q: new FormControl('', { nonNullable: true }),
    tema: new FormControl('', { nonNullable: true }),
    formato: new FormControl('', { nonNullable: true }),
  });

  private readonly consulta$ = this.rota.queryParamMap.pipe(
    map(lerConsulta),
    distinctUntilChanged(mesmaConsulta),
  );
  protected readonly consulta = toSignal(this.consulta$, { requireSync: true });

  protected readonly temas = toSignal(carregarOpcoes<TemaResumo>(this.api.listarTemas()), {
    initialValue: { itens: [], falhou: false },
  });

  protected readonly formatos = toSignal(carregarOpcoes<FormatoResumo>(this.api.listarFormatos()), {
    initialValue: { itens: [], falhou: false },
  });

  protected readonly estado = toSignal(this.carregarEstado(), { initialValue: CARREGANDO });

  protected readonly temFiltroAtivo = computed(() => {
    const { q, tema, formato } = this.consulta();
    return q !== '' || tema !== '' || formato !== '';
  });

  protected readonly pagina = computed(() => {
    const estado = this.estado();
    return estado.tipo === 'pronto' ? estado.pagina : null;
  });

  protected readonly semConexao = computed(() => {
    const estado = this.estado();
    return estado.tipo === 'erro' && estado.semConexao;
  });

  protected readonly mensagensDoFiltro = computed(() => {
    const estado = this.estado();
    return estado.tipo === 'filtro-invalido' ? estado.mensagens : [];
  });

  private readonly filtrosDescritos = computed(() => {
    const { q, tema, formato } = this.consulta();
    return {
      busca: q,
      tema: tema && (this.temas().itens.find((item) => item.slug === tema)?.nome ?? tema),
      formato:
        formato && (this.formatos().itens.find((item) => item.slug === formato)?.nome ?? formato),
    };
  });

  protected readonly contagem = computed(() => {
    const pagina = this.pagina();
    return pagina ? descreverResultado(pagina.meta.total, this.filtrosDescritos()) : '';
  });

  protected readonly explicacaoDoVazio = computed(() => {
    const filtros = descreverFiltros(this.filtrosDescritos());
    return filtros ? `Não achamos recursos ${filtros}.` : 'O catálogo ainda não tem recursos.';
  });

  constructor() {
    effect(() => {
      const { q, tema, formato } = this.consulta();
      this.filtros.setValue({ q, tema, formato });
    });

    effect(() => {
      if (this.estado().tipo !== 'carregando') {
        untracked(() => this.retorno.lembrarLista(this.router.url));
      }
    });

    afterRenderEffect(() => {
      const estado = this.estado();
      untracked(() => this.aposRenderizar(estado));
    });
  }

  protected aplicarFiltros(): void {
    const { q, tema, formato } = this.filtros.getRawValue();
    this.navegar({ q: q.trim(), tema, formato });
  }

  protected limparFiltros(): void {
    this.filtros.setValue({ q: '', tema: '', formato: '' });
    this.busca().nativeElement.focus();
    this.navegar({});
  }

  protected paginar(): void {
    this.acao = 'paginar';
    this.rolarAoResultado = true;
  }

  protected tentarDeNovo(): void {
    this.acao = 'tentar';
    this.tentarDeNovo$.next();
  }

  protected parametrosDaPagina(numero: number): Params {
    return { page: numero > 1 ? numero : null };
  }

  private navegar(parametros: Record<string, string>): void {
    const queryParams = Object.fromEntries(
      Object.entries(parametros).filter(([, valor]) => valor !== ''),
    );
    const destino = this.router.createUrlTree([], { relativeTo: this.rota, queryParams });
    if (this.router.serializeUrl(destino) === this.router.url) {
      this.anunciarResultado();
      return;
    }
    void this.router.navigateByUrl(destino);
  }

  private aposRenderizar(estado: EstadoDaLista): void {
    const acao = this.acao;

    if (acao === 'paginar' || acao === 'tentar') this.focarResultado();

    if (estado.tipo === 'carregando') {
      if (acao === null && !this.primeiraResposta) {
        void this.anunciador.announce(MENSAGEM_DE_CARREGAMENTO, 'polite');
      }
      return;
    }
    this.acao = null;

    const primeiraResposta = this.primeiraResposta;
    this.primeiraResposta = false;
    if (estado.tipo !== 'pronto') return;

    const lista = this.lista()?.nativeElement;
    if (lista) this.retorno.devolverFoco(lista);

    if (!primeiraResposta) this.anunciarResultado();
  }

  private focarResultado(): void {
    const resultado = this.resultado()?.nativeElement;
    if (!resultado) return;
    resultado.focus({ preventScroll: true });
    if (this.rolarAoResultado) {
      this.rolarAoResultado = false;
      resultado.scrollIntoView?.({
        behavior: prefereMenosMovimento() ? 'auto' : 'smooth',
        block: 'start',
      });
    }
  }

  private anunciarResultado(): void {
    const pagina = this.pagina();
    if (!pagina) return;
    const { page, totalPages } = pagina.meta;
    const sufixo = totalPages > 1 ? `, página ${page} de ${totalPages}` : '';
    void this.anunciador.announce(`${this.contagem()}${sufixo}.`, 'polite');
  }

  private carregarEstado(): Observable<EstadoDaLista> {
    return combineLatest([this.consulta$, this.tentarDeNovo$.pipe(startWith(undefined))]).pipe(
      switchMap(([consulta]) =>
        this.api
          .listarRecursos({
            q: consulta.q,
            tema: consulta.tema,
            formato: consulta.formato,
            page: consulta.page,
            limit: RECURSOS_POR_PAGINA,
          })
          .pipe(
            map((pagina): EstadoDaLista => ({ tipo: 'pronto', pagina })),
            catchError((falha: FalhaDaApi) => of(classificarFalha(falha))),
            startWith(CARREGANDO),
          ),
      ),
    );
  }
}
