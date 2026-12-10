import { Routes } from '@angular/router';

export const TRAINS_BOOKING_ROUTES: Routes = [
  {
    path: 'list',
    loadComponent: () =>
      import('./pages/trains-list/trains-list.component').then(
        (m) => m.TrainsBookingComponent
      ),
    title: 'Trains List',
  },
  {
    path: 'trip-details/:id',
    loadComponent: () =>
      import('./pages/train-details-shell/train-details-shell.component').then(
        (m) => m.TrainDetailsShellComponent
      ),
    children: [
      {
        path: '',
        redirectTo: 'overview',
        pathMatch: 'full'
      },
      {
        path: 'overview',
        loadComponent: () =>
          import('./pages/train-details/train-details.component').then(
            (m) => m.TrainDetailsComponent
          )
      },
      {
        path: 'seats',
        loadComponent: () =>
          import('./pages/train-details-shell/components/step-seat-map/train-step-seat-map.component').then(
            (m) => m.TrainStepSeatMapComponent
          )
      },
      {
        path: 'confirmation',
        loadComponent: () =>
          import('./pages/train-details-shell/components/step-confirmation/train-step-confirmation.component').then(
            (m) => m.TrainStepConfirmationComponent
          )
      },
      {
        path: 'payment',
        loadComponent: () =>
          import('./pages/train-details-shell/components/step-payment/train-step-payment.component').then(
            (m) => m.TrainStepPaymentComponent
          )
      }
    ],
    title: 'Train Trip Details',
  },
  {
    path: 'e-ticket/:id',
    loadComponent: () =>
      import('./pages/train-e-ticket/train-e-ticket.component').then(
        (m) => m.TrainETicketComponent
      ),
    title: 'Train E-Ticket',
  }
];
