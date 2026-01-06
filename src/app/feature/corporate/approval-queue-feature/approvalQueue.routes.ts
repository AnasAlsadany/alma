import { Routes } from '@angular/router';

export const approvalQueueRoutes: Routes = [
  { path: '', redirectTo: 'home', pathMatch: 'full' },
  {
    path: 'home',
    loadComponent: () => import('./sections/approval-queue-main/approval-queue-main.component').then(m => m.ApprovalQueueMainComponent),
    title: 'Approval Queue',
    children: [
      { path: '', redirectTo: 'new-trip', pathMatch: 'full' },
      { path: 'new-trip', loadComponent: () => import('./sections/approval-queue-main/new-trip/new-trip.component').then(m => m.NewTripComponent), title: 'New Trip' },
      { path: 'existing-trip', loadComponent: () => import('./sections/approval-queue-main/existing-trip/existing-trip.component').then(m => m.ExistingTripComponent), title: 'Existing Trip' },
      { path: 'cancelled', loadComponent: () => import('./sections/approval-queue-main/cancelled-trip/cancelled-trip.component').then(m => m.CancelledTripComponent), title: 'Cancelled' },
    ],
  },
  {
    path: 'details/:id',
    loadComponent: () => import('./sections/approcal-queue-details/approcal-queue-details.component').then(m => m.ApprocalQueueDetailsComponent),
    title: 'Approval Queue Details',
  },
  {
    path: 'canceled-booking-details/:id',
    loadComponent: () => import('./sections/canceled-booking-details/canceled-booking-details.component').then(m => m.CanceledBookingDetailsComponent),
    title: 'Canceled Booking Details',
  },
  {
    path: 'review-booking-details/:id',
    loadComponent: () => import('./sections/review-booking-details/review-booking-details.component').then(m => m.ReviewBookingDetailsComponent),
    title: 'Review Booking Details',
  },
  {
    path: 'complete-booking-details/:id',
    loadComponent: () => import('./sections/complete-bookings/complete-bookings.component').then(m => m.CompleteBookingsComponent),
    title: 'Complete Bookings',
  },

];
