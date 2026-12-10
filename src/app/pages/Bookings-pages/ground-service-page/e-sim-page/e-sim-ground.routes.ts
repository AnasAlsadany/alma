import { Routes } from '@angular/router';

export const ESIM_GROUND_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('../../../../feature/bookings/ground-service/esim-ground-service-feature/esim-ground-service-feature.component').then(
        (m) => m.EsimGroundServiceFeatureComponent
      ),
    title: 'eSIM',
  },
  {
    path: 'details/:id',
    loadComponent: () =>
      import('../../../../feature/bookings/ground-service/esim-ground-service-feature/esim-ground-details/esim-ground-details.component').then(
        (m) => m.EsimGroundDetailsComponent
      ),
    title: 'eSIM Details',
  },
  {
    path: 'invoice/:id',
    loadComponent: () =>
      import('../../../../feature/bookings/ground-service/esim-ground-service-feature/esim-invoice/esim-invoice.component').then(
        (m) => m.EsimInvoiceComponent
      ),
    title: 'eSIM Invoice',
  },
];
