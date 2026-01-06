import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../feature/Auth/auth.service';

export const authGuard = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.isAuthenticated() && authService.getAccessToken() && authService.getCurrentUser()) {
    return true;
  }

  // if (!authService.redirectToAppropriatePage(router)) {
  //   return false;
  // }

  router.navigate(['/login']);
  return false;
};

export const notAuthGuard = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (!authService.isAuthenticated()) {
    return true;
  }

  // if (!authService.redirectToAppropriatePage(router)) {
  //   return false;
  // }

  router.navigate(['/']);
  return false;
};
