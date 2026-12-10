import { Routes } from '@angular/router';

export const offlineBookingRoutes: Routes = [

  {
    path: 'offline-booking',
    loadComponent: () => import('../../feature/offline-booking-feature/offline-booking-feature.component').then(m => m.OfflineBookingFeatureComponent),
    title: 'Offline Booking',
    children: [
      {
        path: '',
        redirectTo: 'cab',
        pathMatch: 'full',
      },
      {
        path: 'cab',
        loadComponent: () => import('../../feature/offline-booking-feature/offline-cab-feature/offline-cab-feature.component').then(m => m.OfflineCabFeatureComponent),
        title: 'Offline Cab Booking',
      },
      {
        path: 'hotel',
        loadComponent: () => import('../../feature/offline-booking-feature/offline-hotel-feature/offline-hotel-feature.component').then(m => m.OfflineHotelFeatureComponent),
        title: 'Offline Hotel Booking',
      },
    ],

  },



];
