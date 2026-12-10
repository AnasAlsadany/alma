import { Routes } from '@angular/router';

export const expenseRoutes: Routes = [
  { path: '', redirectTo: 'expense', pathMatch: 'full' },
  {
    path: 'expense',
    loadComponent: () =>
      import('../../feature/expense-feature/expense-feature.component').then(
        (m) => m.ExpenseFeatureComponent
      ),
    title: 'Expense',
    children: [
      {
        path: 'managment',
        loadComponent: () =>
          import(
            '../../feature/expense-feature/sections/expense-managment/expense-managment.component'
          ).then((m) => m.ExpenseManagmentComponent),
        title: 'Expense Managment',
      },
      {
        path: 'managment/details/:id',
        loadComponent: () =>
          import(
            '../../feature/expense-feature/sections/expense-managment/expense-details/expense-details.component'
          ).then((m) => m.ExpenseDetailsComponent),
        title: 'Expense Details',
      },
      {
        path: 'category',
        loadComponent: () =>
          import(
            '../../feature/expense-feature/sections/expense-category/expense-category.component'
          ).then((m) => m.ExpenseCategoryComponent),
        title: 'Expense Category',
      },
      {
        path: 'report',
        loadComponent: () =>
          import(
            '../../feature/expense-feature/sections/expense-report/expense-report.component'
          ).then((m) => m.ExpenseReportComponent),
        title: 'Expense Listing',
      },
      {
        path: 'policy',
        loadComponent: () =>
          import(
            '../../feature/expense-feature/sections/expense-policy/expense-policy.component'
          ).then((m) => m.ExpensePolicyComponent),
        title: 'Expense Policy',
      },
      {
        path: 'policy/add',
        loadComponent: () =>
          import(
            '../../feature/expense-feature/sections/expense-policy/expense-policy-form/expense-policy-form.component'
          ).then((m) => m.ExpensePolicyFormComponent),
        title: 'Add Expense Policy',
      },
      {
        path: 'policy/edit/:id',
        loadComponent: () =>
          import(
            '../../feature/expense-feature/sections/expense-policy/expense-policy-form/expense-policy-form.component'
          ).then((m) => m.ExpensePolicyFormComponent),
        title: 'Edit Expense Policy',
      },
      {
        path: 'reimbursement',
        loadComponent: () =>
          import(
            '../../feature/expense-feature/sections/expense-reimbursement/expense-reimbursement.component'
          ).then((m) => m.ExpenseReimbursementComponent),
        title: 'Expense Reimbursement',
      },
      {
        path: 'reimbursement/details/:id',
        loadComponent: () =>
          import(
            '../../feature/expense-feature/sections/expense-managment/expense-details/expense-details.component'
          ).then((m) => m.ExpenseDetailsComponent),
        title: 'Expense Reimbursement Details',
      },
      {
        path: 'request',
        loadComponent: () =>
          import(
            '../../feature/expense-feature/sections/expense-request/expense-request.component'
          ).then((m) => m.ExpenseRequestComponent),
        title: 'Expense Request',
      },
      {
        path: 'request/details/:id',
        loadComponent: () =>
          import(
            '../../feature/expense-feature/sections/expense-managment/expense-details/expense-details.component'
          ).then((m) => m.ExpenseDetailsComponent),
        title: 'Expense Request Details',
      },
    ],
  },
];
