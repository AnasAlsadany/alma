import { HttpRequest, HttpHandlerFn, HttpEvent } from '@angular/common/http';
import { Observable } from 'rxjs';

export function authHttpInterceptor(
  request: HttpRequest<unknown>,
  next: HttpHandlerFn
): Observable<HttpEvent<unknown>> {
  // Add withCredentials: true to all requests to ensure cookies are sent
  const authReq = request.clone({
    withCredentials: true 
  });

  return next(authReq);
}
