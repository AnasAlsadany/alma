import { Routes } from '@angular/router';

export const BOOKING_TRIP_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./booking-trip').then((m) => m.BookingTripComponent),
    children: [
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
          import('./components/home-search/cruises-search-tab/cruises-search-tab.component').then(
            (m) => m.CruisesSearchTabComponent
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
        loadChildren: () =>
          import('./pages/esim-booking/esim-booking.route').then(
            (m) => m.ESIM_BOOKING_ROUTES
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
        path: 'insurance',
        loadComponent: () =>
          import('./components/home-search/insurance-search-tab/insurance-search-tab.component').then(
            (m) => m.InsuranceSearchTabComponent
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
        path: 'cruises',
        loadChildren: () =>
          import('./pages/cruises-booking/cruises-booking.route').then(
            (m) => m.CRUISES_BOOKING_ROUTES
          ),
        title: 'Cruises Booking',
      },
      {
        path: 'cabs',
        loadChildren: () =>
          import('./pages/cab-booking/cab-booking.route').then(
            (m) => m.CAB_BOOKING_ROUTES
          ),
        title: 'Cab Booking',
      },
      {
        path: 'trains',
        loadChildren: () =>
          import('./pages/trains-booking/trains-booking.route').then(
            (m) => m.TRAINS_BOOKING_ROUTES
          ),
        title: 'Train Booking',
      },
      {
        path: 'holidays',
        loadChildren: () =>
          import('./pages/holiday-booking/holiday-booking.route').then(
            (m) => m.HOLIDAY_BOOKING_ROUTES
          ),
        title: 'Holiday Booking',
      },
      {
        path: 'visas',
        loadChildren: () =>
          import('./pages/visas-booking/visas-booking.route').then(
            (m) => m.VISAS_BOOKING_ROUTES
          ),
        title: 'Visa Booking',
      },
      {
        path: 'excursions',
        loadChildren: () =>
          import('./pages/excursion-booking/excursion-booking.route').then(
            (m) => m.EXCURSION_BOOKING_ROUTES
          ),
        title: 'Excursion Booking',
      },
      {
        path: 'insurances',
        loadChildren: () =>
          import('./pages/insurance-booking/insurance-booking.route').then(
            (m) => m.INSURANCE_BOOKING_ROUTES
          ),
        title: 'Insurance Booking',
      },
    ],
  },
];
