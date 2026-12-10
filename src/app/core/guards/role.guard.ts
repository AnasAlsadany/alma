import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { catchError, map, of } from 'rxjs';
import { AuthService } from '../../feature/Auth/auth.service';
import { DelegatedAccessService } from '../../feature/delegated-access/delegated-access.service';
import { tmcCanOpenCorporateUrl } from '../../feature/delegated-access/corporate-route-permission';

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
  const delegated = inject(DelegatedAccessService);
  const toastr = inject(ToastrService);
  const translate = inject(TranslateService);

  if (!authService.getAccessToken()) {
    router.navigate(['/login']);
    return false;
  }

  const userRole = authService.getCurrentUser()?.role;
  if (userRole === 'corporate_admin' || delegated.managesCorporate()) {
    if (delegated.managesCorporate() && !tmcCanOpenCorporateUrl(state.url, (key) => delegated.can(key))) {
      toastr.error(translate.instant('DELEGATED.PERMISSION_DENIED'));
      if (!state.url.includes('/corporate/help-center')) {
        router.navigate(['/corporate/help-center']);
      }
      return false;
    }
    return true;
  }

  if (
    userRole === 'employee' &&
    authService.getCurrentUser()?.can_be_approver === true &&
    (state.url.includes('/corporate/approval-queue') ||
      state.url.includes('/corporate/booking-trip/flights/e-ticket') ||
      state.url.includes('/corporate/booking-trip/trains/e-ticket'))
  ) {
    return true;
  }

  if (delegated.isTmcUser()) {
    router.navigate(['/staff/select-company']);
    return false;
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
    const delegated = inject(DelegatedAccessService);
    const onSelectCompany = state.url.includes('/staff/select-company');
    if (delegated.managesCorporate() && onSelectCompany) {
      const toastr = inject(ToastrService);
      const translate = inject(TranslateService);
      return delegated.exit().pipe(
        map(() => true),
        catchError((error) => {
          toastr.error(error?.error?.message || translate.instant('DELEGATED.EXIT_FAILED'));
          router.navigate(['/corporate']);
          return of(false);
        }),
      );
    }
    if (delegated.managesCorporate()) {
      router.navigate(['/corporate']);
      return false;
    }
    return true;
  }

  router.navigate(['/login']);
  return false;
};
