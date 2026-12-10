import { Routes } from '@angular/router';

export const invoiceProfileRoutes: Routes = [

  {
    path: 'invoice-profile',
    loadComponent: () => import('../../feature/invoice-profile-feature/invoice-profile-feature.component').then(m => m.InvoiceProfileFeatureComponent),
    title: 'Invoice Profile',
  },

  {
    path: 'add-invoice-profile',
    loadComponent: () => import('../../feature/invoice-profile-feature/sections/add-invoice-profile/add-invoice-profile.component').then(m => m.AddInvoiceProfileComponent),
    title: 'Add Address Details',
  },

  {
    path: 'edit-invoice-profile/:id',
    loadComponent: () => import('../../feature/invoice-profile-feature/sections/edit-invoice-profile/edit-invoice-profile.component').then(m => m.EditInvoiceProfileComponent),
    title: 'Edit Address Details',
  },

];
