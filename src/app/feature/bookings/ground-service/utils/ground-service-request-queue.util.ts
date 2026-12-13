export const GROUND_SERVICE_REQUEST_QUEUE_QUERY = 'queue';

export function isGroundServiceRequestQueue(
  queryValue: string | null | undefined,
): boolean {
  return queryValue === '1' || queryValue === 'true';
}

export function requestQueueDetailsQuery(): Record<string, string> {
  return { [GROUND_SERVICE_REQUEST_QUEUE_QUERY]: '1' };
}
