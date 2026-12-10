import { Routes } from '@angular/router';

export const almaStaffRoutes: Routes = [
  { path: '', redirectTo: 'list', pathMatch: 'full' },
  { path: 'list', loadComponent: () => import('./list-staff-page/list-staff-page.component').then(m => m.ListStaffPageComponent), title: ' Staff' },
  { path: 'add-staff', loadComponent: () => import('./add-staff-page/add-staff-page.component').then(m => m.AddStaffPageComponent), title: 'Create Staff' },
  { path: 'edit/:id', loadComponent: () => import('./edit-staff-page/edit-staff-page.component').then(m => m.EditStaffPageComponent), title: 'Edit Staff' },
  { path: 'details/:id', loadComponent: () => import('./view-staff-page/view-staff-page.component').then(m => m.ViewStaffPageComponent), title: 'Staff Details' },
];
