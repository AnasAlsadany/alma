import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../feature/Auth/auth.service';

export const otpGuard = () => {
  const authService = inject(AuthService);
  const router = inject(Router);




  if (authService.isInOtpStep()) {
    return true;
  }

  router.navigate(['/login']);
  return false;
};
