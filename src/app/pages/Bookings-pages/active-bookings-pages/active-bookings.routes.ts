import { Routes } from "@angular/router";
export const ACTIVE_BOOKINGS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./active-bookings-pages.component').then(m => m.ActiveBookingsPagesComponent),
    title: 'Active Bookings',
  },
];
