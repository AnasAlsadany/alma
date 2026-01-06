import { Routes } from '@angular/router';

export const roleRoutes: Routes = [
  {
    path: '',
    loadComponent: () => import('./role-list-page/role-list-page.component').then(m => m.RoleListPageComponent),
    title: 'role',
  },
  {
    path: 'add',
    loadComponent: () => import('./role-page-page/role-page-page.component').then(m => m.RolePagePageComponent),
    title: 'role add',
  },
  {
    path: 'edit/:id',
    loadComponent: () => import('./role-page-page/role-page-page.component').then(m => m.RolePagePageComponent),
    title: 'edit',
  },
  {
    path: ':id',
    loadComponent: () => import('./role-view-page/role-view-page.component').then(m => m.RoleViewPageComponent),
    title: 'view',
  },
];
