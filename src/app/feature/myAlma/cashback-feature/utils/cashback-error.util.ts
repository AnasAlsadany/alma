import { HttpErrorResponse } from '@angular/common/http';

/**
 * Pulls the most useful message out of a failed cashback call.
 * Handles the Laravel validation body (`message` + `errors`), the plain
 * `{success, message}` body, and blob responses (where the body is a Blob).
 */
export function cashbackErrorMessage(error: unknown): string {
  const httpError = error as HttpErrorResponse;
  const body = httpError?.error;

  if (body && typeof body === 'object' && !(body instanceof Blob)) {
    const errors = (body as { errors?: Record<string, unknown> }).errors;
    if (errors && typeof errors === 'object') {
      const first = Object.values(errors)
        .flat()
        .find((value) => typeof value === 'string' && value.trim() !== '');
      if (typeof first === 'string') {
        return first;
      }
    }

    const message = (body as { message?: unknown }).message;
    if (typeof message === 'string' && message.trim() !== '') {
      return message;
    }
  }

  if (typeof body === 'string' && body.trim() !== '' && !body.includes('<')) {
    return body;
  }

  if (httpError?.status === 403) {
    return 'Access denied. Cashback is only available to platform admins.';
  }

  if (httpError?.status === 404) {
    return 'Not found.';
  }

  return 'Something went wrong. Please try again.';
}
