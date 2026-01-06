import { Routes } from '@angular/router';
import { ExpenseReportComponent } from '../../feature/expense-feature/sections/expense-report/expense-report.component';

export const expenseRoutes: Routes = [
  { path: '', redirectTo: 'expense', pathMatch: 'full' },
  {
    path: 'expense',
    loadComponent: () => import('../../feature/expense-feature/expense-feature.component').then(m => m.ExpenseFeatureComponent),
    title: 'Expense',
    children: [
      {
        path: 'managment',
        loadComponent: () => import('../../feature/expense-feature/sections/expense-managment/expense-managment.component').then(m => m.ExpenseManagmentComponent),
        title: 'Expense Managment',
        children: [
          {
            path: '',
            redirectTo: 'listing',
            pathMatch: 'full',
          },
          {
            path: 'listing',
            loadComponent: () => import('../../feature/expense-feature/sections/expense-listing/expense-listing.component').then(m => m.ExpenseListingComponent),
            title: 'Expense Listing',
          },
        ],
      },
      {
        path: 'category',
        loadComponent: () => import('../../feature/expense-feature/sections/expense-category/expense-category.component').then(m => m.ExpenseCategoryComponent),
        title: 'Expense Category',
      },
      {
        path: 'report',
        loadComponent: () => import('../../feature/expense-feature/sections/expense-report/expense-report.component').then(m => m.ExpenseReportComponent),
        title: 'Expense Listing',
      },
      {
        path: 'policy',
        loadComponent: () => import('../../feature/expense-feature/sections/expense-policy/expense-policy.component').then(m => m.ExpensePolicyComponent),
        title: 'Expense Policy',
      },
      {
        path: 'policy/add',
        loadComponent: () => import('../../feature/expense-feature/sections/expense-policy/add-expense-policy/add-expense-policy.component').then(m => m.AddExpensePolicyComponent),
        title: 'Add Expense Policy',
      },
      {
        path: 'policy/edit/:id',
        loadComponent: () => import('../../feature/expense-feature/sections/expense-policy/edit-expense-policy/edit-expense-policy.component').then(m => m.EditExpensePolicyComponent),
        title: 'Edit Expense Policy',
      }
    ],
  },
]
