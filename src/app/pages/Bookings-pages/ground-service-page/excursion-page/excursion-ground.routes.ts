import { Routes } from "@angular/router";

export const EXCURSION_GROUND_ROUTES: Routes = [
    {
      path: '',
      loadComponent: () => import('../../../../feature/bookings/ground-service/excursion-ground-service-feature/excursion-ground-service-feature.component').then(m => m.ExcursionGroundServiceFeatureComponent),
      title: 'Excursion',
    },
    {
      path: 'details/:id',
      loadComponent: () => import('../../../../feature/bookings/ground-service/excursion-ground-service-feature/excursion-ground-details/excursion-ground-details.component').then(m => m.ExcursionGroundDetailsComponent),
      title: 'Excursion Details',
    },
    {
      path: 'invoice/:id',
      loadComponent: () => import('../../../../feature/bookings/ground-service/excursion-ground-service-feature/excursion-invoice/excursion-invoice.component').then(m => m.ExcursionInvoiceComponent),
      title: 'Excursion Invoice',
    },
   
];
