import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    title: 'Encontre recursos',
    loadComponent: () => import('./pages/home/pagina-inicial').then((m) => m.PaginaInicial),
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
