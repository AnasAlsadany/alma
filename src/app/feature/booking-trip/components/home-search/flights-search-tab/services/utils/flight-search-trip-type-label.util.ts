import { TranslateService } from '@ngx-translate/core';

const TRIP_TYPE_LABEL_KEYS: Record<string, string> = {
  one_way: 'HOME_SEARCH.TRIP.ONE_WAY',
  round_trip: 'HOME_SEARCH.TRIP.ROUND_TRIP',
  multi_city: 'HOME_SEARCH.TRIP.MULTI_CITY',
};

export function resolveFlightTripTypeLabel(
  translate: TranslateService,
  value: string | number,
  fallback: string,
): string {
  const key = TRIP_TYPE_LABEL_KEYS[String(value)];
  return key ? translate.instant(key) : fallback;
}
