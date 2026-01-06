import { Routes } from '@angular/router';

export const corporateCodeRoutes: Routes = [
  {
    path: 'corporate-code',
    loadComponent: () => import('./corporate-code-feature.component').then(m => m.CorporateCodeFeatureComponent),
    title: 'corporate-code',
    children: [
      { path: '', redirectTo: 'tmc', pathMatch: 'full' },
      { path: 'tmc', loadComponent: () => import('./sections/tmc/tmc.component').then(m => m.TMCComponent), title: 'TMC' },
      {
        path: 'corporate',
        loadComponent: () => import('./sections/corporate-section/corporate-section.component').then(m => m.CorporateSectionComponent),
        title: 'Corporate',
      },
    ],
  },
  {
    path: 'add-tmc',
    loadComponent: () => import('./sections/tmc/add-tmc/add-tmc.component').then(m => m.AddTmcComponent),
    title: 'Add TMC',
  },
  {
    path: 'create-corporate-section',
    loadComponent: () => import('./sections/corporate-section/create-corporate-section/create-corporate-section.component').then(m => m.CreateCorporateSectionComponent),
    title: 'Create Corporate Section',
  },
  {
    path: 'details-tmc/:id',
    loadComponent: () => import('./sections/tmc/details-tmc/details-tmc.component').then(m => m.DetailsTmcComponent),
    title: 'Details TMC',
  },
  {
    path: 'details-corporate-section/:id',
    loadComponent: () => import('./sections/corporate-section/details-corporate-section/details-corporate-section.component').then(m => m.DetailsCorporateSectionComponent),
    title: 'Details Corporate Section',
  },
  {
    path: 'edit-corporate-section/:id',
    loadComponent: () => import('./sections/corporate-section/edit-corporate-section/edit-corporate-section.component').then(m => m.EditCorporateSectionComponent),
    title: 'Edit Corporate Section',
  },
  {
    path: 'edit-tmc/:id',
    loadComponent: () => import('./sections/tmc/edit-tmc/edit-tmc.component').then(m => m.EditTmcComponent),
    title: 'Edit TMC',
  },
];
