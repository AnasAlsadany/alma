import { HttpErrorResponse, HttpInterceptorFn, HttpParams, HttpResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { catchError, map, throwError } from 'rxjs';
import { environment } from '../../../environments/environment.development';
import { AuthService } from '../../feature/Auth/auth.service';
import { DelegatedAccessService } from '../../feature/delegated-access/delegated-access.service';

export const tokenInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const delegated = inject(DelegatedAccessService);
  const router = inject(Router);
  const toastr = inject(ToastrService);
  const token = authService.getAccessToken();

  let outgoing = req;
  if (token) {
    if (isInternalRequest(req.url)) {
      outgoing = req.clone({
        setHeaders: { Authorization: `Bearer ${token}` },
      });
    }
  }

  if (shouldBlockBooking(outgoing.url, outgoing.method, delegated)) {
    notifyContextRequired(router, toastr);
    return throwError(() => new HttpErrorResponse({
      status: 403,
      error: {
        error_code: 'delegated_context_required',
        message: delegatedMessage('context'),
      },
    }));
  }

  if (shouldRewriteTravelers(outgoing.url, outgoing.method, delegated)) {
    outgoing = outgoing.clone({
      url: `${environment.API_URL}/api/users/my-employees`,
      params: new HttpParams().set('page', '1').set('per_page', '100'),
    });
    return next(outgoing).pipe(
      map((event) => event instanceof HttpResponse
        ? event.clone({ body: mapEmployeesToTravelers(event.body) })
        : event),
      catchError((error) => handleStatus(error, authService, router, toastr, !!token)),
    );
  }

  return next(outgoing).pipe(
    catchError((error) => handleStatus(error, authService, router, toastr, !!token && isInternalRequest(req.url))),
  );
};

function isInternalRequest(url: string): boolean {
  if (url.includes('/assets/')) {
    return false;
  }
  return url.startsWith('/') || url.includes('codetech-sa-dev.com');
}

function shouldBlockBooking(url: string, method: string, delegated: DelegatedAccessService): boolean {
  if (method !== 'POST' || !delegated.isTmcUser() || !isBookingCreate(url)) {
    return false;
  }
  return !delegated.can('bookings.manage');
}

function shouldRewriteTravelers(url: string, method: string, delegated: DelegatedAccessService): boolean {
  if (method !== 'GET' || !delegated.managesCorporate() || url.includes('/my-employees')) {
    return false;
  }
  return /\/travelers$/.test(pathname(url));
}

function isBookingCreate(url: string): boolean {
  return /\/bookings$/.test(pathname(url));
}

function isPreAuthRequest(url: string | null | undefined): boolean {
  const path = pathname(url || '');
  return /\/auth\/(login|resend-otp|verify-otp|verify-reset-otp|forgot-password|reset-password)$/.test(path);
}

function pathname(url: string): string {
  try {
    return new URL(url, 'http://local').pathname;
  } catch {
    return url.split('?')[0];
  }
}

function mapEmployeesToTravelers(body: unknown): unknown {
  const travelers = employeeRows(body)
    .map((item: any) => {
      const profile = item?.staff_profile ?? item?.profile ?? {};
      const id = Number(item?.user_id ?? profile?.user_id ?? item?.id);
      const name = employeeName(item, profile);
      return {
        id,
        name,
        email: item?.email ?? profile?.email ?? '',
        phone: item?.phone_number ?? profile?.phone_number ?? '',
        type: 'user',
        traveler_type: 'user',
        has_complete_profile: true,
        role: 'employee',
        relationship: '',
        source_id: id,
        source_table: 'users',
      };
    })
    .filter((item) => Number.isFinite(item.id) && item.id > 0 && !!item.name);

  return {
    status: true,
    success: true,
    message: '',
    data: travelers,
    travelers,
    total: travelers.length,
  };
}

function employeeRows(body: unknown): any[] {
  if (Array.isArray(body)) {
    return body;
  }
  if (!body || typeof body !== 'object') {
    return [];
  }
  const data = (body as Record<string, any>)['data'];
  if (Array.isArray(data)) {
    return data;
  }
  if (data && typeof data === 'object') {
    const nested = data as Record<string, unknown>;
    for (const key of ['data', 'users', 'employees', 'travelers']) {
      if (Array.isArray(nested[key])) {
        return nested[key] as any[];
      }
    }
  }
  return [];
}

function employeeName(item: any, profile: any): string {
  const joined = [profile?.first_name ?? item?.first_name, profile?.middle_name ?? item?.middle_name, profile?.last_name ?? item?.last_name]
    .filter(Boolean)
    .join(' ')
    .trim();
  return String(item?.name ?? profile?.name ?? joined).trim();
}

function handleStatus(
  error: HttpErrorResponse,
  authService: AuthService,
  router: Router,
  toastr: ToastrService,
  authenticated: boolean,
) {
  if (!authenticated) {
    return throwError(() => error);
  }
  if (error.status === 401 && !isPreAuthRequest(error.url)) {
    authService.logout();
  }
  if (error.status === 403 && error.error?.error_code === 'delegated_context_required') {
    notifyContextRequired(router, toastr);
  }
  if (error.status === 403 && error.error?.error_code === 'delegated_permission_denied') {
    toastr.error(delegatedMessage('permission'));
  }
  return throwError(() => error);
}

function notifyContextRequired(router: Router, toastr: ToastrService): void {
  toastr.error(delegatedMessage('context'));
  if (!router.url.includes('/staff/select-company')) {
    router.navigate(['/staff/select-company']);
  }
}

function delegatedMessage(kind: 'context' | 'permission'): string {
  const arabic = typeof localStorage !== 'undefined' && localStorage.getItem('app_lang') === 'ar';
  if (kind === 'permission') {
    return arabic ? 'لا توجد صلاحية.' : 'You do not have permission for this action.';
  }
  return arabic ? 'اختار شركة قبل ما تكمل.' : 'Choose a company before booking.';
}
