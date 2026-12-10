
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
// import { groundServicesRoutes } from '../ground-services-page/groundServices.routes';
import { CONTENT_CONTROL_ROUTES } from '../content-control/content-control.routes';
import { paymentGatewayRoutes } from '../../feature/payment-gateway-feature/alma.routes';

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
    path: 'ma-assignments',
    loadComponent: () =>
      import('../../feature/myAlma/ma-assignments/ma-assignment-list.component').then(
        (m) => m.MaAssignmentListComponent,
      ),
    title: 'MA assignments',
  },
  {
    path: 'ma-assignments/add',
    loadComponent: () =>
      import('../../feature/myAlma/ma-assignments/ma-assignment-form.component').then(
        (m) => m.MaAssignmentFormComponent,
      ),
    title: 'Add MA assignment',
  },
  {
    path: 'ma-assignments/edit/:id',
    loadComponent: () =>
      import('../../feature/myAlma/ma-assignments/ma-assignment-form.component').then(
        (m) => m.MaAssignmentFormComponent,
      ),
    title: 'Edit MA assignment',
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
    path: 'markup',
    loadComponent: () =>
      import(
        '../../feature/myAlma/markup-feature/pages/markup-page.component'
      ).then((m) => m.MarkupPageComponent),
    title: 'markup',
  },
  {
    path: 'markup/add',
    loadComponent: () =>
      import(
        '../../feature/myAlma/markup-feature/add-markup/add-markup.component'
      ).then((m) => m.AddMarkupComponent),
    title: 'add-markup',
  },
  {
    path: 'markup/add/:type',
    loadComponent: () =>
      import(
        '../../feature/myAlma/markup-feature/markup-edit/markup-edit.component'
      ).then((m) => m.MarkupEditComponent),
    title: 'add-markup',
  },
  {
    path: 'markup/edit/:type/:id',
    loadComponent: () =>
      import(
        '../../feature/myAlma/markup-feature/markup-edit/markup-edit.component'
      ).then((m) => m.MarkupEditComponent),
    title: 'edit-markup',
  },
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
    children: [
      {
        path: 'settings',
        loadComponent: () =>
          import('../../feature/notification-feature/components/notification-settings/notification-settings.component').then(
            (m) => m.NotificationSettingsComponent
          ),
        title: 'Notification Settings',
      },
      {
        path: '',
        loadComponent: () =>
          import('../notification-page/notification-page.component').then(
            (m) => m.NotificationPageComponent
          ),
        title: 'notification',
      }
    ]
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
  {
    path: 'activity-log',
    loadComponent: () =>
      import('../activity-log-page/activity-log-page.component').then(
        (m) => m.ActivityLogPageComponent
      ),
    title: 'Activity Log',
  },
  {
    path: 'activity-log-details/:id',
    loadComponent: () =>
      import('../../feature/activity-log-feature/components/activity-log-details/activity-log-details.component').then(
        (m) => m.ActivityLogDetailsComponent
      ),
    title: 'Activity Log Details',
  },
  // ...groundServicesRoutes,
  ...paymentGatewayRoutes,
  {
    path: 'label-management',
    loadComponent: () =>
      import(
        '../../feature/myAlma/label-management/label-management-list/label-management-list.component'
      ).then((m) => m.LabelManagementListComponent),
    title: 'Label Management',
  },
  {
    path: 'label-management/add',
    loadComponent: () =>
      import(
        '../../feature/myAlma/label-management/label-form/label-form.component'
      ).then((m) => m.LabelFormComponent),
    title: 'Add Label',
  },
  {
    path: 'label-management/edit/:id',
    loadComponent: () =>
      import(
        '../../feature/myAlma/label-management/label-form/label-form.component'
      ).then((m) => m.LabelFormComponent),
    title: 'Edit Label',
  },
  {
    path: 'general-settings',
    loadComponent: () =>
      import(
        '../../feature/myAlma/general-settings/general-settings.component'
      ).then((m) => m.GeneralSettingsComponent),
    title: 'General Settings',
  },
  {
    path: 'email-template',
    loadComponent: () =>
      import(
        '../../feature/myAlma/email-template/email-template-list/email-template-list.component'
      ).then((m) => m.EmailTemplateListComponent),
    title: 'Email Template',
  },
  {
    path: 'email-template/add',
    loadComponent: () =>
      import(
        '../../feature/myAlma/email-template/email-form/email-form.component'
      ).then((m) => m.EmailFormComponent),
    title: 'Add Email Template',
  },
  {
    path: 'email-template/edit/:id',
    loadComponent: () =>
      import(
        '../../feature/myAlma/email-template/email-form/email-form.component'
      ).then((m) => m.EmailFormComponent),
    title: 'Edit Email Template',
  },
  {
path: 'content-control',
    loadComponent: () =>
      import('../content-control/content-control.component').then(
        (m) => m.ContentControlComponent
      ),
    title: 'Content Control',
    children: CONTENT_CONTROL_ROUTES,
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
    path: 'active-bookings',
    loadChildren: () =>
      import('../Bookings-pages/active-bookings-pages/active-bookings.routes').then(
        (m) => m.ACTIVE_BOOKINGS_ROUTES
      ),
    title: 'Active Bookings',
  },
  {
    path: 'import-pnr',
    loadChildren: () =>
      import('../Bookings-pages/import-pnr-pages/import-pnr.routes').then(
        (m) => m.IMPORT_PNR_ROUTES
      ),
    title: 'Import PNR',
  },
  {
    path: 'manual-booking',
    loadChildren: () =>
      import('../Bookings-pages/manual-booking-page/manual-booking.routes').then(
        (m) => m.MANUAL_BOOKING_ROUTES
      ),
    title: 'Manual Booking',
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
  },

  {
    path: 'announcement',
    loadChildren: () =>
      import('../../feature/myAlma/announcement-feature/announcement.routes').then(
        (m) => m.ANNOUNCEMENT_ROUTES
      ),
    title: 'Announcement',
  },
];

