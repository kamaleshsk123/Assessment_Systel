import { Routes } from '@angular/router';
import { Alerts } from './alerts/alerts';
import { Dashboard } from './dashboard/dashboard';
import { WorkOrder } from './work-order/work-order';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
  { path: 'dashboard', title: 'Dashboard', data: { icon: 'dashboard' }, component: Dashboard },
  { path: 'work-orders', title: 'Work Orders', data: { icon: 'list_alt' }, component: WorkOrder },
  { path: 'alerts', title: 'Alerts', data: { icon: 'notifications' }, component: Alerts },
];
