import { Routes } from '@angular/router';

export const HOLIDAY_GROUND_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('../../../../feature/bookings/ground-service/holiday-ground-service-feature/holiday-ground-service-feature.component').then(
        (m) => m.HolidayGroundServiceFeatureComponent
      ),
    title: 'Holiday',
  },
  {
    path: 'details/:id',
    loadComponent: () =>
      import('../../../../feature/bookings/ground-service/holiday-ground-service-feature/holiday-ground-details/holiday-ground-details.component').then(
        (m) => m.HolidayGroundDetailsComponent
      ),
    title: 'Holiday Details Ground Service',
  },
  {
    path: 'invoice/:id',
    loadComponent: () =>
      import('../../../../feature/bookings/ground-service/holiday-ground-service-feature/holiday-invoice/holiday-invoice.component').then(
        (m) => m.HolidayInvoiceComponent
      ),
    title: 'Holiday Invoice',
  },
];
