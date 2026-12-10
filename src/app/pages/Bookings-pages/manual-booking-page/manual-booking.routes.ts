import { Routes } from "@angular/router";

export const MANUAL_BOOKING_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./manual-booking-page.component').then(m => m.ManualBookingPageComponent),
    title: 'Manual Booking',
  },
  {
    path: 'existing',
    loadComponent: () => import('../../../feature/bookings/manual-booking-feature/existing-trip-manual/existing-trip-manual.component').then(m => m.ExistingTripManualComponent),
    title: 'Existing Trip',
  },
  {
    path: 'preview',
    loadComponent: () => import('../../../feature/bookings/manual-booking-feature/preview-trip-manual/preview-trip-manual.component').then(m => m.PreviewTripManualComponent),
    title: 'Preview Trip',
  },
  {
    path: 'view',
    loadComponent: () => import('../../../feature/bookings/manual-booking-feature/view-trip-manual/view-trip-manual.component').then(m => m.ViewTripManualComponent),
    title: 'View Trip',
  },
];
