import { Routes } from "@angular/router";

export const helpCenterRoutes: Routes = [
  { path: '', redirectTo: 'help-center', pathMatch: 'full' },
  { path: 'help-center', loadComponent: () => import('../help-center-feature.component').then(m => m.HelpCenterFeatureComponent), title: 'Help Center'  },
  { path: 'getting-started', loadComponent: () => import('../sections/getting-started/getting-started.component').then(m => m.GettingStartedComponent), title: 'Getting Started' },
];
