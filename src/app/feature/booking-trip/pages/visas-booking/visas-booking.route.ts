import { Routes } from '@angular/router';

export const VISAS_BOOKING_ROUTES: Routes = [
  {
    path: 'list',
    loadComponent: () =>
      import('./pages/visa-list/visa-list.component').then(
        (m) => m.VisaListComponent,
      ),
    title: 'Visa List',
  },
  {
    path: 'details/:id',
    loadComponent: () =>
      import('./pages/visa-details/visa-details.component').then(
        (m) => m.VisaDetailsComponent,
      ),
    title: 'Visa Details',
  },
  {
    path: 'complete-booking/:id',
    loadComponent: () =>
      import('./pages/complete-booking/complete-booking.component').then(
        (m) => m.CompleteBookingComponent,
      ),
    title: 'Complete Booking',
  },
  {
    path: 'review-booking/:id',
    loadComponent: () =>
      import('./pages/review-booking/review-booking.component').then(
        (m) => m.ReviewBookingComponent,
      ),
    title: 'Review Booking',
  },
  {
    path: 'payment-booking/:id',
    loadComponent: () =>
      import('./pages/payment-booking/payment-booking.component').then(
        (m) => m.PaymentBookingComponent,
      ),
    title: 'Payment Booking',
  },
];
