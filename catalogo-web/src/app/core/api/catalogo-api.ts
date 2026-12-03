import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, throwError } from 'rxjs';
import { FiltrosDeRecursos, FormatoResumo, Lista, Pagina, Recurso, TemaResumo } from './modelos';
import { converterFalha } from './problema';
import { URL_BASE_DA_API } from './url-base-da-api';

@Injectable({ providedIn: 'root' })
export class CatalogoApi {
  private readonly http = inject(HttpClient);
  private readonly urlBase = inject(URL_BASE_DA_API);

  listarRecursos(filtros: FiltrosDeRecursos = {}): Observable<Pagina<Recurso>> {
    return this.http
      .get<Pagina<Recurso>>(`${this.urlBase}/recursos`, { params: montarParametros(filtros) })
      .pipe(catchError(converterErro));
  }

  detalharRecurso(slug: string): Observable<Recurso> {
    return this.http
      .get<Recurso>(`${this.urlBase}/recursos/${encodeURIComponent(slug)}`)
      .pipe(catchError(converterErro));
  }

  listarTemas(): Observable<Lista<TemaResumo>> {
    return this.http.get<Lista<TemaResumo>>(`${this.urlBase}/temas`).pipe(catchError(converterErro));
  }

  listarFormatos(): Observable<Lista<FormatoResumo>> {
    return this.http.get<Lista<FormatoResumo>>(`${this.urlBase}/formatos`).pipe(catchError(converterErro));
  }
}

function montarParametros(filtros: FiltrosDeRecursos): HttpParams {
  let parametros = new HttpParams();
  for (const [nome, valor] of Object.entries(filtros)) {
    if (valor === undefined || valor === null) continue;
    const texto = String(valor).trim();
    if (texto !== '') parametros = parametros.set(nome, texto);
  }
  return parametros;
}

function converterErro(erro: unknown): Observable<never> {
  if (erro instanceof HttpErrorResponse) return throwError(() => converterFalha(erro));
  return throwError(() => erro);
}
