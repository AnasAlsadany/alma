import { Routes } from '@angular/router';

export const ANNOUNCEMENT_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./announcement-feature.component').then(
        (m) => m.AnnouncementFeatureComponent,
      ),
    title: 'Announcement',
  },
  {
    path: 'details',
    pathMatch: 'full',
    redirectTo: '',
  },
  {
    path: 'details/:id',
    loadComponent: () =>
      import('./pages/announcement-details/announcement-details.component').then(
        (m) => m.AnnouncementDetailsComponent,
      ),
    title: 'Announcement Details',
  },
];
