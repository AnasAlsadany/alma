export function extractInvoiceProfileErrorMessage(error: unknown, fallback: string): string {
  const apiError = (
    error as {
      error?: {
        message?: string;
        errors?: Record<string, string | string[]>;
      };
    }
  )?.error;

  if (apiError?.errors) {
    const messages = Object.values(apiError.errors)
      .flatMap((value) => (Array.isArray(value) ? value : [value]))
      .map((message) => String(message).trim())
      .filter(Boolean);

    if (messages.length > 0) {
      return messages.join(' ');
    }
  }

  if (apiError?.message) {
    return apiError.message;
  }

  return fallback;
}
