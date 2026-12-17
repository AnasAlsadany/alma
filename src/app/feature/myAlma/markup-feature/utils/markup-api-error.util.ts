export interface MarkupApiError {
  status: number | null;
  message: string;
  fieldErrors: Record<string, string>;
}

interface ApiErrorBody {
  message?: string;
  errors?: Record<string, string | string[]>;
}

export function toMarkupApiError(error: unknown, fallback: string): MarkupApiError {
  const response = error as { status?: number; error?: ApiErrorBody; message?: string };
  const body = response?.error;
  const fieldErrors: Record<string, string> = {};

  const errors = body?.errors;
  if (errors && typeof errors === 'object') {
    Object.keys(errors).forEach((key) => {
      const value = errors[key];
      const message = Array.isArray(value) ? value[0] : value;
      if (message) {
        fieldErrors[key] = String(message);
      }
    });
  }

  const firstFieldMessage = Object.keys(fieldErrors)
    .map((key) => fieldErrors[key])
    .find((message) => !!message);

  return {
    status: response?.status ?? null,
    message: firstFieldMessage ?? body?.message ?? response?.message ?? fallback,
    fieldErrors,
  };
}

export function markupStatusMessage(status: number | null, fallback: string): string {
  switch (status) {
    case 401:
      return 'Your session expired. Please sign in again.';
    case 403:
      return 'You do not have permission to do that.';
    case 404:
      return 'This record no longer exists.';
    case 422:
      return fallback;
    default:
      return fallback;
  }
}
