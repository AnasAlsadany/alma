import { Routes } from '@angular/router';

export const TRAIN_GROUND_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import(
        '../../../../feature/bookings/ground-service/train-ground-service-feature/train-ground-service-feature.component'
      ).then((m) => m.TrainGroundServiceFeatureComponent),
    title: 'Train',
  },
  {
    path: 'details/:id',
    loadComponent: () =>
      import(
        '../../../../feature/bookings/ground-service/train-ground-service-feature/train-ground-details/train-ground-details.component'
      ).then((m) => m.TrainGroundDetailsComponent),
    title: 'Train Details',
  },
  {
    path: 'invoice/:id',
    loadComponent: () =>
      import(
        '../../../../feature/bookings/ground-service/train-ground-service-feature/train-invoice/train-invoice.component'
      ).then((m) => m.TrainInvoiceComponent),
    title: 'Train Invoice',
  },
];
