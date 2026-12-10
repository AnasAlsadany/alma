import type { ExcursionBookingContext } from '../data-access/models/excursion-booking-flow.model';
import {
  buildReviewCardSnapshot,
  resolveIsInPolicy,
  resolveIsRefundable,
  resolvePolicyLabel,
  resolvePolicyStatus,
} from './excursion-review-card.util';

/**
 * Documented pre-extract behavior (ExcursionBookingStore.syncReviewCard):
 * - No-op (null) when resolved title is falsy.
 * - Movie location = ctx.cinemaName || ''; dining = dining.address; else activity.location.
 * - Time: movie → showtimeLabel || ''; dining → ctx.time || ''; activity → ctx.time || duration || ''.
 * - Policy label: missing details → 'Non-Refundable'; trim refundable_label; else boolean → Refundable/Non-Refundable; else Non-Refundable.
 * - isRefundable: missing details → undefined; boolean flags only; else undefined.
 * - isInPolicy: missing details → true; boolean flags; else true.
 * - policyStatus: missing details → 'In Policy'; boolean → In Policy / Out of policy; else In Policy.
 * - Preserves package + packageDetails from prior card state.
 * - bookingDetails trip type Movie | Dining | Activity; time showtimeLabel || time || '-'.
 */

function baseCtx(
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
    travelers: [{ traveler_type: 'employee', traveler_id: 1 }],
    ...overrides,
  };
}

describe('excursion-review-card.util – policy helpers', () => {
  describe('resolvePolicyLabel', () => {
    it('defaults to Non-Refundable when details are missing', () => {
      expect(resolvePolicyLabel(null)).toBe('Non-Refundable');
      expect(resolvePolicyLabel(undefined)).toBe('Non-Refundable');
    });

    it('prefers trimmed refundable_label from pricing then cancellation', () => {
      expect(
        resolvePolicyLabel({
          pricing: { refundable_label: '  Free cancel  ' },
        }),
      ).toBe('Free cancel');
      expect(
        resolvePolicyLabel({
          cancellation_policy: { refundable_label: 'Flexible' },
        }),
      ).toBe('Flexible');
    });

    it('maps boolean is_refundable to Refundable / Non-Refundable', () => {
      expect(
        resolvePolicyLabel({ pricing: { is_refundable: true } }),
      ).toBe('Refundable');
      expect(
        resolvePolicyLabel({ is_refundable: false }),
      ).toBe('Non-Refundable');
      expect(
        resolvePolicyLabel({
          cancellation_policy: { detail: { is_refundable: true } },
        }),
      ).toBe('Refundable');
    });

    it('falls back to Non-Refundable when flags are non-boolean', () => {
      expect(resolvePolicyLabel({ pricing: { is_refundable: 'yes' } })).toBe(
        'Non-Refundable',
      );
    });
  });

  describe('resolveIsRefundable', () => {
    it('returns undefined when details missing or flag non-boolean', () => {
      expect(resolveIsRefundable(null)).toBeUndefined();
      expect(resolveIsRefundable({ pricing: { is_refundable: 'x' } })).toBeUndefined();
    });

    it('reads pricing, root, then cancellation.detail', () => {
      expect(resolveIsRefundable({ pricing: { is_refundable: true } })).toBe(
        true,
      );
      expect(resolveIsRefundable({ is_refundable: false })).toBe(false);
      expect(
        resolveIsRefundable({
          cancellation_policy: { detail: { is_refundable: true } },
        }),
      ).toBe(true);
    });
  });

  describe('resolveIsInPolicy / resolvePolicyStatus', () => {
    it('defaults to in-policy when details are missing', () => {
      expect(resolveIsInPolicy(null)).toBe(true);
      expect(resolvePolicyStatus(null)).toBe('In Policy');
    });

    it('maps boolean in-policy flags', () => {
      expect(resolveIsInPolicy({ is_in_policy: false })).toBe(false);
      expect(resolvePolicyStatus({ is_in_policy: false })).toBe('Out of policy');
      expect(
        resolveIsInPolicy({ policy: { is_in_policy: true } }),
      ).toBe(true);
      expect(
        resolvePolicyStatus({ policy: { in_policy: false } }),
      ).toBe('Out of policy');
    });

    it('defaults to in-policy when flag is non-boolean', () => {
      expect(resolveIsInPolicy({ is_in_policy: 'no' })).toBe(true);
      expect(resolvePolicyStatus({ is_in_policy: 'no' })).toBe('In Policy');
    });
  });
});

describe('buildReviewCardSnapshot', () => {
  it('returns null when title is missing', () => {
    expect(
      buildReviewCardSnapshot({
        ctx: baseCtx(),
        details: null,
        views: { activity: { title: '' }, dining: null, movie: null },
        preservedPackage: '',
      }),
    ).toBeNull();
  });

  it('builds activity card with missing details fallbacks', () => {
    const result = buildReviewCardSnapshot({
      ctx: baseCtx({ time: '15:00' }),
      details: null,
      views: {
        activity: {
          title: 'Edge of the World',
          location: 'Riyadh',
          images: ['img-a.jpg'],
          tags: [' Adventure ', '[object Object]', ''],
          duration: '6 hours',
          rating: 4.5,
          reviewCount: 10,
        },
        dining: null,
        movie: null,
      },
      preservedPackage: 'Group Tour',
      preservedPackageDetails: ['Bullet'],
    });

    expect(result).toEqual({
      review: {
        name: 'Edge of the World',
        location: 'Riyadh',
        date: '2026-07-31',
        time: '15:00',
        policy: 'Non-Refundable',
        isRefundable: undefined,
        isInPolicy: true,
        policyStatus: 'In Policy',
        image: 'img-a.jpg',
        package: 'Group Tour',
        tags: ['Adventure'],
        rating: 4.5,
        reviewCount: 10,
        packageDetails: ['Bullet'],
      },
      bookingDetails: [
        { key: 'EXCURSION_BOOKING.BOOKING_ON_BEHALF', value: 'business' },
        { key: 'EXCURSION_BOOKING.TRIP_DATE', value: '2026-07-31' },
        { key: 'EXCURSION_BOOKING.TRIP_TIME', value: '15:00' },
        { key: 'EXCURSION_BOOKING.TRIP_ID', value: '#16' },
        { key: 'EXCURSION_BOOKING.TRIP_TYPE', value: 'Activity' },
      ],
    });
  });

  it('uses activity duration when time is absent', () => {
    const result = buildReviewCardSnapshot({
      ctx: baseCtx({ time: undefined }),
      details: { pricing: { is_refundable: true } },
      views: {
        activity: { title: 'Tour', duration: '7 hours' },
        dining: null,
        movie: null,
      },
      preservedPackage: '',
    });
    expect(result?.review.time).toBe('7 hours');
    expect(result?.review.policy).toBe('Refundable');
    expect(result?.review.isRefundable).toBe(true);
  });

  it('builds dining card with address and empty time fallback', () => {
    const result = buildReviewCardSnapshot({
      ctx: baseCtx({
        excursionType: 'dining',
        time: undefined,
      }),
      details: {
        pricing: { refundable_label: 'Non refundable meal' },
        policy: { is_in_policy: false },
      },
      views: {
        activity: { title: 'Ignored' },
        dining: {
          title: 'Dinner Cruise',
          address: 'Palm Jumeirah',
          images: ['dine.jpg'],
          overview: { tags: ['Seafood'] },
          rating: 4,
          reviewCount: 3,
        },
        movie: null,
      },
      preservedPackage: 'Table for 2',
    });

    expect(result).toEqual({
      review: {
        name: 'Dinner Cruise',
        location: 'Palm Jumeirah',
        date: '2026-07-31',
        time: '',
        policy: 'Non refundable meal',
        isRefundable: undefined,
        isInPolicy: false,
        policyStatus: 'Out of policy',
        image: 'dine.jpg',
        package: 'Table for 2',
        tags: ['Seafood'],
        rating: 4,
        reviewCount: 3,
        packageDetails: undefined,
      },
      bookingDetails: [
        { key: 'EXCURSION_BOOKING.BOOKING_ON_BEHALF', value: 'business' },
        { key: 'EXCURSION_BOOKING.TRIP_DATE', value: '2026-07-31' },
        { key: 'EXCURSION_BOOKING.TRIP_TIME', value: '-' },
        { key: 'EXCURSION_BOOKING.TRIP_ID', value: '#16' },
        { key: 'EXCURSION_BOOKING.TRIP_TYPE', value: 'Dining' },
      ],
    });
  });

  it('uses dining ctx.time when present', () => {
    const result = buildReviewCardSnapshot({
      ctx: baseCtx({ excursionType: 'dining', time: '19:30' }),
      details: {},
      views: {
        activity: null,
        dining: { title: 'Dinner' },
        movie: null,
      },
      preservedPackage: '',
    });
    expect(result?.review.time).toBe('19:30');
    expect(result?.bookingDetails.find((r) => r.key === 'EXCURSION_BOOKING.TRIP_TIME')?.value).toBe(
      '19:30',
    );
  });

  it('builds movie card from cinemaName / showtimeLabel / poster', () => {
    const result = buildReviewCardSnapshot({
      ctx: baseCtx({
        excursionType: 'movie',
        cinemaName: 'VOX Cinema',
        showtimeLabel: '8:00 PM',
        time: '20:00',
      }),
      details: {
        is_refundable: false,
        is_in_policy: true,
      },
      views: {
        activity: { title: 'Ignored' },
        dining: { title: 'Ignored' },
        movie: {
          title: 'F1',
          posterUrl: 'poster.jpg',
          tags: ['Action'],
          rating: 4.8,
          reviewCount: 100,
        },
      },
      preservedPackage: '',
      preservedPackageDetails: [],
    });

    expect(result).toEqual({
      review: {
        name: 'F1',
        location: 'VOX Cinema',
        date: '2026-07-31',
        time: '8:00 PM',
        policy: 'Non-Refundable',
        isRefundable: false,
        isInPolicy: true,
        policyStatus: 'In Policy',
        image: 'poster.jpg',
        package: '',
        tags: ['Action'],
        rating: 4.8,
        reviewCount: 100,
        packageDetails: [],
      },
      bookingDetails: [
        { key: 'EXCURSION_BOOKING.BOOKING_ON_BEHALF', value: 'business' },
        { key: 'EXCURSION_BOOKING.TRIP_DATE', value: '2026-07-31' },
        { key: 'EXCURSION_BOOKING.TRIP_TIME', value: '8:00 PM' },
        { key: 'EXCURSION_BOOKING.TRIP_ID', value: '#16' },
        { key: 'EXCURSION_BOOKING.TRIP_TYPE', value: 'Movie' },
      ],
    });
  });

  it('handles partial details and nullable image/location', () => {
    const result = buildReviewCardSnapshot({
      ctx: baseCtx({ cinemaName: undefined, showtimeLabel: undefined }),
      details: { policy: {} },
      views: {
        activity: { title: 'Partial' },
        dining: null,
        movie: null,
      },
      preservedPackage: '',
    });
    expect(result?.review.location).toBe('');
    expect(result?.review.image).toBe('');
    expect(result?.review.isRefundable).toBeUndefined();
    expect(result?.review.isInPolicy).toBe(true);
    expect(result?.review.policyStatus).toBe('In Policy');
    expect(result?.review.policy).toBe('Non-Refundable');
  });
});
