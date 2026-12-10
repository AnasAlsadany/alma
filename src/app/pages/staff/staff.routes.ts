import { Routes } from '@angular/router';
import { dashboardRoutes } from '../dashboard/dashboard.routes';
import { authGuard } from '../../core/guards/auth.guard';
import { sosRoutes } from '../sos-page/sos.routes';
import { chatRoutes } from '../live-chat/chat.routes';
import { expenseRoutes } from '../expense-page/expense.routes';

export const staffRoutes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  {
    path: 'dashboard',
    loadComponent: () => import('../dashboard/dashboard.component').then(m => m.DashboardComponent),
    title: 'dashboard',
    children: [...dashboardRoutes],
  },
  {
    path: 'select-company',
    loadComponent: () =>
      import('../../feature/delegated-access/select-company/select-company.component').then(
        (m) => m.SelectCompanyComponent,
      ),
    title: 'Select company',
    canActivate: [authGuard],
  },
  {
    path: 'faq',
    loadComponent: () => import('../../feature/help/faq/faq-user/faq-user.component').then(m => m.FaqUserComponent),
    title: 'faq',
  },
  {
    path: 'profile',
    loadComponent: () => import('../../feature/profile/profile2/profile2.component').then(m => m.Profile2Component),
    title: 'Profile',
  },
  {
    path: 'privacy-policy',
    loadComponent: () => import('../privacy-policy/privacy-policy/privacy-policy.component').then(m => m.PrivacyPolicyComponent),
    title: 'Privacy Policy',
  },
  {
    path: 'terms',
    loadComponent: () => import('../privacy-policy/terms-conditions/terms-conditions.component').then(m => m.TermsConditionsComponent),
    title: 'Terms of Service',
  },
  {
    path: 'totp-management',
    loadComponent: () => import('../../feature/Auth/totp-management/totp-management.component').then(m => m.TOTPManagementComponent),
    title: 'TOTP Management',
    canActivate: [authGuard],
  },
  {
    path: 'totp-setup',
    loadComponent: () => import('../../feature/Auth/totp-setup/totp-setup.component').then(m => m.TOTPSetupComponent),
    title: 'TOTP Setup',
    canActivate: [authGuard],
    canActivateChild: [authGuard],
  },
  {
    path: 'wallet',
    loadComponent: () => import('../wallet/wallet.component').then(m => m.WalletPageComponent),
    title: 'Wallet',
  },
  {
    path: 'notification',
    loadComponent: () => import('../notification-page/notification-page.component').then(m => m.NotificationPageComponent),
    title: 'notification',
  },
  ...sosRoutes,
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
    loadComponent: () => import('../concierge-chat-pages/concierge-chat-pages.component').then(m => m.ConciergeChatPagesComponent),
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
    path: 'contact-us',
    loadComponent: () => import('../contact-us-page/contact-us-page.component').then(m => m.ContactUsPageComponent),
    title: 'Contact Us',
  } ,
  {
    path: 'customer-support',
    loadComponent: () => import('../customer-support-page/customer-support-page.component').then(m => m.CustomerSupportPageComponent),
    title: 'Customer Support',
  },
  ...chatRoutes,
  {
    path: 'faq',
    loadComponent: () => import('../help/faq-page/faq-page.component').then(m => m.FaqPageComponent),
    title: 'FAQ',
  },
  {
    path: 'my-trips',
    loadChildren: () => import('../my-trips-page/my-trips.routes').then(m => m.MY_TRIPS_ROUTES),
    title: 'My Trips',
  },
  ...expenseRoutes,
];
