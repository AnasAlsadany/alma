import { HttpErrorResponse } from '@angular/common/http';
import { ApiResponse } from '../models/esim-api.model';


export function requireEsimApiData<T>(
  response: ApiResponse<T> | null | undefined,
  fallbackMessage = 'Invalid response from server.',
): T {
  if (
    response == null ||
    typeof response !== 'object' ||
    !('data' in response) ||
    response.data == null
  ) {
    const message =
      response &&
      typeof response === 'object' &&
      typeof (response as { message?: unknown }).message === 'string' &&
      (response as { message: string }).message.trim()
        ? (response as { message: string }).message
        : fallbackMessage;

    throw new HttpErrorResponse({
      status: 502,
      statusText: 'Invalid Response',
      error: { message },
    });
  }

  return response.data;
}
