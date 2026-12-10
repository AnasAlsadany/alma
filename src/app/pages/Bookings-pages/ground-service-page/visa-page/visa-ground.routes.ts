import { Routes } from '@angular/router';

export const VISA_GROUND_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('../../../../feature/bookings/ground-service/visa-ground-service-feature/visa-ground-service-feature.component').then(
        (m) => m.VisaGroundServiceFeatureComponent
      ),
    title: 'Visa',
  },
  {
    path: 'details/:id',
    loadComponent: () =>
      import('../../../../feature/bookings/ground-service/visa-ground-service-feature/visa-ground-details/visa-ground-details.component').then(
        (m) => m.VisaGroundDetailsComponent
      ),
    title: 'Visa Details Ground Service',
  },
  {
    path: 'invoice/:id',
    loadComponent: () =>
      import('../../../../feature/bookings/ground-service/visa-ground-service-feature/visa-invoice/visa-invoice.component').then(
        (m) => m.VisaInvoiceComponent
      ),
    title: 'Visa Invoice',
  },
];
