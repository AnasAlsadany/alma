import { Routes } from "@angular/router";

export const GROUND_SERVICE_ROUTES: Routes = [
  {
    path: 'hotel',
    loadChildren: () => import('./hotel-page/hotel-ground.routes').then(m => m.HOTEL_GROUND_ROUTES),
    title: 'Hotel',
  },
  {
    path: 'cab',
    loadChildren: () => import('./cab-page/cab-ground.routes').then(m => m.CAB_GROUND_ROUTES),
    title: 'Cab',
  },
  {
    path: 'cruise',
    loadChildren: () => import('./cruise-page/cruise-ground.routes').then(m => m.CRUISE_GROUND_ROUTES),
    title: 'Cruise',
  },
  {
    path: 'esim',
    loadChildren: () => import('./e-sim-page/e-sim-ground.routes').then(m => m.ESIM_GROUND_ROUTES),
    title: 'eSIM',
  },
  {
    path: 'excursion',
    loadChildren: () => import('./excursion-page/excursion-ground.routes').then(m => m.EXCURSION_GROUND_ROUTES),
    title: 'Excursion',
  },
  {
    path: 'holiday',
    loadChildren: () => import('./holiday-page/holiday-ground.routes').then(m => m.HOLIDAY_GROUND_ROUTES),
    title: 'Holiday',
  },
  {
    path: 'insurance',
    loadChildren: () => import('./insurance-page/insurance-ground.routes').then(m => m.INSURANCE_GROUND_ROUTES),
    title: 'Insurance',
  },
  {
    path: 'train',
    loadChildren: () => import('./train-page/train-ground.routes').then(m => m.TRAIN_GROUND_ROUTES),
    title: 'Train',
  },
  {
    path: 'visa',
    loadChildren: () => import('./visa-page/visa-ground.routes').then(m => m.VISA_GROUND_ROUTES),
    title: 'Visa',
  },


];
