
import { Routes } from '@angular/router';
import { almaClientRoutes } from './client/almaClient.routes';
import { almaStaffRoutes } from './staff-page/almaStaff.routes';
import { roleRoutes } from '../role-page/role.routes';
import { dashboardRoutes } from '../dashboard/dashboard.routes';
import { corporateCodeRoutes } from '../../feature/myAlma/corporate-code-feature/corporateCode.routes';
import { authGuard } from '../../core/guards/auth.guard';
import { RewardProgramRoutes } from './reward-program-page/rewardProgram.routes';
import { almaCashbackRoutes } from './cashback-page/almaCashback.routes';
import { sosRoutes } from '../sos-page/sos.routes';
import { allbookingRoutes } from '../allbooking-page/allbooking.routes';
import { walletAdminRoutes } from '../wallet/walletAdmin.routes';
import { chatRoutes } from '../live-chat/chat.routes';
import { expenseRoutes } from '../expense-page/expense.routes';

export const almaRoutes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  {
    path: 'dashboard',
    loadComponent: () =>
      import('../dashboard/dashboard.component').then(
        (m) => m.DashboardComponent
      ),
    title: 'dashboard',
    children: [...dashboardRoutes],
  },
  {
    path: 'client',
    loadComponent: () =>
      import('./client/client.component').then((m) => m.ClientComponent),
    title: 'client',
    children: [...almaClientRoutes],
  },
  {
    path: 'staff',
    loadComponent: () =>
      import('./staff-page/staff-page.component').then(
        (m) => m.StaffPageComponent
      ),
    title: 'staff',
    children: [...almaStaffRoutes],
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
    title: 'company-profile',
  },
  {
    path: 'faq',
    loadComponent: () =>
      import('../help/faq-page/faq-page.component').then(
        (m) => m.FaqPageComponent
      ),
    title: 'faq',
  },
  {
    path: 'privacy-policy',
    loadComponent: () =>
      import(
        '../../feature/privacy-policy/privacy-policy/privacy-list/privacy-list.component'
      ).then((m) => m.PrivacyListComponent),
    title: 'privacy-policy',
  },
  {
    path: 'terms',
    loadComponent: () =>
      import(
        '../../feature/privacy-policy/terms-conditions/terms-list/terms-list.component'
      ).then((m) => m.TermsListComponent),
    title: 'terms-of-service',
  },

  ...corporateCodeRoutes,
  {
    path: 'service-fee',
    loadComponent: () =>
      import('./service-fee-page/service-fee-page.component').then(
        (m) => m.ServiceFeePageComponent
      ),
    title: 'service-fee',
  },
  {
    path: 'service-fee-edit/hotel/:id',
    loadComponent: () =>
      import(
        '../../feature/myAlma/service-fee-feature/edit-service-fee/hotel-service-fee/hotel-service-fee.component'
      ).then((m) => m.HotelServiceFeeComponent),
    title: 'edit-hotel-service-fee',
  },
  {
    path: 'service-fee-edit/cab/:id',
    loadComponent: () =>
      import(
        '../../feature/myAlma/service-fee-feature/edit-service-fee/cab-service-fee/cab-service-fee.component'
      ).then((m) => m.CabServiceFeeComponent),
    title: 'edit-cab-service-fee',
  },
  {
    path: 'service-fee-edit/train/:id',
    loadComponent: () =>
      import(
        '../../feature/myAlma/service-fee-feature/edit-service-fee/train-service-fee/train-service-fee.component'
      ).then((m) => m.TrainServiceFeeComponent),
    title: 'edit-train-service-fee',
  },
  {
    path: 'service-fee-edit/cruise/:id',
    loadComponent: () =>
      import(
        '../../feature/myAlma/service-fee-feature/edit-service-fee/cruise-service-fee/cruise-service-fee.component'
      ).then((m) => m.CruiseServiceFeeComponent),
    title: 'edit-cruise-service-fee',
  },
  {
    path: 'service-fee-edit/holidays/:id',
    loadComponent: () =>
      import(
        '../../feature/myAlma/service-fee-feature/edit-service-fee/holidays-service-fee/holidays-service-fee.component'
      ).then((m) => m.HolidaysServiceFeeComponent),
    title: 'edit-holidays-service-fee',
  },
  {
    path: 'service-fee-edit/visa/:id',
    loadComponent: () =>
      import(
        '../../feature/myAlma/service-fee-feature/edit-service-fee/visa-service-fee/visa-service-fee.component'
      ).then((m) => m.VisaServiceFeeComponent),
    title: 'edit-visa-service-fee',
  },
  {
    path: 'service-fee-edit/insurance/:id',
    loadComponent: () =>
      import(
        '../../feature/myAlma/service-fee-feature/edit-service-fee/insurance-service-fee/insurance-service-fee.component'
      ).then((m) => m.InsuranceServiceFeeComponent),
    title: 'edit-insurance-service-fee',
  },
  {
    path: 'service-fee-edit/esim/:id',
    loadComponent: () =>
      import(
        '../../feature/myAlma/service-fee-feature/edit-service-fee/esim-service-fee/esim-service-fee.component'
      ).then((m) => m.ESimServiceFeeComponent),
    title: 'edit-esim-service-fee',
  },
  {
    path: 'service-fee-edit/excursion/:id',
    loadComponent: () =>
      import(
        '../../feature/myAlma/service-fee-feature/edit-service-fee/excursion-service-fee/excursion-service-fee.component'
      ).then((m) => m.ExcursionServiceFeeComponent),
    title: 'edit-excursion-service-fee',
  },
  {
    path: 'service-fee-edit/:serviceType/:id',
    loadComponent: () =>
      import(
        '../../feature/myAlma/service-fee-feature/edit-service-fee/flight-service-fee/flight-service-fee.component'
      ).then((m) => m.FlightServiceFeeComponent),
    title: 'edit-flight-service-fee',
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
  {
    path: 'credit-control',
    loadComponent: () =>
      import('./credit-controll-page/credit-controll-page.component').then(
        (m) => m.CreditControllPageComponent
      ),
    title: 'credit-control',
    children: [
      { path: '', redirectTo: 'list', pathMatch: 'full' },
      {
        path: 'list',
        loadComponent: () =>
          import(
            '../../feature/myAlma/credit-controll-feature/sections/credit-control-list/credit-control-list.component'
          ).then((m) => m.CreditControlListComponent),
        title: 'credit-control-list',
      },
      {
        path: 'create',
        loadComponent: () =>
          import(
            '../../feature/myAlma/credit-controll-feature/sections/create-credit-control/create-credit-control.component'
          ).then((m) => m.CreateCreditControlComponent),
        title: 'create-credit-control',
      },
    ],
  },
  ...RewardProgramRoutes,
  ...almaCashbackRoutes,
  {
    path: 'notification',
    loadComponent: () =>
      import('../notification-page/notification-page.component').then(
        (m) => m.NotificationPageComponent
      ),
    title: 'notification',
  },
  ...sosRoutes,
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
  {
    path: 'booking-trip',
    canActivate: [authGuard],
    canActivateChild: [authGuard],
    loadChildren: () =>
      import('../../feature/booking-trip/booking-trip.route').then(
        (m) => m.BOOKING_TRIP_ROUTES
      ),
  },
  ...chatRoutes,

  ...allbookingRoutes,
  ...walletAdminRoutes,
  ...expenseRoutes
];
