import { Routes } from '@angular/router';

export const INSURANCE_GROUND_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('../../../../feature/bookings/ground-service/insurance-ground-service-feature/insurance-ground-service-feature.component').then(
        (m) => m.InsuranceGroundServiceFeatureComponent
      ),
    title: 'Insurance',
  },
  {
    path: 'details/:id',
    loadComponent: () =>
      import('../../../../feature/bookings/ground-service/insurance-ground-service-feature/insurance-ground-details/insurance-ground-details.component').then(
        (m) => m.InsuranceGroundDetailsComponent
      ),
    title: 'Insurance Details Ground Service',
  },
  {
    path: 'invoice/:id',
    loadComponent: () =>
      import('../../../../feature/bookings/ground-service/insurance-ground-service-feature/insurance-invoice/insurance-invoice.component').then(
        (m) => m.InsuranceInvoiceComponent
      ),
    title: 'Insurance Invoice',
  },
];
