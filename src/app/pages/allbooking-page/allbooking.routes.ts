import { Routes } from '@angular/router';

export const allbookingRoutes: Routes = [
  { path: '', redirectTo: 'allbooking', pathMatch: 'full' },
  {
    path: 'allbooking',
    loadComponent: () => import('../../feature/allbooking/allbooking-dashboard-feature/allbooking-dashboard-feature.component').then(m => m.AllbookingDashboardFeatureComponent),
    title: 'All Booking',
  },
  {
    path: 'allbooking/:id',
    loadComponent: () => import('../../feature/allbooking/allbooking-details/allbooking-details.component').then(m => m.AllbookingDetailsComponent),
    title: 'All Booking Details'
  },
  {
    path: 'allbooking/review-booking/:id',
    loadComponent: () => import('../../feature/allbooking/allbooking-details/review-booking/review-booking.component').then(m => m.ReviewBookingComponent),
    title: 'Review Booking Details',
  },
  {
    path : 'allbooking/modify-booking-details/:id',
    loadComponent: () => import('../../feature/allbooking/allbooking-details/modify-booking-details/modify-booking-details.component').then(m => m.ModifyBookingDetailsComponent),
    title: 'Modify Booking Details',
  }
];
