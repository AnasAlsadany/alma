import { Routes } from '@angular/router';

export const CRUISE_GROUND_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('../../../../feature/bookings/ground-service/cruise-ground-service-feature/cruise-ground-service-feature.component').then(
        (m) => m.CruiseGroundServiceFeatureComponent
      ),
    title: 'Cruise',
  },
  {
    path: 'details/:id',
    loadComponent: () =>
      import('../../../../feature/bookings/ground-service/cruise-ground-service-feature/cruise-ground-details/cruise-ground-details.component').then(
        (m) => m.CruiseGroundDetailsComponent
      ),
    title: 'Cruise Details Ground Service',
  },
  {
    path: 'invoice/:id',
    loadComponent: () =>
      import('../../../../feature/bookings/ground-service/cruise-ground-service-feature/cruise-invoice/cruise-invoice.component').then(
        (m) => m.CruiseInvoiceComponent
      ),
    title: 'Cruise Invoice',
  },
];
