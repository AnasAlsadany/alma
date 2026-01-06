import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from '../../feature/Auth/auth.service';
import { catchError, throwError } from 'rxjs';

export const tokenInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const token = authService.getAccessToken();

  if (token) {
    const isInternalRequest = req.url.startsWith('/') || req.url.includes('codetech-sa-dev.com');

    if (isInternalRequest) {
      const authReq = req.clone({
        setHeaders: {
          Authorization: `Bearer ${token}`,
        },
      });

      return next(authReq).pipe(
        catchError((error) => {
          if (error.status === 401 || error.status === 403) {
            authService.logout();
          }
          return throwError(() => error);
        })
      );
    }
  }

  return next(req);
};
