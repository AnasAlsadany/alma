import { Routes } from '@angular/router';
import { BookingContext } from './context/booking-context.service';

export const BOOKING_TRIP_ROUTES: Routes = [
  {
    path: '',
    providers: [BookingContext],
    loadComponent: () =>
      import('./booking-trip').then((m) => m.BookingTripComponent),
    children: [
      {
        path: '',
        redirectTo: 'flight',
        pathMatch: 'full'
      },
      {
        path: 'flight',
        loadComponent: () =>
          import('./components/home-search/flights-search-tab/flights-search-tab.component').then(
            (m) => m.FlightsSearchTabComponent
          ),
      },
      {
        path: 'hotel',
        loadComponent: () =>
          import('./components/home-search/hotels-search-tab/hotels-search-tab.component').then(
            (m) => m.HotelsSearchTabComponent
          ),
      },
      {
        path: 'cab',
        loadComponent: () =>
          import('./components/home-search/cabs-search-tab/cabs-search-tab.component').then(
            (m) => m.CabsSearchTabComponent
          ),
      },
      {
        path: 'train',
        loadComponent: () =>
          import('./components/home-search/trains-search-tab/trains-search-tab.component').then(
            (m) => m.TrainsSearchTabComponent
          ),
      },
      {
        path: 'cruise',
        loadComponent: () =>
          import('./components/home-search/curises-search-tab/curises-search-tab.component').then(
            (m) => m.CurisesSearchTabComponent
          ),
      },
      {
        path: 'holiday',
        loadComponent: () =>
          import('./components/home-search/holidays-search-tab/holidays-search-tab.component').then(
            (m) => m.HolidaysSearchTabComponent
          ),
      },
      {
        path: 'visa',
        loadComponent: () =>
          import('./components/home-search/visas-search-tab/visas-search-tab.component').then(
            (m) => m.VisasSearchTabComponent
          ),
      },
      {
        path: 'concierge',
        loadComponent: () =>
          import('./components/home-search/concierge-search-tab/concierge-search-tab.component').then(
            (m) => m.ConciergeSearchTabComponent
          ),
      },
      {
        path: 'esim',
        loadComponent: () =>
          import('./components/home-search/esim-search-tab/esim-search-tab.component').then(
            (m) => m.EsimSearchTabComponent
          ),
      },
      {
        path: 'excursion',
        loadComponent: () =>
          import('./components/home-search/excursion-search-tab/excursion-search-tab.component').then(
            (m) => m.ExcursionSearchTabComponent
          ),
      },
      {
        path: 'flights',
        loadChildren: () =>
          import('./pages/flight-bookings/flight-booking.route').then(
            (m) => m.FLIGHT_BOOKING_ROUTES
          ),
      },
      {
        path: 'hotels',
        loadChildren: () =>
          import('./pages/hotel-booking/hotel-booking.route').then(
            (m) => m.HOTEL_BOOKING_ROUTES
          ),
        title: 'Hotel Booking',
      },
      {
        path: 'cabs',
        loadChildren: () =>
          import('./pages/cab-booking/cab-booking.route').then(
            (m) => m.CAB_BOOKING_ROUTES
          ),
        title: 'Cab Booking',
      },
    ],
  },
];
