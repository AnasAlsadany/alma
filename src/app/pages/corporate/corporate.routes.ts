import { Routes } from '@angular/router';
import { roleRoutes } from '../role-page/role.routes';
import { dashboardRoutes } from '../dashboard/dashboard.routes';
import { budgetManagmentRoutes } from '../../feature/budget-managment/budgetManagment.routes';
import { approvalQueueRoutes } from '../../feature/corporate/approval-queue-feature/approvalQueue.routes';
import { authGuard } from '../../core/guards/auth.guard';
import { RewardProgramRoutes } from '../myAlma/reward-program-page/rewardProgram.routes';
import { walletAdminRoutes } from '../wallet/walletAdmin.routes';
import { sosRoutes } from '../sos-page/sos.routes';
import { allbookingRoutes } from '../allbooking-page/allbooking.routes';
import { chatRoutes } from '../live-chat/chat.routes';
import { expenseRoutes } from '../expense-page/expense.routes';
import { offlineBookingRoutes } from '../offline-booking-page/offlinebooking.routes';
import { invoiceProfileRoutes } from '../invoice-profile-page/invoiceProfile.routes';
import { travelPolicyRoutes } from '../travel-policy-page/travelPolicy.routes';
import { helpCenterRoutes } from '../../feature/help-center-feature/route/helpCenter.routes';

export const corporateRoutes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  {
    path: 'dashboard',
    loadComponent: () =>
      import('../dashboard/dashboard.component').then(
        (m) => m.DashboardComponent
      ),
    title: 'Dashboard',
    children: [...dashboardRoutes],
  },
  {
    path: 'employee',
    loadComponent: () =>
      import('./employee/employee.component').then((m) => m.EmployeeComponent),
    title: 'Employee',
    children: [
      { path: '', redirectTo: 'list/employee', pathMatch: 'full' },
      {
        path: 'list/employee',
        loadComponent: () =>
          import('./employee/employee-list/employee-list.component').then(
            (m) => m.EmployeeListComponent
          ),
        title: 'Employee List',
      },
      {
        path: 'list/guest',
        loadComponent: () =>
          import('./employee/guest-list/guest-list.component').then(
            (m) => m.GuestListComponent
          ),
        title: 'Employee Guest List',
      },
    ],
  },
  {
    path: 'employee/:id',
    loadComponent: () =>
      import(
        './employee/employee-page-details/employee-page-details.component'
      ).then((m) => m.EmployeePageDetailsComponent),
    title: 'Employee Page Details',
  },
  {
    path: 'add-employee',
    loadComponent: () =>
      import(
        './employee/employee-corporate-page-form/employee-corporate-page-form.component'
      ).then((m) => m.EmployeeCorporatePageFormComponent),
    title: 'Add Employee',
  },
  {
    path: 'edit-employee/:id',
    loadComponent: () =>
      import(
        './employee/edit-employee-corporate-page/edit-employee-corporate-page.component'
      ).then((m) => m.EditEmployeeCorporatePageComponent),
    title: 'Edit Employee',
  },
  {
    path: 'role',
    loadComponent: () =>
      import('../role-page/role-page.component').then(
        (m) => m.RolePageComponent
      ),
    title: 'role',
    children: [...roleRoutes],
  },
  {
    path: 'classification',
    loadComponent: () =>
      import('./classification/classification.component').then(
        (m) => m.ClassificationComponent
      ),
    title: 'Classification',
    children: [
      { path: '', redirectTo: 'distination', pathMatch: 'full' },
      {
        path: 'grade',
        loadComponent: () =>
          import('./classification/grade/grade.component').then(
            (m) => m.GradeComponent
          ),
        title: 'Grade',
      },
      {
        path: 'distination',
        loadComponent: () =>
          import('./classification/distination/distination.component').then(
            (m) => m.DistinationComponent
          ),
        title: 'Distination',
      },
    ],
  },
  {
    path: 'hierarchy',
    loadComponent: () =>
      import('./heirancy/heirancy.component').then((m) => m.HeirancyComponent),
    title: 'Hierarchy',
  },
  {
    path: 'profile',
    loadComponent: () =>
      import(
        '../../feature/profile/company-profile/company-profile.component'
      ).then((m) => m.CompanyProfileComponent),
    title: 'Profile',
  },
  {
    path: 'company-profile',
    loadComponent: () =>
      import(
        '../../feature/profile/company-profile/company-profile.component'
      ).then((m) => m.CompanyProfileComponent),
    title: 'Company Profile',
  },
  {
    path: 'trip-purpose',
    loadComponent: () =>
      import('../travel-managment/trip-purpose/trip-purpose.component').then(
        (m) => m.TripPurposeComponent
      ),
    title: 'Trip Purpose',
    children: [
      {
        path: '',
        redirectTo: 'active',
        pathMatch: 'full',
      },
      {
        path: 'active',
        loadComponent: () =>
          import(
            '../../feature/travel-managment/trip-purpose/active-trip-purpose/active-trip-purpose.component'
          ).then((m) => m.ActiveTripPurposeComponent),
        title: 'Trip Purpose Active',
      },
      {
        path: 'archived',
        loadComponent: () =>
          import(
            '../../feature/travel-managment/trip-purpose/archived-trip-purpose/archived-trip-purpose.component'
          ).then((m) => m.ArchivedTripPurposeComponent),
        title: 'Trip Purpose Archived',
      },
    ],
  },

  {
    path: 'privacy-policy',
    loadComponent: () =>
      import('../privacy-policy/privacy-policy/privacy-policy.component').then(
        (m) => m.PrivacyPolicyComponent
      ),
    title: 'Privacy Policy',
  },
  {
    path: 'terms',
    loadComponent: () =>
      import(
        '../privacy-policy/terms-conditions/terms-conditions.component'
      ).then((m) => m.TermsConditionsComponent),
    title: 'Terms of Service',
  },
  {
    path: 'budget',
    loadComponent: () =>
      import('../../feature/budget-managment/budget-managment.component').then(
        (m) => m.BudgetManagmentComponent
      ),
    title: 'budget',
    children: [...budgetManagmentRoutes],
  },
  {
    path: 'add-budget',
    loadComponent: () =>
      import(
        '../../feature/budget-managment/sections/add-new-budget/add-new-budget.component'
      ).then((m) => m.AddNewBudgetComponent),
    title: 'add budget',
  },
  {
    path: 'department-allocation-details/:id',
    loadComponent: () =>
      import(
        '../../feature/budget-managment/sections/budget-allocation-details/budget-allocation-details.component'
      ).then((m) => m.BudgetAllocationDetailsComponent),
    title: 'department allocation details',
  },
  {
    path: 'user-budget-details/:id',
    loadComponent: () =>
      import(
        '../../feature/budget-managment/sections/user-budget-details/user-budget-details.component'
      ).then((m) => m.UserBudgetDetailsComponent),
    title: 'user budget details',
  },
  {
    path: 'edit-user-budget/:id',
    loadComponent: () =>
      import(
        '../../feature/budget-managment/sections/edit-user-budget/edit-user-budget.component'
      ).then((m) => m.EditUserBudgetComponent),
    title: 'edit user budget',
  },
  {
    path: 'edit-department-budget/:id',
    loadComponent: () =>
      import(
        '../../feature/budget-managment/sections/edit-department-budget/edit-department-budget.component'
      ).then((m) => m.EditDepartmentBudgetComponent),
    title: 'edit department budget',
  },
  {
    path: 'cost-center',
    loadComponent: () =>
      import('./cost-center/cost-center.component').then(
        (m) => m.CostCenterComponent
      ),
    title: 'cost center',
  },
  {
    path: 'add-cost-center',
    loadComponent: () =>
      import(
        '../../feature/corporate/cost-center/add-cost-center/add-cost-center.component'
      ).then((m) => m.AddCostCenterComponent),
    title: 'add cost center',
  },
  {
    path: 'edit-cost-center/:id',
    loadComponent: () =>
      import(
        '../../feature/corporate/cost-center/edit-cost-center/edit-cost-center.component'
      ).then((m) => m.EditCostCenterComponent),
    title: 'edit cost center',
  },
  {
    path: 'cost-center-details/:id',
    loadComponent: () =>
      import(
        '../../feature/corporate/cost-center/cost-center-details/cost-center-details.component'
      ).then((m) => m.CostCenterDetailsComponent),
    title: 'cost center details',
  },

  {
    path: 'approval-flow',
    loadComponent: () =>
      import('./approval-flow-page/approval-flow-page.component').then(
        (m) => m.ApprovalFlowPageComponent
      ),
    title: 'approval flow',
  },

  {
    path: 'approval-queue',
    loadComponent: () =>
      import('./approval-queue-page/approval-queue-page.component').then(
        (m) => m.ApprovalQueuePageComponent
      ),
    title: 'approval queue',
    children: [...approvalQueueRoutes],
  },
  {
    path: 'totp-management',
    loadComponent: () =>
      import(
        '../../feature/Auth/totp-management/totp-management.component'
      ).then((m) => m.TOTPManagementComponent),
    title: 'TOTP Management',
    canActivate: [authGuard],
  },
  {
    path: 'totp-setup',
    loadComponent: () =>
      import('../../feature/Auth/totp-setup/totp-setup.component').then(
        (m) => m.TOTPSetupComponent
      ),
    title: 'TOTP Setup',
    canActivate: [authGuard],
    canActivateChild: [authGuard],
  },

  ...RewardProgramRoutes,
  ...walletAdminRoutes,
  {
    path: 'notification',
    loadComponent: () =>
      import('../notification-page/notification-page.component').then(
        (m) => m.NotificationPageComponent
      ),
    title: 'notification',
  },
  {
    path: 'booking-trip',
    canActivate: [authGuard],
    canActivateChild: [authGuard],
    loadChildren: () =>
      import('../../feature/booking-trip/booking-trip.route').then(
        (m) => m.BOOKING_TRIP_ROUTES
      ),
  },
  {
    path: 'concierge-chat',
    loadComponent: () =>
      import('../concierge-chat-pages/concierge-chat-pages.component').then(
        (m) => m.ConciergeChatPagesComponent
      ),
    title: 'Concierge Chat',
  },
  {
    path: 'concierge-chat-details/:id',
    loadComponent: () =>
      import(
        '../../feature/concierge-chat/concierge-chat-details/concierge-chat-details.component'
      ).then((m) => m.ConciergeChatDetailsComponent),
    title: 'Concierge Chat Details',
  },
  ...chatRoutes,
  ...sosRoutes,
  ...allbookingRoutes,
  {
    path: 'contact-us',
    loadComponent: () =>
      import('../contact-us-page/contact-us-page.component').then(
        (m) => m.ContactUsPageComponent
      ),
    title: 'Contact Us',
  },
  {
    path: 'customer-support',
    loadComponent: () =>
      import('../customer-support-page/customer-support-page.component').then(
        (m) => m.CustomerSupportPageComponent
      ),
    title: 'Customer Support',
  },
  ...expenseRoutes,
  {
    path: 'invoice',
    loadComponent: () =>
      import('../invoice-page/invoice-page.component').then(
        (m) => m.InvoicePageComponent
      ),
    title: 'Invoice',
  },
  {
    path: 'invoice/view/:id',
    loadComponent: () =>
      import('../../feature/invoice-feature/view-invoice-feature/view-invoice-feature.component').then(
        (m) => m.ViewInvoiceFeatureComponent
      ),
    title: 'View Invoice',
  },
  {
    path: 'reports',
    loadComponent: () =>

      import('../../pages/reports-page/reports-page.component').then(
        (m) => m.ReportsPageComponent
      ),
    title: 'Reports',
  },
  ...offlineBookingRoutes,
  ...invoiceProfileRoutes,
  {
    path: 'payment',
    loadComponent: () =>
      import('../payment-page/payment-page.component').then(
        (m) => m.PaymentPageComponent
      ),
    title: 'Payment',
  },
  // ...travelPolicyRoutes,
  ...helpCenterRoutes,
  {
    path: 'active-bookings',
    loadChildren: () =>
      import('../Bookings-pages/active-bookings-pages/active-bookings.routes').then(
        (m) => m.ACTIVE_BOOKINGS_ROUTES
      ),
    title: 'Active Bookings',
  },
    {
    path: 'ground-service',
    loadChildren: () =>
      import('../Bookings-pages/ground-service-page/ground-service.routes').then(
        (m) => m.GROUND_SERVICE_ROUTES
      ),
    title: 'Ground Service',
  },

  {
    path: 'travel-insurance',
    loadChildren: () => import('../travel-managment/travel-insurance-page/travel-insurance.routes').then(m => m.travelInsuranceRoutes),
    title: 'Travel Insurance',
  },
  {
    path: 'travel-policy',
    loadChildren: () => import('../travel-managment/travel-policy-page/travel-policy.routes').then(m => m.travelPolicyRoutes),
    title: 'Travel Policy',
  },
  {
    path: 'my-trips',
    loadChildren: () => import('../my-trips-page/my-trips.routes').then(m => m.MY_TRIPS_ROUTES),
    title: 'My Trips',
  },
  {
    path:'tickets',
    loadChildren: () => import('../Bookings-pages/tickets-page/tickets.routes').then(m => m.TICKETS_ROUTES),
    title: 'Tickets',
  }
];
