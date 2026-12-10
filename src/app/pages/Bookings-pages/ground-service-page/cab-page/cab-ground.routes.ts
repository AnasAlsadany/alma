import { Routes } from '@angular/router';

export const CAB_GROUND_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('../../../../feature/bookings/ground-service/cab-ground-service-feature/cab-ground-service-feature.component').then(
        (m) => m.CabGroundServiceFeatureComponent
      ),
    title: 'Cab',
  },
  {
    path: 'details/:id',
    loadComponent: () =>
      import('../../../../feature/bookings/ground-service/cab-ground-service-feature/cab-ground-details/cab-ground-details.component').then(
        (m) => m.CabGroundDetailsComponent
      ),
    title: 'Cab Details',
  },
  {
    path: 'invoice/:id',
    loadComponent: () =>
      import('../../../../feature/bookings/ground-service/cab-ground-service-feature/cab-invoice/cab-invoice.component').then(
        (m) => m.CabInvoiceComponent
      ),
    title: 'Cab Invoice',
  },
];
