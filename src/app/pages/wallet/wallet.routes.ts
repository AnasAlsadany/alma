import { Routes } from '@angular/router';

export const walletRoutes: Routes = [
  {
    path: 'wallet',
    loadComponent: () => import('./wallet.component').then(m => m.WalletPageComponent),
    title: 'Wallet',
  },
];
