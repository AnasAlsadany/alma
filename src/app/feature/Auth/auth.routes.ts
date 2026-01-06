import { Routes } from '@angular/router';
import { authGuard, notAuthGuard } from '../../core/guards/auth.guard';

export const authRoutes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./login/login.component').then(m => m.LoginComponent),
    title: 'Login',
    canActivate: [notAuthGuard],
  },
  {
    path: 'forget-password',
    loadComponent: () => import('./forget-password/forget-password.component').then(m => m.ForgetPasswordComponent),
    title: 'Forget Password',
  },
  {
    path: 'otp-verify',
    loadComponent: () => import('./otp-verify/otp-verify.component').then(m => m.OtpVerifyComponent),
    title: 'OTP Verification',
  },
  {
    path: 'reset-password',
    loadComponent: () => import('./reset-password/reset-password.component').then(m => m.ResetPasswordComponent),
    title: 'Reset Password',
  },
  {
    path: 'totp-login',
    loadComponent: () => import('./totp-login/totp-login.component').then(m => m.TOTPLoginComponent),
    title: 'TOTP Login',
    canActivate: [notAuthGuard],
  }
];
