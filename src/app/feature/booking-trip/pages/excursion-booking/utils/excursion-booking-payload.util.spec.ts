import type {
  ExcursionBookingContext,
  ExcursionCreateBookingRequest,
} from '../data-access/models/excursion-booking-flow.model';
import {
  buildBookingRequest,
  buildSharedBody,
  toBookingBody,
} from './excursion-booking-payload.util';

/**
 * Documented pre-extract behavior (from ExcursionBookingStore):
 *
 * buildSharedBody(ctx):
 *   Always: excursion_type, location_id, activity_date, adults,
 *           children ?? 0, infants ?? 0, booking_for
 *   If travelers.length > 0: travelers
 *   If dining AND time: time
 *
 * buildBookingRequest(ctx, extras):
 *   null when missing activityId/activityDate
 *   null when non-movie missing packageId or locationId
 *   null when movie missing showtime/seats/termsAccepted
 *   null when travelers empty
 *   null when dining without time
 *   else typed request; hold → booking_status, else payment_method (default wallet)
 *   children/infants default 0; passenger_type default 'adult'
 *
 * toBookingBody(request):
 *   Always: booking_for, activity_id, activity_date, adults, children ?? 0,
 *           infants ?? 0, travelers
 *   If movie_showtime_id: movie fields + terms_accepted true (+ meals if any)
 *   Else: package_id, location_id
 *   Optional: payment_method, booking_status, time, trip_name,
 *             special_requests, tr_number when truthy
 */

function baseActivityCtx(
  overrides: Partial<ExcursionBookingContext> = {},
): ExcursionBookingContext {
  return {
    activityId: 16,
    excursionType: 'all_activity',
    locationId: 4,
    activityDate: '2026-07-31',
    adults: 1,
    children: 0,
    infants: 0,
    bookingFor: 'business',
    travelers: [
      { traveler_type: 'employee', traveler_id: 10, passenger_type: 'adult' },
    ],
    packageId: 88,
    ...overrides,
  };
}

describe('excursion-booking-payload.util', () => {
  describe('buildSharedBody', () => {
    it('includes required fields and defaults children/infants to 0', () => {
      const ctx = baseActivityCtx({
        children: undefined as unknown as number,
        infants: undefined as unknown as number,
      });
      expect(buildSharedBody(ctx)).toEqual({
        excursion_type: 'all_activity',
        location_id: 4,
        activity_date: '2026-07-31',
        adults: 1,
        children: 0,
        infants: 0,
        booking_for: 'business',
        travelers: ctx.travelers,
      });
    });

    it('omits travelers when the array is empty', () => {
      const body = buildSharedBody(baseActivityCtx({ travelers: [] }));
      expect(body['travelers']).toBeUndefined();
      expect(body).toEqual({
        excursion_type: 'all_activity',
        location_id: 4,
        activity_date: '2026-07-31',
        adults: 1,
        children: 0,
        infants: 0,
        booking_for: 'business',
      });
    });

    it('passes through children/infants (Senior UI maps to infants upstream)', () => {
      expect(
        buildSharedBody(
          baseActivityCtx({ adults: 2, children: 1, infants: 3 }),
        ),
      ).toEqual(
        jasmine.objectContaining({
          adults: 2,
          children: 1,
          infants: 3,
        }),
      );
    });

    it('adds time only for dining when time is set', () => {
      const withTime = buildSharedBody(
        baseActivityCtx({
          excursionType: 'dining',
          time: '19:30',
        }),
      );
      expect(withTime['time']).toBe('19:30');

      const diningNoTime = buildSharedBody(
        baseActivityCtx({ excursionType: 'dining', time: undefined }),
      );
      expect(diningNoTime['time']).toBeUndefined();

      const activityWithTime = buildSharedBody(
        baseActivityCtx({ time: '19:30' }),
      );
      expect(activityWithTime['time']).toBeUndefined();
    });
  });

  describe('buildBookingRequest', () => {
    it('returns null for missing context / activityId / activityDate', () => {
      expect(buildBookingRequest(null, {})).toBeNull();
      expect(
        buildBookingRequest(baseActivityCtx({ activityId: 0 }), {}),
      ).toBeNull();
      expect(
        buildBookingRequest(baseActivityCtx({ activityDate: '' }), {}),
      ).toBeNull();
    });

    it('returns null for non-movie when packageId or locationId missing', () => {
      expect(
        buildBookingRequest(baseActivityCtx({ packageId: undefined }), {}),
      ).toBeNull();
      expect(
        buildBookingRequest(baseActivityCtx({ locationId: 0 }), {}),
      ).toBeNull();
    });

    it('returns null for movie when showtime, seats, or terms missing', () => {
      const movieBase = baseActivityCtx({
        excursionType: 'movie',
        packageId: undefined,
        locationId: 0,
        movieShowtimeId: 9,
        seatIds: [1, 2],
        termsAccepted: true,
      });
      expect(
        buildBookingRequest({ ...movieBase, movieShowtimeId: undefined }, {}),
      ).toBeNull();
      expect(
        buildBookingRequest({ ...movieBase, seatIds: [] }, {}),
      ).toBeNull();
      expect(
        buildBookingRequest({ ...movieBase, termsAccepted: false }, {}),
      ).toBeNull();
    });

    it('returns null when travelers empty or dining without time', () => {
      expect(
        buildBookingRequest(baseActivityCtx({ travelers: [] }), {}),
      ).toBeNull();
      expect(
        buildBookingRequest(
          baseActivityCtx({ excursionType: 'dining', time: undefined }),
          {},
        ),
      ).toBeNull();
    });

    it('builds activity request with wallet default and traveler passenger_type fallback', () => {
      const request = buildBookingRequest(
        baseActivityCtx({
          adults: 2,
          children: 1,
          infants: 1,
          travelers: [
            { traveler_type: 'employee', traveler_id: 10 },
            {
              traveler_type: 'guest',
              traveler_id: 11,
              passenger_type: 'child',
            },
          ],
          tripName: 'Team outing',
        }),
        { specialRequests: 'Window', trNumber: 'TR-1' },
      );

      expect(request).toEqual({
        booking_for: 'business',
        activity_id: 16,
        activity_date: '2026-07-31',
        adults: 2,
        children: 1,
        infants: 1,
        travelers: [
          {
            traveler_type: 'employee',
            traveler_id: 10,
            passenger_type: 'adult',
          },
          {
            traveler_type: 'guest',
            traveler_id: 11,
            passenger_type: 'child',
          },
        ],
        package_id: 88,
        location_id: 4,
        payment_method: 'wallet',
        trip_name: 'Team outing',
        special_requests: 'Window',
        tr_number: 'TR-1',
      });
    });

    it('sets booking_status hold instead of payment_method', () => {
      const request = buildBookingRequest(baseActivityCtx(), {
        bookingStatus: 'hold',
        paymentMethod: 'amazon',
      });
      expect(request?.booking_status).toBe('hold');
      expect(request?.payment_method).toBeUndefined();
    });

    it('uses amazon payment_method when not hold', () => {
      const request = buildBookingRequest(baseActivityCtx(), {
        paymentMethod: 'amazon',
      });
      expect(request?.payment_method).toBe('amazon');
      expect(request?.booking_status).toBeUndefined();
    });

    it('builds dining request with time', () => {
      const request = buildBookingRequest(
        baseActivityCtx({ excursionType: 'dining', time: '20:00' }),
        {},
      );
      expect(request).toEqual(
        jasmine.objectContaining({
          time: '20:00',
          package_id: 88,
          location_id: 4,
        }),
      );
      expect(request?.movie_showtime_id).toBeUndefined();
    });

    it('builds movie request with seats/meals and without package/location', () => {
      const request = buildBookingRequest(
        baseActivityCtx({
          excursionType: 'movie',
          packageId: undefined,
          locationId: 0,
          movieShowtimeId: 42,
          seatIds: [7, 8],
          termsAccepted: true,
          meals: [{ item_id: 3, qty: 2 }],
        }),
        {},
      );

      expect(request).toEqual({
        booking_for: 'business',
        activity_id: 16,
        activity_date: '2026-07-31',
        adults: 1,
        children: 0,
        infants: 0,
        travelers: [
          {
            traveler_type: 'employee',
            traveler_id: 10,
            passenger_type: 'adult',
          },
        ],
        movie_showtime_id: 42,
        seat_ids: [7, 8],
        terms_accepted: true,
        meals: [{ item_id: 3, qty: 2 }],
        payment_method: 'wallet',
      });
      expect(request?.package_id).toBeUndefined();
      expect(request?.location_id).toBeUndefined();
    });

    it('omits meals on movie when meals array is empty/missing', () => {
      const request = buildBookingRequest(
        baseActivityCtx({
          excursionType: 'movie',
          packageId: undefined,
          locationId: 0,
          movieShowtimeId: 42,
          seatIds: [7],
          termsAccepted: true,
          meals: [],
        }),
        {},
      );
      expect(request?.meals).toBeUndefined();
    });
  });

  describe('toBookingBody', () => {
    const activityRequest: ExcursionCreateBookingRequest = {
      booking_for: 'business',
      activity_id: 16,
      activity_date: '2026-07-31',
      adults: 2,
      children: 1,
      infants: 1,
      travelers: [
        { traveler_type: 'employee', traveler_id: 10, passenger_type: 'adult' },
      ],
      package_id: 88,
      location_id: 4,
      payment_method: 'wallet',
    };

    it('maps activity create payload with package/location', () => {
      expect(toBookingBody(activityRequest)).toEqual({
        booking_for: 'business',
        activity_id: 16,
        activity_date: '2026-07-31',
        adults: 2,
        children: 1,
        infants: 1,
        travelers: activityRequest.travelers,
        package_id: 88,
        location_id: 4,
        payment_method: 'wallet',
      });
    });

    it('defaults children/infants to 0 when omitted on the request', () => {
      const body = toBookingBody({
        ...activityRequest,
        children: undefined,
        infants: undefined,
      });
      expect(body['children']).toBe(0);
      expect(body['infants']).toBe(0);
    });

    it('maps movie create payload and omits package/location', () => {
      const body = toBookingBody({
        booking_for: 'personal',
        activity_id: 16,
        activity_date: '2026-07-31',
        adults: 1,
        children: 0,
        infants: 0,
        travelers: activityRequest.travelers,
        movie_showtime_id: 42,
        seat_ids: [7, 8],
        terms_accepted: true,
        meals: [{ item_id: 3, qty: 1 }],
        payment_method: 'amazon',
      });

      expect(body).toEqual({
        booking_for: 'personal',
        activity_id: 16,
        activity_date: '2026-07-31',
        adults: 1,
        children: 0,
        infants: 0,
        travelers: activityRequest.travelers,
        movie_showtime_id: 42,
        seat_ids: [7, 8],
        terms_accepted: true,
        meals: [{ item_id: 3, qty: 1 }],
        payment_method: 'amazon',
      });
      expect(body['package_id']).toBeUndefined();
      expect(body['location_id']).toBeUndefined();
    });

    it('forces terms_accepted true for movie even if request flag differs', () => {
      const body = toBookingBody({
        ...activityRequest,
        package_id: undefined,
        location_id: undefined,
        movie_showtime_id: 42,
        seat_ids: [1],
        terms_accepted: false,
      });
      expect(body['terms_accepted']).toBe(true);
    });

    it('includes optional hold/dining/trip fields only when truthy', () => {
      const withOptionals = toBookingBody({
        ...activityRequest,
        payment_method: undefined,
        booking_status: 'hold',
        time: '19:00',
        trip_name: 'Dinner',
        special_requests: 'Quiet table',
        tr_number: 'TR-9',
      });
      expect(withOptionals).toEqual(
        jasmine.objectContaining({
          booking_status: 'hold',
          time: '19:00',
          trip_name: 'Dinner',
          special_requests: 'Quiet table',
          tr_number: 'TR-9',
        }),
      );
      expect(withOptionals['payment_method']).toBeUndefined();

      const withoutOptionals = toBookingBody({
        ...activityRequest,
        payment_method: undefined,
        booking_status: undefined,
        time: '',
        trip_name: '',
        special_requests: '',
        tr_number: '',
      });
      expect(withoutOptionals['booking_status']).toBeUndefined();
      expect(withoutOptionals['time']).toBeUndefined();
      expect(withoutOptionals['trip_name']).toBeUndefined();
      expect(withoutOptionals['special_requests']).toBeUndefined();
      expect(withoutOptionals['tr_number']).toBeUndefined();
    });
  });

  describe('end-to-end payload equivalence chains', () => {
    it('activity hold: buildBookingRequest → toBookingBody', () => {
      const request = buildBookingRequest(baseActivityCtx({ infants: 2 }), {
        bookingStatus: 'hold',
      });
      expect(request).not.toBeNull();
      expect(toBookingBody(request!)).toEqual({
        booking_for: 'business',
        activity_id: 16,
        activity_date: '2026-07-31',
        adults: 1,
        children: 0,
        infants: 2,
        travelers: [
          {
            traveler_type: 'employee',
            traveler_id: 10,
            passenger_type: 'adult',
          },
        ],
        package_id: 88,
        location_id: 4,
        booking_status: 'hold',
      });
    });

    it('dining wallet: buildBookingRequest → toBookingBody', () => {
      const request = buildBookingRequest(
        baseActivityCtx({ excursionType: 'dining', time: '18:45' }),
        { paymentMethod: 'wallet' },
      );
      expect(toBookingBody(request!)).toEqual(
        jasmine.objectContaining({
          time: '18:45',
          payment_method: 'wallet',
          package_id: 88,
          location_id: 4,
        }),
      );
    });

    it('movie with empty meals: buildBookingRequest → toBookingBody', () => {
      const request = buildBookingRequest(
        baseActivityCtx({
          excursionType: 'movie',
          packageId: undefined,
          locationId: 0,
          movieShowtimeId: 5,
          seatIds: [100],
          termsAccepted: true,
        }),
        {},
      );
      const body = toBookingBody(request!);
      expect(body['meals']).toBeUndefined();
      expect(body['movie_showtime_id']).toBe(5);
      expect(body['seat_ids']).toEqual([100]);
      expect(body['terms_accepted']).toBe(true);
    });
  });
});
