import { Injectable, PLATFORM_ID, computed, effect, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { catchError, finalize, of, tap } from 'rxjs';
import { toISODateString } from '../../hotel-booking/utils/hotel-search.utils';
import type { ExcursionType } from '../data-access/models/excursion-type';
import type {
  ExcursionAvailabilityOption,
  ExcursionBookingContext,
  ExcursionCreateBookingRequest,
  ExcursionFarePreview,
} from '../data-access/models/excursion-booking-flow.model';
import type {
  ExcursionMealSelection,
  ExcursionMovieFarePreview,
  ExcursionMovieFarePreviewRequest,
} from '../data-access/models/excursion-fare.model';
import {
  emptyMovieFareSnapshot,
  mapMovieFarePreviewToSnapshot,
  normalizeMovieFarePreview,
} from '../utils/excursion-movie-fare.util';
import { ExcursionApiService } from '../data-access/api/excursion-api.service';
import { ExcursionBookingService } from '../services/excursion-booking.service';
import { ExcursionSearchFacade } from './excursion-search.facade';
import {
  toApiExcursionType,
  toUiExcursionType,
} from '../utils/excursion-search.util';
import {
  mapActivityDetails,
  mapAvailabilityOptions,
  mapDiningDetails,
  mapFarePreview,
  mapMovieDetails,
  toActivityOptions,
  toDiningPackages,
} from '../utils/excursion-detail.mapper';
import { asRecord } from '../utils/excursion.util';
import { formatParticipants } from '../utils/excursion-participants.util';
import {
  buildBookingRequest as buildBookingRequestFromContext,
  buildSharedBody as buildSharedBodyFromContext,
  toBookingBody,
} from '../utils/excursion-booking-payload.util';
import { buildReviewCardSnapshot } from '../utils/excursion-review-card.util';

export {
  formatParticipants,
  parseAdults,
  parseParticipants,
} from '../utils/excursion-participants.util';

@Injectable({
  providedIn: 'root',
})
export class ExcursionBookingStore {
  private readonly api = inject(ExcursionApiService);
  private readonly bookingService = inject(ExcursionBookingService);
  private readonly searchFacade = inject(ExcursionSearchFacade);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly storageKey = 'excursion_booking_context';

  private readonly _context = signal<ExcursionBookingContext | null>(null);
  private readonly _details = signal<Record<string, unknown> | null>(null);
  private readonly _options = signal<ExcursionAvailabilityOption[]>([]);
  private readonly _detailsLoading = signal(false);
  private readonly _bookingLoading = signal(false);
  private readonly _error = signal<string | null>(null);
  private readonly _movieFare = signal<ExcursionMovieFarePreview | null>(null);
  private readonly _movieFareLoading = signal(false);
  private readonly _movieFareError = signal<string | null>(null);

  /** Monotonic gens: only the latest request may mutate related state / loading. */
  private detailsRequestGen = 0;
  private availabilityRequestGen = 0;
  private farePreviewRequestGen = 0;
  private movieFareRequestGen = 0;

  readonly context = this._context.asReadonly();
  readonly details = this._details.asReadonly();
  readonly detailsLoading = this._detailsLoading.asReadonly();
  readonly bookingLoading = this._bookingLoading.asReadonly();
  readonly error = this._error.asReadonly();
  readonly movieFare = this._movieFare.asReadonly();
  readonly movieFareLoading = this._movieFareLoading.asReadonly();
  readonly movieFareError = this._movieFareError.asReadonly();

  constructor() {
    this.hydrateContextFromStorage();
    effect(() => {
      const ctx = this._context();
      if (!isPlatformBrowser(this.platformId)) {
        return;
      }
      try {
        if (ctx) {
          sessionStorage.setItem(this.storageKey, JSON.stringify(ctx));
        }
      } catch {
        // Ignore storage failures (private mode, quota, etc.)
      }
    });
  }

  readonly activityView = computed(() => {
    const raw = this._details();
    if (!raw) {
      return null;
    }
    const data = mapActivityDetails(raw);
    const ctx = this._context();
    return {
      ...data,
      activityOptions: toActivityOptions(this._options(), ctx?.adults ?? 1),
      bookingWidget: data.bookingWidget
        ? {
            ...data.bookingWidget,
            defaultDate: ctx?.activityDate ?? '',
            defaultTime: ctx?.time ?? '',
            defaultParticipants: formatParticipants(
              ctx?.adults ?? 1,
              ctx?.children ?? 0,
              ctx?.infants ?? 0,
            ),
          }
        : undefined,
    };
  });

  readonly diningView = computed(() => {
    const raw = this._details();
    if (!raw) {
      return null;
    }
    const data = mapDiningDetails(raw);
    const ctx = this._context();
    return {
      ...data,
      diningPackages: toDiningPackages(this._options(), ctx?.adults ?? 1),
      bookingWidget: data.bookingWidget
        ? {
            ...data.bookingWidget,
            defaultDate: ctx?.activityDate ?? '',
            defaultTime: ctx?.time ?? '',
            defaultParticipants: formatParticipants(
              ctx?.adults ?? 1,
              ctx?.children ?? 0,
              ctx?.infants ?? 0,
            ),
          }
        : undefined,
    };
  });

  readonly movieView = computed(() => {
    const raw = this._details();
    if (!raw) {
      return null;
    }
    return mapMovieDetails(raw);
  });

  hydrateForActivity(activityId: number, type?: ExcursionType): void {
    const current = this._context();
    const search = this.searchFacade.criteria();
    const uiType =
      type ??
      toUiExcursionType(current?.excursionType ?? search?.excursion_type);
    const apiType = toApiExcursionType(uiType);
    const sameActivity = current?.activityId === activityId;

    // When search criteria exists, use its travelers even if empty — do not keep
    // stale travelers from a previous booking (that blocked movie Continue).
    const travelers = search
      ? (search.travelers ?? [])
      : (current?.travelers ?? []);
    const adults = Math.max(
      1,
      travelers.length || search?.adults || current?.adults || 1,
    );

    this._context.set({
      activityId,
      excursionType: apiType,
      locationId: search?.location_id || current?.locationId || 0,
      activityDate: search?.activity_date || current?.activityDate || '',
      adults,
      children: sameActivity ? current?.children ?? 0 : 0,
      infants: sameActivity ? current?.infants ?? 0 : 0,
      bookingFor: search?.booking_for || current?.bookingFor || 'business',
      travelers,
      time: apiType === 'dining' ? search?.time || current?.time : undefined,
      packageId: sameActivity ? current?.packageId : undefined,
      tripName: sameActivity ? current?.tripName : undefined,
      movieShowtimeId: sameActivity ? current?.movieShowtimeId : undefined,
      seatIds: sameActivity ? current?.seatIds : undefined,
      termsAccepted: sameActivity ? current?.termsAccepted : undefined,
      meals: sameActivity ? current?.meals : undefined,
      cinemaName: sameActivity ? current?.cinemaName : undefined,
      showtimeLabel: sameActivity ? current?.showtimeLabel : undefined,
      formatName: sameActivity ? current?.formatName : undefined,
    });
  }

  updateContext(patch: Partial<ExcursionBookingContext>): void {
    const current = this._context();
    if (!current) {
      return;
    }
    this._context.set({ ...current, ...patch });
    this.syncReviewCard();
  }

  loadDetails(): void {
    const ctx = this._context();
    if (!ctx?.activityId) {
      return;
    }
    const activityId = ctx.activityId;
    const gen = ++this.detailsRequestGen;
    this._detailsLoading.set(true);
    this._error.set(null);
    this.api
      .getActivityDetails(activityId, this.buildSharedBody(ctx))
      .pipe(
        tap((details) => {
          if (!this.isLatestDetailsRequest(gen, activityId)) {
            return;
          }
          this._details.set(details);
          this.syncPolicy(details);
          this.syncReviewCard();
        }),
        catchError((error: { message?: string }) => {
          if (this.isLatestDetailsRequest(gen, activityId)) {
            this._error.set(error?.message || 'Failed to load activity details');
          }
          return of(null);
        }),
        finalize(() => {
          if (gen === this.detailsRequestGen) {
            this._detailsLoading.set(false);
          }
        }),
      )
      .subscribe();
  }

  loadAvailability(): void {
    const ctx = this._context();
    if (!ctx?.activityId || !ctx.activityDate || ctx.excursionType === 'movie') {
      return;
    }
    const fingerprint = availabilityRequestFingerprint(ctx);
    const activityId = ctx.activityId;
    const gen = ++this.availabilityRequestGen;
    const body: Record<string, unknown> = {
      activity_date: ctx.activityDate,
      adults: ctx.adults,
      children: ctx.children ?? 0,
      infants: ctx.infants ?? 0,
    };
    if (ctx.excursionType === 'dining' && ctx.time) {
      body['start_time'] = ctx.time;
    }
    this.api
      .getAvailability(activityId, body)
      .pipe(
        tap((payload) => {
          if (!this.isLatestAvailabilityRequest(gen, fingerprint)) {
            return;
          }
          this._options.set(mapAvailabilityOptions(payload));
        }),
        catchError((error: { message?: string }) => {
          if (this.isLatestAvailabilityRequest(gen, fingerprint)) {
            this._error.set(error?.message || 'Failed to load availability');
          }
          return of(null);
        }),
      )
      .subscribe();
  }

  selectPackage(packageId: number): void {
    this.updateContext({ packageId });
    const selected = this._options().find((option) => option.packageId === packageId);
    if (selected) {
      this.bookingService.reviewExcursionData.update((current) => ({
        ...current,
        package: selected.title,
        packageDetails: selected.bullets,
      }));
    }
  }

  loadFarePreview(): void {
    const ctx = this._context();
    if (!ctx?.activityId || ctx.excursionType === 'movie') {
      return;
    }
    if (!ctx.packageId) {
      return;
    }
    const fingerprint = activityFareRequestFingerprint(ctx);
    const gen = ++this.farePreviewRequestGen;
    const body: Record<string, unknown> = {
      activity_id: ctx.activityId,
      adults: ctx.adults,
      children: ctx.children ?? 0,
      infants: ctx.infants ?? 0,
    };
    if (ctx.packageId) {
      body['package_id'] = ctx.packageId;
    }
    this.api
      .getFarePreview(body)
      .pipe(
        tap((payload) => {
          if (!this.isLatestFarePreviewRequest(gen, fingerprint)) {
            return;
          }
          this.applyFare(mapFarePreview(payload));
        }),
        catchError((error: { message?: string }) => {
          if (this.isLatestFarePreviewRequest(gen, fingerprint)) {
            this._error.set(error?.message || 'Failed to load fare preview');
          }
          return of(null);
        }),
      )
      .subscribe();
  }

  /**
   * Movie pricing is owned by `POST /api/excursion/fare-preview`: seats, meals,
   * taxes and platform fee are all quoted there, so nothing is summed locally.
   * `selection` lets the seat/meal page price a choice before it is committed
   * to the booking context.
   */
  loadMovieFarePreview(selection?: {
    seatIds?: number[];
    meals?: ExcursionMealSelection[];
  }): void {
    const ctx = this._context();
    if (
      !ctx?.activityId ||
      ctx.excursionType !== 'movie' ||
      !ctx.movieShowtimeId
    ) {
      return;
    }

    const seatIds = (selection?.seatIds ?? ctx.seatIds ?? [])
      .map((id) => Number(id))
      .filter((id) => id > 0);

    // No seats means there is nothing to quote yet — show the empty card
    // instead of asking the API to price an empty booking.
    if (!seatIds.length) {
      // Invalidate in-flight quotes so they cannot repaint this empty state.
      this.movieFareRequestGen += 1;
      this._movieFare.set(null);
      this._movieFareError.set(null);
      this._movieFareLoading.set(false);
      this.bookingService.applyFareSnapshot(
        emptyMovieFareSnapshot(movieTicketCount(ctx)),
      );
      return;
    }

    const meals = (selection?.meals ?? ctx.meals ?? []).filter(
      (meal) => meal.qty > 0,
    );
    const gen = ++this.movieFareRequestGen;

    const request: ExcursionMovieFarePreviewRequest = {
      activity_id: ctx.activityId,
      movie_showtime_id: ctx.movieShowtimeId,
      seat_ids: seatIds,
      meals,
      has_insurance: false,
      gift_voucher_code: null,
    };

    this._movieFareLoading.set(true);
    this._movieFareError.set(null);
    this.api
      .getMovieFarePreview(request)
      .pipe(
        tap((payload) => {
          if (gen !== this.movieFareRequestGen) {
            return;
          }
          const fare = normalizeMovieFarePreview(payload);
          this._movieFare.set(fare);
          this.bookingService.applyFareSnapshot(
            mapMovieFarePreviewToSnapshot(fare),
          );
        }),
        catchError((error: { message?: string }) => {
          if (gen === this.movieFareRequestGen) {
            this._movieFareError.set(
              error?.message || 'Failed to load fare preview',
            );
          }
          return of(null);
        }),
        finalize(() => {
          if (gen === this.movieFareRequestGen) {
            this._movieFareLoading.set(false);
          }
        }),
      )
      .subscribe();
  }

  createBooking(
    extras: {
      paymentMethod?: 'wallet' | 'amazon';
      bookingStatus?: 'hold' | 'confirmed';
      specialRequests?: string;
      trNumber?: string;
    } = {},
  ) {
    // Reject a second create while one is in flight (sync double-submit safety).
    // Does not cancel or alter the existing in-flight payment request.
    if (this._bookingLoading()) {
      return of(null);
    }

    const request = this.buildBookingRequest(extras);
    if (!request) {
      this._error.set('Missing booking details');
      return of(null);
    }
    this._bookingLoading.set(true);
    this._error.set(null);
    return this.api.createBooking(toBookingBody(request)).pipe(
      tap((booking) => {
        const bookingId = booking['booking_id'] ?? booking['id'];
        if (bookingId != null) {
          this.bookingService.bookingDetails.update((rows) =>
            rows.map((row) =>
              row.key === 'EXCURSION_BOOKING.TRIP_ID'
                ? { ...row, value: String(bookingId) }
                : row,
            ),
          );
        }
      }),
      catchError((error: { message?: string }) => {
        this._error.set(error?.message || 'Failed to create booking');
        return of(null);
      }),
      finalize(() => this._bookingLoading.set(false)),
    );
  }

  private buildSharedBody(ctx: ExcursionBookingContext): Record<string, unknown> {
    return buildSharedBodyFromContext(ctx);
  }

  private buildBookingRequest(extras: {
    paymentMethod?: 'wallet' | 'amazon';
    bookingStatus?: 'hold' | 'confirmed';
    specialRequests?: string;
    trNumber?: string;
  }): ExcursionCreateBookingRequest | null {
    return buildBookingRequestFromContext(this._context(), extras);
  }

  private applyFare(fare: ExcursionFarePreview): void {
    this.bookingService.applyFareSnapshot({
      baseFare: {
        [fare.caption || 'Base fare']: fare.base || fare.total,
      },
      baseFareParams: {},
      otherServices: [
        fare.taxes ? { name: 'TAXES_FEES', amount: fare.taxes } : null,
        fare.insurance ? { name: 'HOTEL_BOOKING.INSURANCE', amount: fare.insurance } : null,
      ].filter((item): item is { name: string; amount: number } => item != null),
      discounts: {
        percentage: 0,
        amount: fare.discount,
      },
    });
  }

  private syncPolicy(details: Record<string, unknown>): void {
    const policy = asRecord(details['policy']);
    this.bookingService.isApprovalRequired.set(
      Boolean(details['requires_approval'] ?? policy['requires_approval']),
    );
  }

  private syncReviewCard(): void {
    const ctx = this._context();
    if (!ctx) {
      return;
    }
    const current = this.bookingService.reviewExcursionData();
    const snapshot = buildReviewCardSnapshot({
      ctx,
      details: this._details(),
      views: {
        activity: this.activityView(),
        dining: this.diningView(),
        movie: this.movieView(),
      },
      preservedPackage: current.package,
      preservedPackageDetails: current.packageDetails,
    });
    if (!snapshot) {
      return;
    }
    this.bookingService.reviewExcursionData.set(snapshot.review);
    this.bookingService.bookingDetails.set(snapshot.bookingDetails);
  }

  private hydrateContextFromStorage(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }
    try {
      const stored = sessionStorage.getItem(this.storageKey);
      if (!stored) {
        return;
      }
      const parsed = JSON.parse(stored) as ExcursionBookingContext;
      if (parsed?.activityId && parsed?.activityDate) {
        this._context.set({
          ...parsed,
          children: parsed.children ?? 0,
          infants: parsed.infants ?? 0,
        });
      }
    } catch {
      sessionStorage.removeItem(this.storageKey);
    }
  }

  private isLatestDetailsRequest(gen: number, activityId: number): boolean {
    return (
      gen === this.detailsRequestGen &&
      this._context()?.activityId === activityId
    );
  }

  private isLatestAvailabilityRequest(gen: number, fingerprint: string): boolean {
    const ctx = this._context();
    return (
      gen === this.availabilityRequestGen &&
      !!ctx &&
      availabilityRequestFingerprint(ctx) === fingerprint
    );
  }

  private isLatestFarePreviewRequest(gen: number, fingerprint: string): boolean {
    const ctx = this._context();
    return (
      gen === this.farePreviewRequestGen &&
      !!ctx &&
      activityFareRequestFingerprint(ctx) === fingerprint
    );
  }
}

/** Seats to price = travelers picked in Booking For. */
function movieTicketCount(ctx: ExcursionBookingContext): number {
  return ctx.travelers.length || ctx.adults || 1;
}

/** Deterministic availability request identity (R2). */
export function availabilityRequestFingerprint(
  ctx: Pick<
    ExcursionBookingContext,
    'activityId' | 'activityDate' | 'adults' | 'children' | 'infants' | 'excursionType' | 'time'
  >,
): string {
  const time =
    ctx.excursionType === 'dining' && ctx.time ? ctx.time : '';
  return [
    ctx.activityId,
    ctx.activityDate,
    ctx.adults,
    ctx.children ?? 0,
    ctx.infants ?? 0,
    time,
  ].join('|');
}

/** Deterministic activity fare-preview identity (R3). */
export function activityFareRequestFingerprint(
  ctx: Pick<
    ExcursionBookingContext,
    'activityId' | 'packageId' | 'adults' | 'children' | 'infants'
  >,
): string {
  return [
    ctx.activityId,
    ctx.packageId ?? '',
    ctx.adults,
    ctx.children ?? 0,
    ctx.infants ?? 0,
  ].join('|');
}

/** Deterministic movie fare-preview identity (R4). */
export function movieFareRequestFingerprint(input: {
  activityId: number;
  movieShowtimeId: number;
  seatIds: number[];
  meals: ExcursionMealSelection[];
}): string {
  const seats = [...input.seatIds].map(Number).filter((id) => id > 0).sort((a, b) => a - b);
  const meals = input.meals
    .filter((meal) => meal.qty > 0)
    .map((meal) => `${meal.item_id}:${meal.qty}`)
    .sort();
  return [
    input.activityId,
    input.movieShowtimeId,
    seats.join(','),
    meals.join(','),
  ].join('|');
}

export function toActivityDate(value: Date | string | null | undefined): string {
  return toISODateString(value) || '';
}

export function toHiTime(value: string | null | undefined): string | undefined {
  if (!value) {
    return undefined;
  }
  const trimmed = value.trim();
  const twentyFour = trimmed.match(/^(\d{1,2}):(\d{2})(?::\d{2})?$/);
  if (twentyFour) {
    return `${String(Number(twentyFour[1])).padStart(2, '0')}:${twentyFour[2]}`;
  }
  const twelve = trimmed.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!twelve) {
    return undefined;
  }
  let hour = Number(twelve[1]);
  const isPm = twelve[3].toUpperCase() === 'PM';
  if (hour === 12) {
    hour = isPm ? 12 : 0;
  } else if (isPm) {
    hour += 12;
  }
  return `${String(hour).padStart(2, '0')}:${twelve[2]}`;
}
