import { Routes } from '@angular/router';

export const FLIGHT_BOOKING_ROUTES: Routes = [



  // {
  //   path: 'flight-home',
  //   loadComponent: () =>
  //     import('../flight-bookings/pages/flight-booking-home/flight-booking-home.component').then(
  //       (m) => m.FlightBookingHomeComponent
  //     ),
  //   title: 'Booking Home',
  // },

  {
    path: 'list',
    loadComponent: () =>
      import('../flight-bookings/pages/flight-list/flight-list.component').then(
        (m) => m.FlightListComponent
      ),
    title: 'Flight List',
  },



  {
    path: 'trip-details',
    loadChildren: () =>
      import('./flight-details.route').then(
        (m) => m.FLIGHT_DETAILS_ROUTES
      ),
    title: 'Booking Trip',
  },
  // Support parameterized trip route so callers can navigate to a specific trip id
  {
    path: 'trip-details/:id',
    loadChildren: () =>
      import('./flight-details.route').then(
        (m) => m.FLIGHT_DETAILS_ROUTES
      ),
    title: 'Booking Trip',
  },

];

