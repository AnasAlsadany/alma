import { Routes } from '@angular/router';

export const CORPORATE_ROUTES: Routes = [
  {
    path: ':id',
    loadComponent: () =>
      import('./pages/corporate-details-page/corporate-details-page.component').then(
        (m) => m.CorporateDetailsPageComponent
      ),
    title: 'Corporate Details',
  },
];
