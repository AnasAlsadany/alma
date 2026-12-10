import { HttpErrorResponse } from '@angular/common/http';

export function getDashboardErrorMessage(
  error: unknown,
  fallback = 'Failed to load dashboard data. Please try again.',
): string {
  if (error instanceof HttpErrorResponse) {
    const response = error.error;
    if (
      typeof response === 'object' &&
      response !== null &&
      'message' in response &&
      typeof (response as { message: unknown }).message === 'string'
    ) {
      return (response as { message: string }).message;
    }
  }

  if (error instanceof Error && error.message) {
    return error.message;
  }

  return fallback;
}
