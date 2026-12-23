import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
  {
    path: 'dashboard',
    title: 'Dashboard',
    loadComponent: () => import('./dashboard/dashboard').then((m) => m.Dashboard),
  },
  {
    path: 'work-orders',
    title: 'Work Orders',
    loadComponent: () => import('./work-order/work-order').then((m) => m.WorkOrder),
  },
  {
    path: 'work-orders/:id',
    title: 'Work Orders',
    loadComponent: () =>
      import('./single-work-order/single-work-order').then((m) => m.SingleWorkOrder),
  },
  {
    path: 'alerts',
    title: 'Alerts',
    loadComponent: () => import('./alerts/alerts').then((m) => m.Alerts),
  },
  {
    path: '**',
    title: 'Page not found',
    loadComponent: () => import('./not-found/not-found').then((m) => m.NotFound),
  },
];
