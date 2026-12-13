import { Routes } from '@angular/router';

export const ESIM_BOOKING_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('../../components/home-search/esim-search-tab/esim-search-tab.component').then(m => m.EsimSearchTabComponent)
  },
  {
    path: 'list',
    loadComponent: () => import('./pages/esim-listing/esim-listing.component').then(m => m.EsimListingComponent)
  },
  {
    path: 'details/:countryCode',
    loadComponent: () => import('./pages/esim-details/esim-details.component').then(m => m.EsimDetailsComponent)
  },
  {
    path: 'details-booking/:id',
    loadComponent: () => import('./pages/esim-details-booking/esim-details-booking.component').then(m => m.EsimDetailsBookingComponent),
    title: 'eSIM Details'
  },
  {
    path: 'complete-booking/:id',
    loadComponent: () => import('./pages/esim-booking/components/esim-complete-booking/esim-complete-booking.component').then(m => m.EsimCompleteBookingComponent),
    title: 'Complete eSIM Booking'
  },
  {
    path: 'order-success/:id',
    loadComponent: () => import('./pages/esim-order-success/esim-order-success.component').then(m => m.EsimOrderSuccessComponent),
    title: 'eSIM Order Success'
  },
  {
    path: 'review-booking-payment/:id',
    loadComponent: () => import('./pages/esim-booking/components/esim-review-booking-payment/esim-review-booking-payment.component').then(m => m.EsimReviewBookingPaymentComponent),
    title: 'Review eSIM Booking'
  }
];
