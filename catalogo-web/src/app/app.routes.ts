import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    title: 'Encontre recursos',
    loadComponent: () =>
      import('./pages/resource-list/lista-de-recursos').then((m) => m.ListaDeRecursos),
  },
  {
    path: 'recursos/:slug',
    title: 'Carregando recurso',
    loadComponent: () =>
      import('./pages/resource-detail/detalhe-do-recurso').then((m) => m.DetalheDoRecurso),
  },
  {
    path: '**',
    title: 'Página não encontrada',
    loadComponent: () =>
      import('./pages/not-found/pagina-nao-encontrada').then((m) => m.PaginaNaoEncontrada),
  },
];
