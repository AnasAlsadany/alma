import { Routes } from '@angular/router';

export const HOLIDAY_BOOKING_ROUTES: Routes = [
  {
    path: 'list',
    loadComponent: () =>
      import('./pages/holiday-list/holiday-list.component').then(
        (m) => m.HolidayListComponent
      ),
      title: 'Holiday List',
  },
  {
    path: 'details/:id',
    loadComponent: () =>
      import('./pages/holiday-details/holiday-details.component').then(
        (m) => m.HolidayDetailsComponent
      ),
      title: 'Holiday Details',
  },


  {
    path: 'details-booking/:id',
    loadComponent: () =>
      import('./pages/holiday-booking-details/holiday-booking-details.component').then(
        (m) => m.HolidayBookingDetailsComponent
      ),
      title: 'Holiday Booking Details',
  },
  {
    path: 'complete-booking/:id',
    loadComponent: () =>
      import('./pages/complete-holiday-booking/complete-holiday-booking.component').then(
        (m) => m.CompleteHolidayBookingComponent
      ),
      title: 'Complete Holiday Booking',
  },
  {
    path: 'review-booking-payment/:id',
    loadComponent: () =>
      import('./pages/review-holiday-booking-payment/review-holiday-booking-payment.component').then(
        (m) => m.ReviewHolidayBookingPaymentComponent
      ),
      title: 'Review Holiday Booking Payment',
  },
];
