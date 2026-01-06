import { Routes } from '@angular/router';

export const sosRoutes: Routes = [
  {
    path: 'sos',
    loadComponent: () => import('./sos-page.component').then(m => m.SosPageComponent),
    title: 'SOS',
  },
  {
    path: 'view-sos-request/:id',
    loadComponent: () => import('../../feature/sos-feature/detail-sos/detail-sos.component').then(m => m.DetailSosComponent),
    title: 'View SOS Request',
  },
];
