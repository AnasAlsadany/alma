import { HttpErrorResponse } from '@angular/common/http';

function formatValidationErrors(
  errors: Record<string, string[] | string> | undefined | null,
): string | null {
  if (!errors || typeof errors !== 'object') {
    return null;
  }

  const messages = Object.values(errors)
    .flatMap((value) => (Array.isArray(value) ? value : [value]))
    .map((message) => String(message).trim())
    .filter(Boolean);

  return messages.length > 0 ? messages.join(' ') : null;
}

export function travelPolicyErrorFromResponse(err: HttpErrorResponse): string {
  const body = err.error as { errors?: Record<string, string[] | string>; message?: string } | null;
  return formatValidationErrors(body?.errors) ?? body?.message ?? 'An unexpected error occurred.';
}
