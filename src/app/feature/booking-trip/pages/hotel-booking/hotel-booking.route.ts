import { HotelsListComponent } from './pages/hotels-list/hotels-list.component';
import { Routes } from '@angular/router';

export const HOTEL_BOOKING_ROUTES: Routes = [
  {
    path: 'list',
    loadComponent: () =>
      import('./pages/hotels-list/hotels-list.component').then(
        (m) => m.HotelsListComponent
      ),
      title: 'Hotels List',
  },
  {
    path: 'details/:id',
    loadComponent: () =>
      import('./pages/hotel-details/hotel-details.component').then(
        (m) => m.HotelDetailsComponent
      ),
      title: 'Hotel Details',
  },
  {
    path: 'explore-map',
    loadComponent: () =>
      import('./pages/hotels-list/components/explore-hotel-map/explore-hotel-map.component').then(
        (m) => m.ExploreHotelMapComponent
      ),
      title: 'Explore Map',
  },
  {
    path: 'images/:id',
    loadComponent: () =>
      import('./pages/hotel-details-booking/components/hottels-rooms-images/hottels-rooms-images.component').then(
        (m) => m.HottelsRoomsImagesComponent
      ),
      title: 'Hotel Images',
  },
  {
    path: 'details-booking/:id/rooms/:room_id',
    loadComponent: () =>
      import('./pages/hotel-details-booking/hotel-details-booking.component').then(
        (m) => m.HotelDetailsBookingComponent
      ),
      title: 'Hotel Room Details Booking',
  },
  {
    path: 'details-booking/:id',
    loadComponent: () =>
      import('./pages/hotel-details-booking/hotel-details-booking.component').then(
        (m) => m.HotelDetailsBookingComponent
      ),
      title: 'Hotel Details Booking',
  },
  {
    path: 'complete-booking/:id',
    loadComponent: () =>
      import('./pages/hotel-details-booking/components/complete-hotel-booking/complete-hotel-booking.component').then(
        (m) => m.CompleteHotelBookingComponent
      ),
      title: 'Complete Hotel Booking',
  },
  {
    path: 'review-booking-payment/:id',
    loadComponent: () =>
      import('./pages/hotel-details-booking/components/review-hotel-booking-payment/review-hotel-booking-payment.component').then(
        (m) => m.ReviewHotelBookingPaymentComponent
      ),
      title: 'Review Hotel Booking Payment',
  },
];
