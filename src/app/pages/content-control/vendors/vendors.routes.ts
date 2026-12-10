import { Routes } from '@angular/router';

export const VENDORS_ROUTES: Routes = [
  {
    path: '',
    pathMatch: 'full',
    loadComponent: () =>
      import('./pages/vendors-list-page/vendors-list-page.component').then(
        (m) => m.VendorsListPageComponent
      ),
    title: 'Vendors',
  },
  {
    path: 'add',
    loadComponent: () =>
      import('./pages/vendor-form-page/vendor-form-page.component').then(
        (m) => m.VendorFormPageComponent
      ),
    title: 'Add Vendor',
  },
  {
    path: 'add-manually',
    loadComponent: () =>
      import('./pages/add-manually-page/add-manually-page.component').then(
        (m) => m.AddManuallyPageComponent
      ),
    title: 'Add Manually',
  },
  {
    path: ':id',
    loadComponent: () =>
      import('./pages/vendor-details-page/vendor-details-page.component').then(
        (m) => m.VendorDetailsPageComponent
      ),
    title: 'Vendor Details',
  },
  {
    path: ':id/edit',
    loadComponent: () =>
      import('./pages/vendor-form-page/vendor-form-page.component').then(
        (m) => m.VendorFormPageComponent
      ),
    title: 'Edit Vendor',
  },
];
