import { Routes } from '@angular/router';
import { dashboardRoutes } from '../dashboard/dashboard.routes';
import { authGuard } from '../../core/guards/auth.guard';
import { sosRoutes } from '../sos-page/sos.routes';
import { chatRoutes } from '../live-chat/chat.routes';

export const staffRoutes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  {
    path: 'dashboard',
    loadComponent: () => import('../dashboard/dashboard.component').then(m => m.DashboardComponent),
    title: 'dashboard',
    children: [...dashboardRoutes],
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
    path: 'concierge-chat',
    loadComponent: () => import('../concierge-chat-pages/concierge-chat-pages.component').then(m => m.ConciergeChatPagesComponent),
    title: 'Concierge Chat',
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

];
