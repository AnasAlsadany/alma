import {
  computed,
  DestroyRef,
  effect,
  inject,
  Injectable,
  signal,
} from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { filter } from 'rxjs/operators';
import { startWith } from 'rxjs';
import {
  catchError,
  EMPTY,
  finalize,
  map,
  Observable,
  of,
} from 'rxjs';
import {
  TrainBookingPayRequest,
  TrainBookingBillingEntity,
  TrainBookingRequest,
  TrainBookingResponse,
  TrainFareSummary,
  TrainPaymentMethod,
  TrainTripDetails,
} from '../models/train.model';
import { TrainBookingApiService } from '../api/train-booking-api.service';
import { TrainDetailsService } from '../api/train-details.service';
import {
  TrainBookingDraft,
  TrainBookingDraftSegment,
  TrainBookingDraftSegmentTraveler,
  TrainBookingState,
} from './train-booking.state';
import { flattenSegments } from '../../utils/helpers/flatten-segments.util';
import { TrainsSearchState } from './trains-search.state';
import { TrainsSearchFacade } from './trains-search.facade';
import { resolveTrainBookingTravelerIds } from '../../utils/helpers/train-format.util';
import { resolveTrainRequiresApproval, buildTrainTripCardPolicy } from '../../utils/helpers/train-policy.util';
import { resolveIsInPolicy } from '../../../../utils/travel-policy.util';
import { toTrainBookingBillingEntity } from '../../utils/helpers/train-billing-entity.util';
import { BookingStateService } from '../../../flight-bookings/services/state/booking.state';

@Injectable({ providedIn: 'root' })
export class TrainBookingFacade {
  private readonly api = inject(TrainBookingApiService);
  private readonly tripDetailsService = inject(TrainDetailsService);
  private readonly trainsSearchFacade = inject(TrainsSearchFacade);
  private readonly state = inject(TrainBookingState);
  private readonly searchState = inject(TrainsSearchState);
  private readonly translate = inject(TranslateService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly bookingState = inject(BookingStateService);

  private readonly submitting = signal(false);
  private navigationPreviousUrl = '';

  /** Amazon Pay selection (Personal bookings only). */
  readonly useAmazonPay = signal(false);

  private readonly langTick = toSignal(
    this.translate.onLangChange.pipe(startWith(null)),
    { initialValue: null },
  );

  readonly selectedTrainId = this.state.selectedTrainId.asReadonly();
  readonly currentStep = this.state.currentStep.asReadonly();
  readonly bookingDraft = this.state.bookingDraft.asReadonly();
  readonly isLoading = this.state.isLoading.asReadonly();
  readonly error = this.state.error.asReadonly();
  readonly lastBookingResponse = this.state.lastBookingResponse.asReadonly();
  readonly pricing = computed(() => this.lastBookingResponse()?.pricing ?? null);
  readonly isSubmitting = this.submitting.asReadonly();

  /**
   * Step 4: Personal must pick wallet or Amazon Pay; other booking types always use wallet.
   */
  readonly isPaymentValid = computed(() => {
    if (this.bookingState.bookingType() !== 'personal') {
      return true;
    }
    if (this.useAmazonPay()) {
      return true;
    }
    return this.state.bookingDraft().payment_method === 'wallet';
  });

  readonly canSubmitTrainPayment = this.isPaymentValid;

  readonly isBillingValid = computed(() => {
    const reason = this.state.bookingDraft().billing?.reasonForTravel?.trim() ?? '';
    return reason.length > 0;
  });

  readonly billingValidationError = computed(() => {
    if (!this.isBillingValid()) {
      return 'REASON_FOR_TRAVEL_REQUIRED';
    }
    return null;
  });

  readonly tripDetailsLoading = this.state.tripDetailsLoading.asReadonly();
  readonly tripDetailsError = this.state.tripDetailsError.asReadonly();
  readonly tripDetailsById = this.state.tripDetailsById.asReadonly();

  private activeTripDetailsId(): number | null {
    return this.state.tripDetailsSelectedId() ?? this.state.selectedTrainId();
  }

  readonly selectedTripDetails = computed(() => {
    const id = this.activeTripDetailsId();
    if (!id) {
      return null;
    }
    return this.state.tripDetailsById().get(id) ?? null;
  });

  readonly requiresApproval = computed(() => {
    const details = this.selectedTripDetails();
    if (details) {
      return resolveTrainRequiresApproval(details);
    }

    const trainId = this.selectedTrainId();
    if (!trainId) {
      return false;
    }

    const searchTrip =
      this.searchState.recommended().find((trip) => trip.id === trainId) ??
      this.searchState.others().find((trip) => trip.id === trainId);

    if (!searchTrip?.policy) {
      return false;
    }

    const policy = buildTrainTripCardPolicy(
      trainId,
      searchTrip.policy,
      resolveIsInPolicy(searchTrip) ?? null,
    );
    return resolveTrainRequiresApproval(policy);
  });

  readonly flattenedSegments = computed<TrainTripDetails[]>(() => {
    const id = this.activeTripDetailsId();
    if (!id) {
      return [];
    }
    const primary = this.state.tripDetailsById().get(id);
    if (!primary) {
      return [];
    }
    const cache = this.state.tripDetailsById();
    const embedded = flattenSegments(primary) as TrainTripDetails[];
    return embedded.map((leg) => cache.get(leg.id) ?? leg);
  });

  readonly passengerCount = computed(() => {
    const draft = this.state.bookingDraft();
    const ids = resolveTrainBookingTravelerIds(this.searchState.criteria(), draft);
    return ids.length > 0 ? ids.length : 1;
  });

  /**
   * Fare breakdown from tickets, one merged meal line (all travelers / segments), and insurance.
   * Seat choices are free and live only on `bookingDraft.segments[].travelers[].seat` for the API payload.
   */
  readonly fareSummary = computed<TrainFareSummary>(() => {
    this.langTick();
    const draft = this.state.bookingDraft();
    const legs = this.flattenedSegments();
    const n = this.passengerCount();

    let basePerPassenger = 0;
    let taxesPerPassenger = 0;
    let platformFeePerPassenger = 0;
    let currency = this.selectedTripDetails()?.currency ?? 'SAR';

    for (const leg of legs) {
      basePerPassenger += Number(leg.base_fare ?? 0);
      taxesPerPassenger += Number(leg.taxes ?? 0);
      platformFeePerPassenger += Number(leg.platform_fee ?? 0);
      if (leg.currency) {
        currency = leg.currency;
      }
    }

    if (basePerPassenger <= 0 && legs.length > 0) {
      const pricePerPassenger = legs.reduce(
        (sum, leg) => sum + Number(leg.price ?? 0),
        0,
      );
      basePerPassenger = Math.max(
        0,
        pricePerPassenger - taxesPerPassenger - platformFeePerPassenger,
      );
    }

    const ticketTotal = basePerPassenger * n;
    const ticketLabel = `${this.translate.instant('FLIGHT_BOOKING.ADULT_TICKETS')} (${n})`;
    const baseFare: Record<string, number> = { [ticketLabel]: ticketTotal };

    const lineItems: TrainFareSummary['lineItems'] = [];

    if (taxesPerPassenger * n > 0) {
      lineItems.push({
        id: 'taxes_and_fees',
        name: 'TRAIN_BOOKING.FEES_AND_TAXES',
        amount: taxesPerPassenger * n,
      });
    }
    if (platformFeePerPassenger * n > 0) {
      lineItems.push({
        id: 'platform_fee',
        name: 'TRAIN_BOOKING.PLATFORM_FEE',
        amount: platformFeePerPassenger * n,
      });
    }

    const mealLabel = this.translate.instant('TRAIN_BOOKING.MEAL');
    let mealsExtrasTotal = 0;

    const segments = draft.segments ?? [];
    for (let si = 0; si < segments.length; si++) {
      const seg = segments[si];
      if (!seg || !Array.isArray(seg.travelers)) {
        continue;
      }
      const leg =
        legs.find((l) => l.id === seg.train_trip_id) ?? legs[si] ?? null;
      const mealOpts = leg?.meal_options ?? [];

      for (const t of seg.travelers) {
        const meals = t.meals ?? [];
        for (const m of meals) {
          const opt = mealOpts.find((o) => o.id === m.meal_option_id);
          const unit = Number(opt?.price ?? 0);
          const amount = unit * (m.units ?? 0);
          if (amount > 0 && opt) {
            mealsExtrasTotal += amount;
          }
        }
      }
    }

    if (mealsExtrasTotal > 0) {
      lineItems.push({
        id: 'train_meals_extras',
        name: mealLabel,
        amount: mealsExtrasTotal,
      });
    }

    if (draft.insurance_opt_in && (draft.insurance_amount ?? 0) > 0) {
      lineItems.push({
        id: 'insurance',
        name: this.translate.instant('TRAIN_BOOKING.MEDICAL_INSURANCE'),
        amount: draft.insurance_amount ?? 0,
      });
    }

    const extras = lineItems.reduce((s, x) => s + x.amount, 0);
    return {
      baseFare,
      lineItems,
      total: ticketTotal + extras,
      currency,
    };
  });

  constructor() {
    this.navigationPreviousUrl = this.router.url;
    this.router.events
      .pipe(
        filter((e): e is NavigationEnd => e instanceof NavigationEnd),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((e) => {
        const next = e.urlAfterRedirects;
        const leftSeat =
          this.navigationPreviousUrl.includes('/seats') &&
          !next.includes('/seats');
        this.navigationPreviousUrl = next;
        if (
          leftSeat &&
          !next.includes('/confirmation') &&
          !next.includes('/payment')
        ) {
          this.clearSeatsAndMealsAfterLeavingSeatStep();
        }
      });

    effect(() => {
      const primary = this.selectedTripDetails();
      const step = this.state.currentStep();
      if (!primary || step < 2) {
        return;
      }
      const pid = primary.id;
      for (const leg of flattenSegments(primary)) {
        if (leg.id !== pid) {
          this.loadTripDetails(leg.id, { selectAsPrimary: false });
        }
      }
    });

    effect(() => {
      const legs = this.flattenedSegments();
      const count = this.passengerCount();
      if (legs.length && count > 0) {
        this.syncDraftSegmentsForLegs(legs, count);
      }
    });
  }

  setSelectedTrainId(trainId: number): void {
    this.state.selectedTrainId.set(trainId);
  }

  setCurrentStep(step: number): void {
    this.state.currentStep.set(step);
  }

  updateDraft(draft: TrainBookingDraft): void {
    this.state.replaceBookingDraft(draft);
  }

  updatePaymentMethod(method: TrainPaymentMethod | null): void {
    this.state.bookingDraft.update((current) => ({
      ...current,
      payment_method: method,
    }));
  }

  buildPaymentMethod(isHold: boolean): TrainPaymentMethod | undefined {
    if (isHold) {
      return undefined;
    }
    const isPersonal = this.bookingState.bookingType() === 'personal';
    if (isPersonal && this.useAmazonPay()) {
      return 'amazon';
    }
    return 'wallet';
  }

  updateBillingDetails(details: {
    reasonForTravel: string;
    travelRemarks?: string;
    billToClient?: boolean;
  }): void {
    this.state.bookingDraft.update((current) => ({
      ...current,
      billing: {
        reasonForTravel: details.reasonForTravel,
        travelRemarks: details.travelRemarks ?? '',
        billToClient: details.billToClient ?? false,
      },
    }));
  }

  buildBillingEntity(): TrainBookingBillingEntity {
    const billing = this.state.bookingDraft().billing;
    return toTrainBookingBillingEntity({
      reasonForTravel: billing?.reasonForTravel,
      travelRemarks: billing?.travelRemarks,
      billToClient: billing?.billToClient,
    });
  }

  setBookingUpgrades(upgradeIds: number[]): void {
    const upgrades = upgradeIds
      .map((id) => Number(id))
      .filter((id) => Number.isFinite(id) && id > 0)
      .map((upgrade_id) => ({ upgrade_id }));
    this.state.bookingDraft.update((current) => ({
      ...current,
      upgrades,
    }));
  }

  setUseAmazonPay(useAmazonPay: boolean): void {
    this.useAmazonPay.set(useAmazonPay);
    if (useAmazonPay) {
      this.updatePaymentMethod(null);
    }
  }

  /**
   * Loads and caches POST /api/trains/:id/details. Primary selection drives `flattenedSegments`.
   */
  loadTripDetails(
    trainTripId: number,
    options?: { refresh?: boolean; selectAsPrimary?: boolean },
  ): void {
    const selectAsPrimary = options?.selectAsPrimary !== false;

    if (selectAsPrimary) {
      this.state.tripDetailsSelectedId.set(trainTripId);
      this.state.tripDetailsError.set(null);
      this.state.selectedTrainId.set(trainTripId);
    }

    if (options?.refresh) {
      this.state.removeTripDetailsFromCache(trainTripId);
    } else if (this.state.tripDetailsById().get(trainTripId)) {
      if (selectAsPrimary) {
        this.state.tripDetailsLoading.set(false);
      }
      return;
    }

    const payload = this.trainsSearchFacade.buildTrainDetailsRequestPayload();
    if (!payload) {
      if (selectAsPrimary) {
        this.state.tripDetailsError.set(
          'Search criteria required to load train details',
        );
        this.state.tripDetailsLoading.set(false);
      }
      return;
    }

    if (selectAsPrimary) {
      this.state.tripDetailsLoading.set(true);
    }

    this.tripDetailsService
      .getTrainDetails(trainTripId, payload)
      .pipe(
        catchError((err) => {
          if (selectAsPrimary) {
            this.state.tripDetailsError.set(
              err?.error?.message ?? 'Failed to load train details',
            );
            this.state.tripDetailsLoading.set(false);
          }
          return of(null);
        }),
      )
      .subscribe((res) => {
        if (res?.status && res.data) {
          this.state.setTripDetails(trainTripId, res.data);
        } else if (res && !res.status && selectAsPrimary) {
          this.state.tripDetailsError.set(
            res.message || 'Failed to load train details',
          );
        }
        if (selectAsPrimary) {
          this.state.tripDetailsLoading.set(false);
        }
      });
  }

  /** Assign seat to a specific traveler on a segment (API shape: `seat: { seat_id }`). */
  selectSeat(
    trainTripId: number,
    travelerIndex: number,
    seatId: number,
  ): void {
    const draft = this.state.bookingDraft();
    const segments = draft.segments ?? [];
    const segIdx = segments.findIndex((s) => s.train_trip_id === trainTripId);
    if (segIdx < 0) {
      return;
    }
    const seg = segments[segIdx];
    const segTravelers = seg.travelers ?? [];
    const max = this.passengerCount();
    if (travelerIndex < 0 || travelerIndex >= max) {
      return;
    }
    let nextTravelers = segTravelers.map((t) => ({
      ...t,
      meals: [...(t.meals ?? [])],
    }));
    const already = nextTravelers.filter((t) => t.seat?.seat_id === seatId);
    for (const t of already) {
      if (t.traveler_index !== travelerIndex) {
        nextTravelers = nextTravelers.map((x) =>
          x.traveler_index === t.traveler_index
            ? { ...x, seat: undefined }
            : x,
        );
      }
    }
    nextTravelers = nextTravelers.map((t) =>
      t.traveler_index === travelerIndex
        ? { ...t, seat: { seat_id: seatId } }
        : t,
    );
    const nextSegs = segments.map((s, i) =>
      i === segIdx ? { ...s, travelers: nextTravelers } : s,
    );
    this.state.bookingDraft.set({ ...draft, segments: nextSegs });
  }

  removeSeat(trainTripId: number, travelerIndex: number): void {
    const draft = this.state.bookingDraft();
    const segments = draft.segments ?? [];
    const segIdx = segments.findIndex((s) => s.train_trip_id === trainTripId);
    if (segIdx < 0) {
      return;
    }
    const seg = segments[segIdx];
    const segTravelers = seg.travelers ?? [];
    const nextTravelers = segTravelers.map((t) =>
      t.traveler_index === travelerIndex ? { ...t, seat: undefined } : t,
    );
    const nextSegs = segments.map((s, i) =>
      i === segIdx ? { ...s, travelers: nextTravelers } : s,
    );
    this.state.bookingDraft.set({ ...draft, segments: nextSegs });
  }

  /** UI: toggle seat; enforces max selections = passenger count per segment. */
  toggleSeat(trainTripId: number, seatId: number): void {
    const draft = this.state.bookingDraft();
    const segments = draft.segments ?? [];
    const segIdx = segments.findIndex((s) => s.train_trip_id === trainTripId);
    if (segIdx < 0) {
      return;
    }
    const seg = segments[segIdx];
    const segTravelers = seg.travelers ?? [];
    const max = this.passengerCount();
    const holder = segTravelers.find((t) => t.seat?.seat_id === seatId);
    if (holder) {
      this.removeSeat(trainTripId, holder.traveler_index);
      return;
    }
    const assigned = segTravelers.filter((t) => t.seat != null).length;
    if (assigned >= max) {
      return;
    }
    const emptyIdx = segTravelers.findIndex((t) => t.seat == null);
    if (emptyIdx < 0) {
      return;
    }
    const travelerIndex = segTravelers[emptyIdx].traveler_index;
    this.selectSeat(trainTripId, travelerIndex, seatId);
  }

  selectMeal(
    trainTripId: number,
    travelerIndex: number,
    mealOptionId: number,
    units: number,
  ): void {
    const draft = this.state.bookingDraft();
    const segments = draft.segments ?? [];
    const segIdx = segments.findIndex((s) => s.train_trip_id === trainTripId);
    if (segIdx < 0) {
      return;
    }
    const seg = segments[segIdx];
    const segTravelers = seg.travelers ?? [];
    const nextTravelers = segTravelers.map((t) => {
      if (t.traveler_index !== travelerIndex) {
        return { ...t, meals: [...(t.meals ?? [])] };
      }
      const meals = [...(t.meals ?? [])];
      const ix = meals.findIndex((m) => m.meal_option_id === mealOptionId);
      if (ix >= 0) {
        meals[ix] = { meal_option_id: mealOptionId, units };
      } else {
        meals.push({ meal_option_id: mealOptionId, units });
      }
      return { ...t, meals };
    });
    const nextSegs = segments.map((s, i) =>
      i === segIdx ? { ...s, travelers: nextTravelers } : s,
    );
    this.state.bookingDraft.set({ ...draft, segments: nextSegs });
  }

  removeMeal(
    trainTripId: number,
    travelerIndex: number,
    mealOptionId: number,
  ): void {
    const draft = this.state.bookingDraft();
    const segments = draft.segments ?? [];
    const segIdx = segments.findIndex((s) => s.train_trip_id === trainTripId);
    if (segIdx < 0) {
      return;
    }
    const seg = segments[segIdx];
    const segTravelers = seg.travelers ?? [];
    const nextTravelers = segTravelers.map((t) => {
      if (t.traveler_index !== travelerIndex) {
        return { ...t, meals: [...(t.meals ?? [])] };
      }
      return {
        ...t,
        meals: (t.meals ?? []).filter((m) => m.meal_option_id !== mealOptionId),
      };
    });
    const nextSegs = segments.map((s, i) =>
      i === segIdx ? { ...s, travelers: nextTravelers } : s,
    );
    this.state.bookingDraft.set({ ...draft, segments: nextSegs });
  }

  clearSeatsAndMealsAfterLeavingSeatStep(): void {
    const draft = this.state.bookingDraft();
    const segs = draft.segments ?? [];
    if (!segs.length) {
      return;
    }
    const nextSegs = segs.map((s) => ({
      ...s,
      travelers: (s.travelers ?? []).map((t) => ({
        ...t,
        seat: undefined,
        meals: [],
      })),
    }));
    this.state.bookingDraft.set({ ...draft, segments: nextSegs });
  }

  private syncDraftSegmentsForLegs(
    legs: TrainTripDetails[],
    travelerCount: number,
  ): void {
    if (!legs.length || travelerCount < 1) {
      return;
    }
    const draft = this.state.bookingDraft();
    const existingSegments = draft.segments ?? [];
    const nextSegs: TrainBookingDraftSegment[] = legs.map((leg) => {
      const existing = existingSegments.find((s) => s.train_trip_id === leg.id);
      const prevTravelers = existing?.travelers ?? [];
      const travelers: TrainBookingDraftSegmentTraveler[] = [];
      for (let i = 0; i < travelerCount; i++) {
        const prev = prevTravelers.find((t) => t.traveler_index === i);
        travelers.push({
          traveler_index: i,
          seat: prev?.seat ? { seat_id: prev.seat.seat_id } : undefined,
          meals: prev?.meals?.length ? [...prev.meals] : [],
        });
      }
      return { train_trip_id: leg.id, travelers };
    });
    if (this.segmentsStructureEqual(existingSegments, nextSegs)) {
      return;
    }
    this.state.bookingDraft.set({ ...draft, segments: nextSegs });
  }

  private segmentsStructureEqual(
    a: TrainBookingDraftSegment[],
    b: TrainBookingDraftSegment[],
  ): boolean {
    if (a.length !== b.length) {
      return false;
    }
    for (let i = 0; i < b.length; i++) {
      if (a[i].train_trip_id !== b[i].train_trip_id) {
        return false;
      }
      const aT = a[i].travelers ?? [];
      const bT = b[i].travelers ?? [];
      if (aT.length !== bT.length) {
        return false;
      }
      for (let j = 0; j < bT.length; j++) {
        const x = aT[j];
        const y = bT[j];
        if (x.traveler_index !== y.traveler_index) {
          return false;
        }
        if (x.seat?.seat_id !== y.seat?.seat_id) {
          return false;
        }
        const xMeals = x.meals ?? [];
        const yMeals = y.meals ?? [];
        if (xMeals.length !== yMeals.length) {
          return false;
        }
        for (let k = 0; k < xMeals.length; k++) {
          if (
            xMeals[k].meal_option_id !== yMeals[k].meal_option_id ||
            xMeals[k].units !== yMeals[k].units
          ) {
            return false;
          }
        }
      }
    }
    return true;
  }

  submitBooking(
    payload: Omit<TrainBookingRequest, 'payment_method'>,
    payment?: Pick<TrainBookingRequest, 'payment_method'>,
  ): Observable<TrainBookingResponse> {
    if (this.submitting()) {
      return EMPTY;
    }
    this.submitting.set(true);
    this.state.isLoading.set(true);
    this.state.error.set(null);

    const request: TrainBookingRequest = {
      ...payload,
      ...(payment ?? {}),
    };

    return this.api.createBooking(request).pipe(
      map((response) => {
        if (response.status && response.data) {
          this.state.lastBookingResponse.set(response.data);
        } else {
          this.state.error.set(response.message);
        }
        return response;
      }),
      catchError((error) => {
        this.state.error.set(
          error?.error?.message ?? 'Failed to submit train booking',
        );
        return of<TrainBookingResponse>({
          status: false,
          message: error?.error?.message ?? 'Failed to submit train booking',
        });
      }),
      finalize(() => {
        this.submitting.set(false);
        this.state.isLoading.set(false);
      }),
    );
  }

  payHoldBooking(
    bookingId: number,
    payload: TrainBookingPayRequest,
  ): Observable<TrainBookingResponse> {
    if (this.submitting()) {
      return EMPTY;
    }
    this.submitting.set(true);
    this.state.isLoading.set(true);
    this.state.error.set(null);

    return this.api.payBooking(bookingId, payload).pipe(
      map((response) => {
        if (response.status && response.data) {
          this.state.lastBookingResponse.set(response.data);
        } else {
          this.state.error.set(response.message);
        }
        return response;
      }),
      catchError((error) => {
        this.state.error.set(
          error?.error?.message ?? 'Failed to process payment',
        );
        return of<TrainBookingResponse>({
          status: false,
          message: error?.error?.message ?? 'Failed to process payment',
        });
      }),
      finalize(() => {
        this.submitting.set(false);
        this.state.isLoading.set(false);
      }),
    );
  }

  getETicket(bookingId: number) {
    return this.api.getETicket(bookingId);
  }
}
