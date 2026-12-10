import { Routes } from '@angular/router';

/**
 * Unified routes for Content Control: vendors and corporate.
 * Both sections live under content-control/ with shared components.
 */
export const CONTENT_CONTROL_ROUTES: Routes = [
  { path: '', redirectTo: 'vendors', pathMatch: 'full' },
  {
    path: 'vendors',
    loadChildren: () =>
      import('./vendors/vendors.routes').then((m) => m.VENDORS_ROUTES),
  },
  {
    path: 'corporate',
    loadChildren: () =>
      import('./corporate/corporate.routes').then((m) => m.CORPORATE_ROUTES),
  },
];
