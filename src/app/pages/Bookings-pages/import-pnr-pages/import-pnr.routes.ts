import { Routes } from "@angular/router";

export const IMPORT_PNR_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./import-pnr-pages.component').then(m => m.ImportPNRPagesComponent),
    title: 'Import PNR',
  },
  {
    path: 'existing',
    loadComponent: () => import('../../../feature/bookings/import-pnr-feature/existing-trip-pnr/existing-trip-pnr.component').then(m => m.ExistingTripPnrComponent),
    title: 'Existing Trip',
  },
  {
    path: 'preview',
    loadComponent: () => import('../../../feature/bookings/import-pnr-feature/preview-trip-pnr/preview-trip-pnr.component').then(m => m.PreviewTripPnrComponent),
    title: 'Preview Trip',
  },
  {
    path: 'view',
    loadComponent: () => import('../../../feature/bookings/import-pnr-feature/view-pnr/view-pnr.component').then(m => m.ViewPnrComponent),
    title: 'View PNR',
  },
];
