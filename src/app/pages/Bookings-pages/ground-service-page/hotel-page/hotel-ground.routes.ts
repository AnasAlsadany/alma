import { Routes } from "@angular/router";

export const HOTEL_GROUND_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('../../../../feature/bookings/ground-service/hotel-ground-service-feature/hotel-ground-service-feature.component').then(m => m.HotelGroundServiceFeatureComponent),
    title: 'Hotel',
  },
  {
    path: 'details/:id',
    loadComponent: () => import('../../../../feature/bookings/ground-service/hotel-ground-service-feature/hotel-ground-details/hotel-ground-details.component').then(m => m.HotelGroundDetailsComponent),
    title: 'Hotel Details Ground Service',
  },
  {
    path: 'invoice/:id',
    loadComponent: () => import('../../../../feature/bookings/ground-service/hotel-ground-service-feature/hotel-invoice/hotel-invoice.component').then(m => m.HotelInvoiceComponent),
    title: 'Hotel Invoice',
  },
];
