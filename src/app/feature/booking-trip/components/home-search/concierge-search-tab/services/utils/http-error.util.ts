interface ApiErrorBody {
  message?: string;
  errors?: Record<string, string[] | string>;
}

export function extractApiErrorMessage(error: unknown, fallback = ''): string {
  const body = (error as { error?: ApiErrorBody })?.error;
  if (!body) {
    return fallback;
  }

  const fieldMessages = Object.values(body.errors ?? {})
    .flatMap((value) => (Array.isArray(value) ? value : [value]))
    .filter((value): value is string => typeof value === 'string' && value.length > 0);

  if (fieldMessages.length) {
    return fieldMessages.join('<br>');
  }

  return body.message || fallback;
}
