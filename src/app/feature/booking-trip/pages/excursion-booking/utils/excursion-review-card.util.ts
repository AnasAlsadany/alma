import type { ExcursionBookingContext } from '../data-access/models/excursion-booking-flow.model';
import type { ReviewExcursionData } from '../services/excursion-booking.service';
import { asRecord } from './excursion.util';

/** Minimal activity view fields used by the review card. */
export interface ReviewCardActivityView {
  title?: string;
  location?: string;
  images?: readonly string[];
  tags?: readonly string[];
  duration?: string;
  rating?: number;
  reviewCount?: number;
}

/** Minimal dining view fields used by the review card. */
export interface ReviewCardDiningView {
  title?: string;
  address?: string;
  images?: readonly string[];
  overview?: { tags?: readonly string[] };
  rating?: number;
  reviewCount?: number;
}

/** Minimal movie view fields used by the review card. */
export interface ReviewCardMovieView {
  title?: string;
  posterUrl?: string;
  tags?: readonly string[];
  rating?: number;
  reviewCount?: number;
}

export interface ReviewCardViews {
  activity: ReviewCardActivityView | null | undefined;
  dining: ReviewCardDiningView | null | undefined;
  movie: ReviewCardMovieView | null | undefined;
}

export interface BuildReviewCardInput {
  ctx: ExcursionBookingContext;
  details: Record<string, unknown> | null | undefined;
  views: ReviewCardViews;
  /** Preserved from the current review card (set by selectPackage). */
  preservedPackage: string;
  preservedPackageDetails?: readonly string[];
}

export interface BuildReviewCardResult {
  review: ReviewExcursionData;
  bookingDetails: Array<{ key: string; value: string }>;
}

/**
 * Pure review-card + booking-details resolution.
 * Behavior preserved from ExcursionBookingStore.syncReviewCard.
 * Returns null when title is missing (store no-ops in that case).
 */
export function buildReviewCardSnapshot(
  input: BuildReviewCardInput,
): BuildReviewCardResult | null {
  const { ctx, details, views } = input;
  const isDining = ctx.excursionType === 'dining';
  const isMovie = ctx.excursionType === 'movie';
  const activity = views.activity;
  const dining = views.dining;
  const movie = views.movie;

  const title = isMovie ? movie?.title : isDining ? dining?.title : activity?.title;
  const location = isMovie
    ? ctx.cinemaName || ''
    : isDining
      ? dining?.address
      : activity?.location;
  const image = isMovie
    ? movie?.posterUrl
    : isDining
      ? dining?.images?.[0]
      : activity?.images?.[0];
  const tags = (
    isMovie ? movie?.tags : isDining ? dining?.overview?.tags : activity?.tags
  )
    ?.map((tag) => (typeof tag === 'string' ? tag.trim() : ''))
    .filter((tag) => Boolean(tag) && tag !== '[object Object]');
  const rating = isMovie
    ? movie?.rating
    : isDining
      ? dining?.rating
      : activity?.rating;
  const reviewCount = isMovie
    ? movie?.reviewCount
    : isDining
      ? dining?.reviewCount
      : activity?.reviewCount;

  if (!title) {
    return null;
  }

  return {
    review: {
      name: title,
      location: location ?? '',
      date: ctx.activityDate,
      time: isMovie
        ? ctx.showtimeLabel || ''
        : ctx.time || (isDining ? '' : activity?.duration || ''),
      policy: resolvePolicyLabel(details),
      isRefundable: resolveIsRefundable(details),
      isInPolicy: resolveIsInPolicy(details),
      policyStatus: resolvePolicyStatus(details),
      image: image ?? '',
      package: input.preservedPackage,
      tags,
      rating,
      reviewCount,
      packageDetails: input.preservedPackageDetails,
    },
    bookingDetails: [
      {
        key: 'EXCURSION_BOOKING.BOOKING_ON_BEHALF',
        value: ctx.bookingFor,
      },
      { key: 'EXCURSION_BOOKING.TRIP_DATE', value: ctx.activityDate },
      {
        key: 'EXCURSION_BOOKING.TRIP_TIME',
        value: ctx.showtimeLabel || ctx.time || '-',
      },
      { key: 'EXCURSION_BOOKING.TRIP_ID', value: `#${ctx.activityId}` },
      {
        key: 'EXCURSION_BOOKING.TRIP_TYPE',
        value: isMovie ? 'Movie' : isDining ? 'Dining' : 'Activity',
      },
    ],
  };
}

/** Pure policy label resolution used by the review card. */
export function resolvePolicyLabel(
  details: Record<string, unknown> | null | undefined,
): string {
  if (!details) {
    return 'Non-Refundable';
  }
  const pricing = asRecord(details['pricing']);
  const cancellation = asRecord(details['cancellation_policy']);
  const cancellationDetail = asRecord(cancellation['detail']);
  const label = pricing['refundable_label'] ?? cancellation['refundable_label'];
  if (typeof label === 'string' && label.trim()) {
    return label.trim();
  }
  const isRefundable =
    pricing['is_refundable'] ??
    details['is_refundable'] ??
    cancellationDetail['is_refundable'];
  if (typeof isRefundable === 'boolean') {
    return isRefundable ? 'Refundable' : 'Non-Refundable';
  }
  return 'Non-Refundable';
}

export function resolveIsRefundable(
  details: Record<string, unknown> | null | undefined,
): boolean | undefined {
  if (!details) {
    return undefined;
  }
  const pricing = asRecord(details['pricing']);
  const cancellation = asRecord(details['cancellation_policy']);
  const cancellationDetail = asRecord(cancellation['detail']);
  const flag =
    pricing['is_refundable'] ??
    details['is_refundable'] ??
    cancellationDetail['is_refundable'];
  return typeof flag === 'boolean' ? flag : undefined;
}

export function resolveIsInPolicy(
  details: Record<string, unknown> | null | undefined,
): boolean {
  if (!details) {
    return true;
  }
  const policy = asRecord(details['policy']);
  const flag =
    details['is_in_policy'] ?? policy['is_in_policy'] ?? policy['in_policy'];
  return typeof flag === 'boolean' ? flag : true;
}

export function resolvePolicyStatus(
  details: Record<string, unknown> | null | undefined,
): string {
  if (!details) {
    return 'In Policy';
  }
  const policy = asRecord(details['policy']);
  const flag =
    details['is_in_policy'] ?? policy['is_in_policy'] ?? policy['in_policy'];
  if (typeof flag === 'boolean') {
    return flag ? 'In Policy' : 'Out of policy';
  }
  return 'In Policy';
}
