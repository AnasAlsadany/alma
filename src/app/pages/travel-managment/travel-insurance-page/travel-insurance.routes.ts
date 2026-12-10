import { Routes } from '@angular/router';

export const travelInsuranceRoutes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./travel-insurance-page.component').then((m) => m.TravelInsurancePageComponent),
    title: 'Travel Insurance',
  },
  {
    path: 'details/:id',
    loadComponent: () =>
      import('../../../feature/travel-managment/travel-insurance-feature/travel-insurance-details/travel-insurance-details.component').then(
        (m) => m.TravelInsuranceDetailsComponent
      ),
    title: 'Travel Insurance Details',
  },
  {
    path: 'review/:id',
    loadComponent: () =>
      import('../../../feature/travel-managment/travel-insurance-feature/travel-insurance-review/travel-insurance-review.component').then(
        (m) => m.TravelInsuranceReviewComponent
      ),
    title: 'Travel Insurance Review',
  },
];
