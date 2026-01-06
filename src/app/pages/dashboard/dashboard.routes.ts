import { Routes } from '@angular/router';

export const dashboardRoutes: Routes = [
  { path: '', redirectTo: 'overview', pathMatch: 'full' },
  {
    path: 'overview',
    loadComponent: () => import('../../feature/dashboard/overview/overview.component').then(m => m.OverviewComponent),
    title: 'Overview',
    data: {feature: 'overview'}
  },
  {
    path: 'flight',
    loadComponent: () => import('../../feature/dashboard/flight/flight.component').then(m => m.FlightComponent),
    title: 'Flight'
  },
  {
    path: 'hotel',
    loadComponent: () => import('../../feature/dashboard/hotel/hotel.component').then(m => m.HotelComponent),
    title: 'Hotel'
  },
  {
    path: 'cab',
    loadComponent: () => import('../../feature/dashboard/cab/cab.component').then(m => m.CabComponent),
    title: 'Cab'
  },
  {
    path: 'train',
    loadComponent: () => import('../../feature/dashboard/train/train.component').then(m => m.TrainComponent),
    title: 'Train'
  },
  {
    path: 'cruise',
    loadComponent: () => import('../../feature/dashboard/cruise/cruise.component').then(m => m.CruiseComponent),
    title: 'Cruise'
  },
  {
    path: 'holidays',
    loadComponent: () => import('../../feature/dashboard/holidays/holidays.component').then(m => m.HolidaysComponent),
    title: 'Holidays'
  },
  {
    path: 'visa',
    loadComponent: () => import('../../feature/dashboard/visa/visa.component').then(m => m.VisaComponent),
    title: 'Visa'
  },
  {
    path: 'insurance',
    loadComponent: () => import('../../feature/dashboard/insurance/insurance.component').then(m => m.InsuranceComponent),
    title: 'Insurance'
  },
  {
    path: 'esim',
    loadComponent: () => import('../../feature/dashboard/esim/esim.component').then(m => m.EsimComponent),
    title: 'eSIM'
  },
  {
    path: 'excursion',
    loadComponent: () => import('../../feature/dashboard/excursion/excursion.component').then(m => m.ExcursionComponent),
    title: 'Excursion'
  },
];
