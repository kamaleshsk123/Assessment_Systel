import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  {
    path: 'dashboard',
    renderMode: RenderMode.Client,
  },
  {
    path: 'work-orders',
    renderMode: RenderMode.Client,
  },
  {
    path: 'work-orders/:id',
    renderMode: RenderMode.Client,
  },
  {
    path: 'alerts',
    renderMode: RenderMode.Client,
  },
  {
    path: '**',
    renderMode: RenderMode.Client,
  },
];
