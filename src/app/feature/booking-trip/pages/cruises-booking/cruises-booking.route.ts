import { Routes } from '@angular/router';

export const CRUISES_BOOKING_ROUTES: Routes = [
  {
    path: 'list',
    loadComponent: () =>
      import('./pages/cruises-list/cruises-list.component').then(
        (m) => m.CruisesListComponent
      ),
      title: 'Cruises List',
  },
  
  {
    path: 'details/:id',
    loadComponent: () =>
      import('./pages/cruise-details/cruise-details.component').then(
        (m) => m.CruiseDetailsComponent
      ),
    title: 'Cruise Details',
  },
  {
    path: 'booking/:id',
    loadComponent: () =>
      import('./pages/cruise-booking/cruise-booking.component').then(
        (m) => m.CruiseBookingComponent
      ),
    title: 'Cruise Booking',
    children: [
      { path: '', redirectTo: 'guest-info', pathMatch: 'full' },
      {
        path: 'guest-info',
        loadComponent: () =>
          import(
            './pages/cruise-booking/components/step-guest-info/step-guest-info.component'
          ).then((m) => m.StepGuestInfoComponent),
      },
      {
        path: 'room-category',
        loadComponent: () =>
          import(
            './pages/cruise-booking/components/step-room-category/step-room-category.component'
          ).then((m) => m.StepRoomCategoryComponent),
      },
      {
        path: 'stateroom',
        loadComponent: () =>
          import(
            './pages/cruise-booking/components/step-stateroom/step-stateroom.component'
          ).then((m) => m.StepStateroomComponent),
      },
      {
        path: 'checkout',
        loadComponent: () =>
          import(
            './pages/cruise-booking/components/step-checkout/step-checkout.component'
          ).then((m) => m.StepCheckoutComponent),
      },
      {
        path: 'complete-booking',
        loadComponent: () =>
          import(
            './pages/cruise-booking/components/step-complete-booking/step-complete-booking.component'
          ).then((m) => m.StepCompleteBookingComponent),
      },
      {
        path: 'payment',
        loadComponent: () =>
          import(
            './pages/cruise-booking/components/step-payment/step-payment.component'
          ).then((m) => m.StepPaymentComponent),
      },
    ],
  },
];
