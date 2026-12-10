import type {
  ExcursionBookingContext,
  ExcursionCreateBookingRequest,
} from '../data-access/models/excursion-booking-flow.model';

export interface ExcursionBookingRequestExtras {
  paymentMethod?: 'wallet' | 'amazon';
  bookingStatus?: 'hold' | 'confirmed';
  specialRequests?: string;
  trNumber?: string;
}

/**
 * Shared body for activity details / related POSTs.
 * Exact field set and conditionals preserved from ExcursionBookingStore.
 */
export function buildSharedBody(
  ctx: ExcursionBookingContext,
): Record<string, unknown> {
  const body: Record<string, unknown> = {
    excursion_type: ctx.excursionType,
    location_id: ctx.locationId,
    activity_date: ctx.activityDate,
    adults: ctx.adults,
    children: ctx.children ?? 0,
    infants: ctx.infants ?? 0,
    booking_for: ctx.bookingFor,
  };
  if (ctx.travelers.length) {
    body['travelers'] = ctx.travelers;
  }
  if (ctx.excursionType === 'dining' && ctx.time) {
    body['time'] = ctx.time;
  }
  return body;
}

/**
 * Validates context and builds the typed create-booking request.
 * Returns null when required fields for the excursion type are missing.
 */
export function buildBookingRequest(
  ctx: ExcursionBookingContext | null | undefined,
  extras: ExcursionBookingRequestExtras,
): ExcursionCreateBookingRequest | null {
  const isMovie = ctx?.excursionType === 'movie';
  if (!ctx?.activityId || !ctx.activityDate) {
    return null;
  }
  if (!isMovie && (!ctx.packageId || !ctx.locationId)) {
    return null;
  }
  if (isMovie && (!ctx.movieShowtimeId || !ctx.seatIds?.length || !ctx.termsAccepted)) {
    return null;
  }
  if (!ctx.travelers.length) {
    return null;
  }
  if (ctx.excursionType === 'dining' && !ctx.time) {
    return null;
  }
  const request: ExcursionCreateBookingRequest = {
    booking_for: ctx.bookingFor,
    activity_id: ctx.activityId,
    activity_date: ctx.activityDate,
    adults: ctx.adults,
    children: ctx.children ?? 0,
    infants: ctx.infants ?? 0,
    travelers: ctx.travelers.map((traveler) => ({
      traveler_type: traveler.traveler_type,
      traveler_id: traveler.traveler_id,
      passenger_type: traveler.passenger_type ?? 'adult',
    })),
  };
  if (!isMovie) {
    request.package_id = ctx.packageId;
    request.location_id = ctx.locationId;
  } else {
    request.movie_showtime_id = ctx.movieShowtimeId;
    request.seat_ids = ctx.seatIds;
    request.terms_accepted = true;
    if (ctx.meals?.length) {
      request.meals = ctx.meals;
    }
  }
  if (extras.bookingStatus === 'hold') {
    request.booking_status = 'hold';
  } else {
    request.payment_method = extras.paymentMethod ?? 'wallet';
  }
  if (ctx.excursionType === 'dining' && ctx.time) {
    request.time = ctx.time;
  }
  if (ctx.tripName) {
    request.trip_name = ctx.tripName;
  }
  if (extras.specialRequests) {
    request.special_requests = extras.specialRequests;
  }
  if (extras.trNumber) {
    request.tr_number = extras.trNumber;
  }
  return request;
}

/**
 * Maps typed create-booking request → HTTP body for POST /api/excursion/bookings.
 */
export function toBookingBody(
  request: ExcursionCreateBookingRequest,
): Record<string, unknown> {
  const body: Record<string, unknown> = {
    booking_for: request.booking_for,
    activity_id: request.activity_id,
    activity_date: request.activity_date,
    adults: request.adults,
    children: request.children ?? 0,
    infants: request.infants ?? 0,
    travelers: request.travelers,
  };
  if (request.movie_showtime_id) {
    body['movie_showtime_id'] = request.movie_showtime_id;
    body['seat_ids'] = request.seat_ids;
    body['terms_accepted'] = true;
    if (request.meals?.length) {
      body['meals'] = request.meals;
    }
  } else {
    body['package_id'] = request.package_id;
    body['location_id'] = request.location_id;
  }
  if (request.payment_method) {
    body['payment_method'] = request.payment_method;
  }
  if (request.booking_status) {
    body['booking_status'] = request.booking_status;
  }
  if (request.time) {
    body['time'] = request.time;
  }
  if (request.trip_name) {
    body['trip_name'] = request.trip_name;
  }
  if (request.special_requests) {
    body['special_requests'] = request.special_requests;
  }
  if (request.tr_number) {
    body['tr_number'] = request.tr_number;
  }
  return body;
}
