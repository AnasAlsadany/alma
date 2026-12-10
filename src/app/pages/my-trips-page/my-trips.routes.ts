import { Routes } from '@angular/router';

export const MY_TRIPS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./my-trips-page.component').then(m => m.MyTripsPageComponent),
    title: 'My Trips',
  },
  {
    path: 'details/modify',
    loadComponent: () =>
      import('src/app/feature/my-trips-feature/modify-my-trip/modify-my-trip.component').then(
        (m) => m.ModifyMyTripComponent,
      ),
    title: 'Modification Request',
  },
  {
    path: 'details',
    loadComponent: () =>
      import('src/app/feature/my-trips-feature/my-trips-details/my-trips-details.component').then(
        (m) => m.MyTripsDetailsComponent,
      ),
    title: 'Trip Details',
  },
];
