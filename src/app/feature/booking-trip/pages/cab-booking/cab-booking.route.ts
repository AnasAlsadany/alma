import { Routes } from '@angular/router';

export const CAB_BOOKING_ROUTES: Routes = [
  {
    path: 'list',
    loadComponent: () =>
      import('./pages/cab-list/cab-list.component').then(
        (m) => m.CabListComponent
      ),
      title: 'Cab List',
  },
  {
    path: 'details/:id',
    loadComponent: () =>
      import('./pages/cab-details-booking/cab-details-booking.component').then(
        (m) => m.CabDetailsBookingComponent
      ),
      title: 'Hotel Details',
  },
  // {
  //   path: 'explore-map',
  //   loadComponent: () =>
  //     import('./pages/explore-hotel-map/explore-hotel-map.component').then(
  //       (m) => m.ExploreHotelMapComponent
  //     ),
  //     title: 'Explore Map',
  // },
  // {
  //   path: 'images/:id',
  //   loadComponent: () =>
  //     import('./pages/hottels-rooms-images/hottels-rooms-images.component').then(
  //       (m) => m.HottelsRoomsImagesComponent
  //     ),
  //     title: 'Hotel Images',
  // },
  // {
  //   path: 'details-booking/:id',
  //   loadComponent: () =>
  //     import('./pages/complete-cab-booking/complete-cab-booking.component').then(
  //       (m) => m.CompleteCabBookingComponent
  //     ),
  //     title: 'Complete Cab Booking',
  // },
  {
    path: 'complete-booking/:id',
    loadComponent: () =>
      import('./pages/complete-cab-booking/complete-cab-booking.component').then(
        (m) => m.CompleteCabBookingComponent
      ),
      title: 'Complete Cab Booking',
  },
  {
    path: 'review-booking-payment/:id',
    loadComponent: () =>
      import('./pages/review-cab-payment/review-cab-payment.component').then(
        (m) => m.ReviewCabPaymentComponent
      ),
      title: 'Review Cab Booking Payment',
  },
];
