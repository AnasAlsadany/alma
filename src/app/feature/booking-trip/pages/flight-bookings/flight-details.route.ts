import { Routes } from '@angular/router';

export const FLIGHT_DETAILS_ROUTES: Routes = [

  {
    path: '',
    loadComponent: () => import('./components/flight-details-shell/flight-details-shell.component').then(m => m.FlightDetailsShellComponent),
    children: [
      {
        path:"",
        redirectTo:"overview",
        pathMatch:"full"
      },
      { 

        path: 'overview', 
        loadComponent: () => import('./components/step-trip-details/step-trip-details.component').then(m => m.StepTripDetailsComponent) 
      },
      { 
        path: 'seats', 
        loadComponent: () => import('./components/step-seat-map/step-seat-map.component').then(m => m.StepSeatMapComponent) 
      },
      {
        path: 'confirmation',
        loadComponent: () => import('./components/step-confirmation/step-confirmation.component').then(m => m.StepConfirmationComponent)
      },
      { 
        path: 'payment', 
        loadComponent: () => import('./components/step-payment/step-payment.component').then(m => m.StepPaymentComponent) 
      }
    ]
  },

  
];

 