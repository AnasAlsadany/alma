import { Routes } from '@angular/router';

export const budgetManagmentRoutes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  {
    path: 'dashboard',
    loadComponent: () => import('./sections/budgets-bashboard/budgets-bashboard.component').then(m => m.BudgetsBashboardComponent),
    title: 'Dashboard',
    children: [
      { path: '', redirectTo: 'booking-details', pathMatch: 'full' },
      {
        path: 'booking-details',
        title: 'Booking Details',
        children: [
          { path: '', redirectTo: 'department', pathMatch: 'full' },
          {
            path: 'department',
            loadComponent: () => import('./sections/budgets-bashboard/booking-details/department-booking-details/department-booking-details.component').then(m => m.DepartmentBookingDetailsComponent),
            title: 'Department Booking Details',
          },
          {
            path: 'employee',
            loadComponent: () => import('./sections/budgets-bashboard/booking-details/employee-booking-details/employee-booking-details.component').then(m => m.EmployeeBookingDetailsComponent),
            title: 'Employee Booking Details',
          },
        ],
      },
    ],
  },
  { path: 'reports', loadComponent: () => import('./sections/budgets-reports/budgets-reports.component').then(m => m.BudgetsReportsComponent), title: 'Reports' },
  { path: 'policies', loadComponent: () => import('./sections/budgets-policies/budgets-policies.component').then(m => m.BudgetsPoliciesComponent), title: 'Policies' },
  { path: 'allocation/:id', loadComponent: () => import('./sections/budget-allocation-details/budget-allocation-details.component').then(m => m.BudgetAllocationDetailsComponent), title: 'Budget Allocation Details' },
  { path: 'user/:id', loadComponent: () => import('./sections/user-budget-details/user-budget-details.component').then(m => m.UserBudgetDetailsComponent), title: 'User Budget Details' },
  { path: 'edit-department-budget/:id', loadComponent: () => import('./sections/edit-department-budget/edit-department-budget.component').then(m => m.EditDepartmentBudgetComponent), title: 'Edit Department Budget' },
  { path: 'edit-user-budget/:id', loadComponent: () => import('./sections/edit-user-budget/edit-user-budget.component').then(m => m.EditUserBudgetComponent), title: 'Edit User Budget' },
];
