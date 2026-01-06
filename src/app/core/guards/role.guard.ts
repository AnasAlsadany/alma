import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { AuthService } from '../../feature/Auth/auth.service';

// Guard for Admin Role
export const adminGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);
  const authService = inject(AuthService);

  const userRole = authService.getCurrentUser()?.role;

  if (userRole === 'super_admin' && authService.getAccessToken()) {
    return true;
  }

  router.navigate(['/login']);
  return false;
};

// Guard for Corporate Role
export const corporateGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);
  const authService = inject(AuthService);

  const userRole = authService.getCurrentUser()?.role;

  if (userRole === 'corporate_admin' && authService.getAccessToken()) {
    return true;
  }

  router.navigate(['/login']);
  return false;
};

// Guard for Staff Role
export const staffGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);
  const authService = inject(AuthService);

  const userRole = authService.getCurrentUser()?.role;

  if (userRole === 'employee' && authService.getAccessToken()) {
    return true;
  }

  router.navigate(['/login']);
  return false;
};
