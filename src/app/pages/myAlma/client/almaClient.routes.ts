import { Routes } from '@angular/router';

export const almaClientRoutes: Routes = [
  { path: '', redirectTo: 'list', pathMatch: 'full' },
  { path: 'add-client', loadComponent: () => import('./add-client/add-client.component').then(m => m.AddClientComponent), title: 'add client' },
  { path: 'edit-client/:id', loadComponent: () => import('./edit-client/edit-client.component').then(m => m.EditClientComponent), title: 'edit client' },
  { path: 'details/:id', loadComponent: () => import('./client-details-page/client-details-page.component').then(m => m.ClientDetailsPageComponent), title: 'client details' },
  // { path: 'create-group', component: CreateGroupComponent, title: 'create group' },
  {
    path: 'list',
    loadComponent: () => import('./client-list-page/client-list-page.component').then(m => m.ClientListPageComponent),
    title: 'client list',
    children: [
      { path: '', redirectTo: 'corporate', pathMatch: 'full' },
      {
        path: 'corporate',
        loadComponent: () => import('../../../feature/myAlma/client/client-list/corporate-list/corporate-list.component').then(m => m.CorporateListComponent),
        title: 'corporate',
      },
      { path: 'groups', loadComponent: () => import('../../../feature/myAlma/client/client-list/groups-list/groups-list.component').then(m => m.GroupsListComponent), title: 'groups' },
    ],
  },
];
