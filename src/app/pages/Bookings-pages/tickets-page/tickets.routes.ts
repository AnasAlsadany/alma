import { Routes } from "@angular/router";

export const TICKETS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./tickets-page.component').then(m => m.TicketsPageComponent),
    title: 'Tickets',
  },
  {
    path: 'details/:id',
    loadComponent: () => import('src/app/feature/bookings/tickets-feature/ticket-details/ticket-details.component').then(m => m.TicketDetailsComponent),
    title: 'Ticket Details',
  },
];
