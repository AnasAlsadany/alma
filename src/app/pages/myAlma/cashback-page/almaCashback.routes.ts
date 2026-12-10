import { Routes } from '@angular/router';

export const almaCashbackRoutes: Routes = [
  { path: '', redirectTo: 'cashback', pathMatch: 'full' },
  { path: 'cashback', loadComponent: () => import('./cashback-page.component').then(m => m.CashbackPageComponent), title: 'Cashback' ,
    children: [
      { path: '', redirectTo: 'list', pathMatch: 'full' },
      { path: 'list', loadComponent: () => import('../../../feature/myAlma/cashback-feature/cashback-list/cashback-list.component').then(m => m.CashbackListComponent), title: 'Cashback List' , children: [
        { path: '', redirectTo: 'corporate', pathMatch: 'full' },
        { path: 'corporate', loadComponent: () => import('../../../feature/myAlma/cashback-feature/cashback-corporate/cashback-corporate.component').then(m => m.CashbackCorporateComponent), title: 'Corporate' },
        { path: 'cashback', loadComponent: () => import('../../../feature/myAlma/cashback-feature/cashback-schema/cashback-schema.component').then(m => m.CashbackSchemaComponent), title: 'Cashback Schema' },
      ]},
      {path: 'create-cashback-schema', loadComponent: () => import('../../../feature/myAlma/cashback-feature/cashback-schema/create-cashback-schema/create-cashback-schema.component').then(m => m.CreateCashbackSchemaComponent), title: 'Create Cashback Schema' },
      {path: 'edit-cashback-schema/:id', loadComponent: () => import('../../../feature/myAlma/cashback-feature/cashback-schema/edit-cashback-schema/edit-cashback-schema.component').then(m => m.EditCashbackSchemaComponent), title: 'Edit Cashback Schema' },
      {path: 'details-cashback-schema/:id', loadComponent: () => import('../../../feature/myAlma/cashback-feature/cashback-schema/details-cashback-schema/details-cashback-schema.component').then(m => m.DetailsCashbackSchemaComponent), title: 'Details Cashback Schema' },
      {path: 'corporate-details/:id', loadComponent: () => import('../../../feature/myAlma/cashback-feature/cashback-corporate/cashback-corporate-details/cashback-corporate-details.component').then(m => m.CashbackCorporateDetailsComponent), title: 'Corporate Cashback Details' },
    ],
   },
]
