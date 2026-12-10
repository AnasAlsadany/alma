import { Routes } from '@angular/router';
export const FLIGHT_BOOKING_ROUTES: Routes = [
    {
        path: 'list',
        loadComponent: () => import('../flight-bookings/pages/flight-list/flight-list.component').then((m) => m.FlightListComponent),
        title: 'Flight List',
    },
    {
        path: 'trip-details/:id',
        loadChildren: () => import('./flight-details.route').then((m) => m.FLIGHT_DETAILS_ROUTES),
        title: 'Booking Trip',
    },
    {
        path: 'e-ticket/:id',
        loadComponent: () => import('./pages/e-ticket-page/e-ticket-page.component').then((m) => m.ETicketPageComponent),
        title: 'E-Ticket',
    },
];
