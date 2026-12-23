import { Routes } from '@angular/router';
import { Alerts } from './alerts/alerts';
import { WorkOrder } from './work-order/work-order';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
  {
    path: 'dashboard',
    title: 'Dashboard',
    data: { icon: 'dashboard' },
    loadComponent: () => import('./dashboard/dashboard').then((m) => m.Dashboard),
  },
  { path: 'work-orders', title: 'Work Orders', data: { icon: 'list_alt' }, component: WorkOrder },
  { path: 'alerts', title: 'Alerts', data: { icon: 'notifications' }, component: Alerts },
];
