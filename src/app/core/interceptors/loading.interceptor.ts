import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { finalize } from 'rxjs/operators';
import { LoadingService } from '../services/loading.service';

export const loadingInterceptor: HttpInterceptorFn = (req, next) => {
  const loadingService = inject(LoadingService);

  // Skip loading for certain requests (optional)
  const skipLoading = req.headers.get('skip-loading');
  if (skipLoading) {
    return next(req);
  }

  // Show loading
  loadingService.show();

  return next(req).pipe(
    finalize(() => {
      // Hide loading when request completes (success or error)
      loadingService.hide();
    })
  );
};
