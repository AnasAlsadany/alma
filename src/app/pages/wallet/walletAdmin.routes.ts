import { Routes } from '@angular/router';

export const walletAdminRoutes: Routes = [
  {
    path: 'wallet',
    loadComponent: () => import('./wallet.component').then(m => m.WalletPageComponent),
    title: 'Wallet',
    children: [
      {
        path: '',
        redirectTo: 'all-transactions',
        pathMatch: 'full',
      },
      {
        path: 'all-transactions',
        loadComponent: () => import('../../feature/wallet/all-transactions/all-transactions.component').then(m => m.AllTransactionsComponent),
        title: 'All Transactions',
      },
      {
        path: 'employee',
        loadComponent: () => import('../../feature/wallet/employee-transactions/employee-transactions.component').then(m => m.EmployeeTransactionsComponent),
        title: 'Employee Transactions',
      },
    ],
  },
  
];
