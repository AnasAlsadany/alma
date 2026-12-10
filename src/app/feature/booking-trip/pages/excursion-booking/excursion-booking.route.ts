import { Routes } from '@angular/router';

export const EXCURSION_BOOKING_ROUTES: Routes = [
  {
    path: '',
    redirectTo: 'list',
    pathMatch: 'full'
  },
  {
    path: 'list',
    loadComponent: () =>
      import(
        './pages/excursion-list/excursion-list-page.component'
      ).then((m) => m.ExcursionListPageComponent),
    title: 'Excursion List',
  },
  {
    path: 'list/:type',
    loadComponent: () =>
      import(
        './pages/excursion-list/excursion-list-page.component'
      ).then((m) => m.ExcursionListPageComponent),
    title: 'Excursion List',
  },
  {
    path: 'explore-map',
    loadComponent: () =>
      import(
        './components/explore-excursion-map/explore-excursion-map.component'
      ).then((m) => m.ExploreExcursionMapComponent),
    title: 'Explore Excursion Map',
  },
  {
    path: 'details-booking/:id/seat-meal',
    loadComponent: () =>
      import(
        './pages/excursion-movie-seat-meal/excursion-movie-seat-meal.component'
      ).then((m) => m.ExcursionMovieSeatMealComponent),
    title: 'Seat & Meal',
  },
  {
    path: 'details-booking/:id',
    loadComponent: () =>
      import(
        './pages/excursion-details-booking/excursion-details-booking.component'
      ).then((m) => m.ExcursionDetailsBookingComponent),
    title: 'Excursion Trip Details',
  },
  {
    path: 'complete-booking/:id',
    loadComponent: () =>
      import(
        './pages/complete-excursion-booking/complete-excursion-booking.component'
      ).then((m) => m.CompleteExcursionBookingComponent),
    title: 'Complete Excursion Booking',
  },
  {
    path: 'review-booking-payment/:id',
    loadComponent: () =>
      import(
        './pages/review-excursion-booking-payment/review-excursion-booking-payment.component'
      ).then((m) => m.ReviewExcursionBookingPaymentComponent),
    title: 'Review Excursion Booking',
  },
  {
    path: 'details/:id/showtimes',
    loadComponent: () =>
      import(
        './pages/excursion-movie-showtimes/excursion-movie-showtime-page.component'
      ).then((m) => m.ExcursionMovieShowtimePageComponent),
    title: 'Movie Showtimes',
  },
  {
    path: 'details/:id',
    loadComponent: () =>
      import(
        './pages/excursion-detail/excursion-detail.component'
      ).then((m) => m.ExcursionDetailComponent),
    title: 'Excursion Detail',
  },
  {
    path: 'details',
    loadComponent: () =>
      import(
        './pages/excursion-details-shell/excursion-booking-details.component'
      ).then((m) => m.ExcursionBookingDetailsComponent),
    title: 'Excursion Booking Details',
  },
];
