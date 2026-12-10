import { Routes } from '@angular/router';

const addPolicyLayoutLoader = () =>
  import('../../../feature/travel-managment/travel-policy-feature/add-travel-policy-layout').then(
    (m) => m.addTravelPolicyRoutes,
  );

export const travelPolicyRoutes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./travel-policy-page.component').then((m) => m.TravelPolicyPageComponent),
    title: 'Travel Policy',
  },
  {
    path: 'corp-config',
    loadComponent: () =>
      import('../../../feature/travel-managment/travel-policy-feature/corporate-configuration').then(
        (m) => m.CorporateConfigurationComponent,
      ),
    title: 'Corporate Configuration',
  },
  {
    path: 'create-travel-policy',
    data: { isLTA: false },
    loadChildren: addPolicyLayoutLoader,
    title: 'Create Travel Policy',
  },
  {
    path: 'edit-travel-policy/:id',
    data: { isLTA: false },
    loadChildren: addPolicyLayoutLoader,
    title: 'Edit Travel Policy',
  },
  {
    path: 'create-lta-policy',
    data: { isLTA: true },
    loadChildren: addPolicyLayoutLoader,
    title: 'Create LTA Policy',
  },
  {
    path: 'edit-lta-policy/:id',
    data: { isLTA: true },
    loadChildren: addPolicyLayoutLoader,
    title: 'Edit LTA Policy',
  },
];
