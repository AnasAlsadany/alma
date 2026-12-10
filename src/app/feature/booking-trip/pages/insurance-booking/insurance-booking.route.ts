import { Routes } from '@angular/router';

export const INSURANCE_BOOKING_ROUTES: Routes = [
  {
    path: '',
    redirectTo: 'list',
    pathMatch: 'full',
  },
  {
    path: 'list',
    loadComponent: () =>
      import('./pages/insurance-list/insurance-list.component').then(
        (m) => m.InsuranceListComponent
      ),
    title: 'Insurance List',
  },
  {
    path: 'details/:id',
    loadComponent: () =>
      import('./pages/insurance-details/insurance-details.component').then(
        (m) => m.InsuranceDetailsComponent
      ),
    title: 'Insurance Details',
  },
  {
    path: 'complete-booking/:id',
    loadComponent: () =>
      import('./pages/complete-insurance-booking/complete-insurance-booking.component').then(
        (m) => m.CompleteInsuranceBookingComponent
      ),
    title: 'Complete Insurance Booking',
  },
  {
    path: 'review-booking-payment/:id',
    loadComponent: () =>
      import('./pages/review-insurance-booking-payment/review-insurance-booking-payment.component').then(
        (m) => m.ReviewInsuranceBookingPaymentComponent
      ),
    title: 'Review Insurance Booking & Payment',
  },
];
