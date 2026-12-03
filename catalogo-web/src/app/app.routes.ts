import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    title: 'Encontre recursos',
    loadComponent: () => import('./pages/home/pagina-inicial').then((m) => m.PaginaInicial),
  },
  { path: '**', redirectTo: '' },
];
