import { ParamMap } from '@angular/router';
import {
  TripBookingType,
  type TripBookingForType,
} from '../../../shared/models/trip-booking-type.model';
import { parseSearchTravelersFromQueryParams } from '../../../utils/helpers/search-travelers.util';
import type { ExcursionType } from '../data-access/models/excursion-type';
import type {
  ApiExcursionType,
  ExcursionSearchRequest,
} from '../data-access/models/excursion-search.model';

export type ExcursionBookingFor = NonNullable<ExcursionSearchRequest['booking_for']>;

/** Maps home-search booking type to excursion API `booking_for`. */
export function mapExcursionBookingFor(
  bookingType: TripBookingForType | null | undefined,
): ExcursionBookingFor {
  if (bookingType === TripBookingType.Lta) return 'lta';
  if (bookingType === TripBookingType.Business) return 'business';
  if (bookingType === TripBookingType.Guest) return 'guest';
  return 'personal';
}

export function toApiExcursionType(type: ExcursionType): ApiExcursionType {
  return type === 'all-activity' ? 'all_activity' : type;
}

export function toUiExcursionType(
  type: ApiExcursionType | string | null | undefined,
): ExcursionType {
  if (type === 'dining' || type === 'movie') {
    return type;
  }
  return 'all-activity';
}

export function parseBookingFor(
  value: string | null | undefined,
): ExcursionSearchRequest['booking_for'] {
  if (
    value === 'personal' ||
    value === 'business' ||
    value === 'lta' ||
    value === 'guest'
  ) {
    return value;
  }
  return undefined;
}

export function buildExcursionSearchRequest(input: {
  excursionType: ApiExcursionType;
  locationId: number;
  activityDate: string;
  adults?: number;
  bookingFor?: ExcursionSearchRequest['booking_for'];
  travelers?: ExcursionSearchRequest['travelers'];
  categoryId?: number;
  time?: string;
}): ExcursionSearchRequest | null {
  if (!input.locationId || !input.activityDate) {
    return null;
  }
  if (input.excursionType === 'dining' && !input.time) {
    return null;
  }

  const travelers = (input.travelers ?? []).filter(
    (traveler) => Number(traveler.traveler_id) > 0,
  );
  const adults = Math.min(
    20,
    Math.max(1, input.adults || travelers.length || 1),
  );

  return {
    excursion_type: input.excursionType,
    location_id: input.locationId,
    activity_date: input.activityDate,
    adults,
    booking_for: input.bookingFor,
    travelers: travelers.length ? travelers : undefined,
    category_id:
      input.excursionType === 'all_activity' &&
      input.categoryId != null &&
      input.categoryId > 0
        ? input.categoryId
        : undefined,
    time: input.excursionType === 'dining' ? input.time : undefined,
    per_page: 20,
  };
}

export function parseExcursionSearchFromParams(
  params: ParamMap,
  uiType: ExcursionType,
): ExcursionSearchRequest | null {
  const locationId = Number(params.get('location_id'));
  const activityDate = params.get('activity_date') ?? '';
  const travelers = parseSearchTravelersFromQueryParams({
    travelers: params.get('travelers') ?? '',
  });
  const categoryId = Number(params.get('category_id'));

  return buildExcursionSearchRequest({
    excursionType: toApiExcursionType(uiType),
    locationId,
    activityDate,
    adults: Number(params.get('adults')) || undefined,
    bookingFor: parseBookingFor(params.get('booking_for')),
    travelers,
    categoryId: Number.isFinite(categoryId) ? categoryId : undefined,
    time: params.get('time') || undefined,
  });
}
