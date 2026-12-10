import { Injectable, OnDestroy, computed, inject, signal } from '@angular/core';
import {
  Subject,
  Subscription,
  catchError,
  debounceTime,
  distinctUntilChanged,
  finalize,
  forkJoin,
  of,
} from 'rxjs';
import { VisaService } from '../api/visa.service';
import { BookingStateService } from '../../../flight-bookings/services/state/booking.state';
import type { Traveler } from '../../../hotel-booking/services/models/hotel-search.models';
import {
  VisaApiError,
  VisaBookingFor,
  VisaDestinationCard,
  VisaEntryType,
  VisaPagination,
  VisaSearchRequest,
  VisaSearchStatus,
  VisaValueLabel,
} from '../models/visa-search.models';
import { VisaLocation, VisaTravelerDto } from '../models/visa-meta.models';
import { mapVisaBookingFor } from '../../utils/visa-search.utils';

@Injectable({
  providedIn: 'root',
})
export class VisaSearchFacade implements OnDestroy {
  private readonly visaService = inject(VisaService);
  private readonly bookingState = inject(BookingStateService);

  private filterSubject$ = new Subject<VisaSearchRequest>();
  private filterStreamSubscription?: Subscription;
  private httpSubscription?: Subscription;
  private travelersSubscription?: Subscription;

  readonly destinations = signal<VisaDestinationCard[]>([]);
  readonly locations = signal<VisaLocation[]>([]);
  readonly visaTypes = signal<VisaValueLabel[]>([]);
  readonly entryTypeValues = signal<VisaEntryType[]>([]);
  readonly bookingForValues = signal<VisaBookingFor[]>([]);
  readonly travelers = signal<Traveler[]>([]);
  readonly loading = signal(false);
  readonly metaLoading = signal(false);
  readonly travelersLoading = signal(false);
  readonly error = signal<string | null>(null);
  readonly metaError = signal<string | null>(null);
  readonly travelersError = signal<string | null>(null);
  readonly pagination = signal<VisaPagination | null>(null);
  readonly searchCriteria = signal<VisaSearchRequest | null>(null);

  readonly searchStatus = computed<VisaSearchStatus>(() => {
    if (this.loading()) return 'loading';
    if (this.error()) return 'error';
    if (this.destinations().length === 0 && this.searchCriteria()) return 'empty';
    if (this.destinations().length > 0) return 'success';
    return 'idle';
  });

  readonly hasResults = computed(() => this.destinations().length > 0);
  readonly bookableTravelers = computed(() =>
    this.travelers().filter((traveler) => traveler.canBook),
  );
  readonly metaLoaded = computed(
    () => this.locations().length > 0 && !this.metaLoading(),
  );
  readonly travelersLoaded = computed(
    () => this.travelers().length > 0 && !this.travelersLoading(),
  );
  readonly initialDataReady = computed(() => this.metaLoaded() && this.travelersLoaded());

  constructor() {
    this.bindDebouncedFilterStream();
  }

  loadInitialData(): void {
    this.metaLoading.set(true);
    this.travelersLoading.set(true);

    const bookingFor = mapVisaBookingFor(this.bookingState.bookingType());
    const corporateId = this.bookingState.corporateId();

    forkJoin({
      meta: this.visaService.getMeta(),
      travelers: this.visaService.getTravelers(bookingFor, corporateId),
    })
      .pipe(
        catchError(() =>
          of({
            meta: {
              booking_for: [],
              entry_type: [],
              visa_type: [],
              locations: [],
            },
            travelers: [] as VisaTravelerDto[],
          }),
        ),
        finalize(() => {
          this.metaLoading.set(false);
          this.travelersLoading.set(false);
        }),
      )
      .subscribe(({ meta, travelers }) => {
        this.applyMeta(meta);
        this.travelers.set(this.transformTravelers(travelers));
      });
  }

  loadMeta(): void {
    this.metaLoading.set(true);
    this.metaError.set(null);

    this.visaService
      .getMeta()
      .pipe(
        catchError((error: VisaApiError) => {
          this.metaError.set(error.message);
          return of({
            booking_for: [],
            entry_type: [],
            visa_type: [],
            locations: [],
          });
        }),
        finalize(() => this.metaLoading.set(false)),
      )
      .subscribe((meta) => this.applyMeta(meta));
  }

  loadTravelers(bookingFor?: VisaBookingFor): void {
    this.travelersLoading.set(true);
    this.travelersError.set(null);

    const resolvedBookingFor =
      bookingFor ?? mapVisaBookingFor(this.bookingState.bookingType());
    const corporateId = this.bookingState.corporateId();

    this.travelersSubscription?.unsubscribe();
    this.travelersSubscription = this.visaService
      .getTravelers(resolvedBookingFor, corporateId)
      .pipe(
        catchError((error: VisaApiError) => {
          this.travelersError.set(error.message);
          return of([] as VisaTravelerDto[]);
        }),
        finalize(() => this.travelersLoading.set(false)),
      )
      .subscribe((travelers) => {
        this.travelers.set(this.transformTravelers(travelers));
      });
  }

  /** Debounced search for refine/filter (400ms). */
  search(request: VisaSearchRequest): void {
    this.searchCriteria.set(request);
    this.filterSubject$.next(request);
  }

  /** Immediate search for criteria / searchbar / pagination. */
  searchImmediate(request: VisaSearchRequest): void {
    this.cancelPendingFilterSearch();
    this.executeHttpSearch(request);
  }

  reset(keepInitialData = true): void {
    this.cancelPendingFilterSearch();
    this.httpSubscription?.unsubscribe();
    this.httpSubscription = undefined;

    this.destinations.set([]);
    this.loading.set(false);
    this.error.set(null);
    this.pagination.set(null);
    this.searchCriteria.set(null);

    if (!keepInitialData) {
      this.locations.set([]);
      this.visaTypes.set([]);
      this.entryTypeValues.set([]);
      this.bookingForValues.set([]);
      this.travelers.set([]);
    }
  }

  ngOnDestroy(): void {
    this.filterStreamSubscription?.unsubscribe();
    this.httpSubscription?.unsubscribe();
    this.travelersSubscription?.unsubscribe();
    this.filterSubject$.complete();
  }

  private applyMeta(meta: {
    booking_for: VisaValueLabel[];
    entry_type: VisaValueLabel[];
    visa_type: VisaValueLabel[];
    locations: VisaLocation[];
  }): void {
    this.locations.set(meta.locations ?? []);
    this.visaTypes.set(meta.visa_type ?? []);
    this.entryTypeValues.set(
      (meta.entry_type ?? [])
        .map((item) => item.value as VisaEntryType)
        .filter((value): value is VisaEntryType => !!value),
    );
    this.bookingForValues.set(
      (meta.booking_for ?? [])
        .map((item) => item.value as VisaBookingFor)
        .filter((value): value is VisaBookingFor => !!value),
    );
  }

  private bindDebouncedFilterStream(): void {
    this.filterStreamSubscription?.unsubscribe();
    this.filterStreamSubscription = this.filterSubject$
      .pipe(
        debounceTime(400),
        distinctUntilChanged(
          (prev, curr) => JSON.stringify(prev) === JSON.stringify(curr),
        ),
      )
      .subscribe((request) => this.executeHttpSearch(request));
  }

  private cancelPendingFilterSearch(): void {
    this.filterStreamSubscription?.unsubscribe();
    this.filterSubject$ = new Subject<VisaSearchRequest>();
    this.bindDebouncedFilterStream();
  }

  private executeHttpSearch(request: VisaSearchRequest): void {
    this.searchCriteria.set(request);
    this.loading.set(true);
    this.error.set(null);

    this.httpSubscription?.unsubscribe();
    this.httpSubscription = this.visaService
      .search(request)
      .pipe(
        catchError((error: VisaApiError) => {
          this.error.set(error.message);
          return of({ destinations: [], pagination: this.emptyPagination() });
        }),
        finalize(() => this.loading.set(false)),
      )
      .subscribe((response) => {
        this.destinations.set(response.destinations ?? []);
        this.pagination.set(response.pagination ?? this.emptyPagination());
      });
  }

  private transformTravelers(dtos: VisaTravelerDto[]): Traveler[] {
    return dtos.map((dto) => {
      const id = dto.traveler_id ?? dto.id;
      // Staff `self` often omits the flag; treat missing as complete (holiday/hotel parity).
      const hasCompleteProfile =
        dto.has_complete_profile == null ? true : !!dto.has_complete_profile;
      const name = (dto.name ?? dto.full_name ?? '').trim() || String(id);
      return {
        id,
        name,
        email: dto.email ?? '',
        role: dto.role ?? dto.type ?? 'user',
        type: dto.type === 'family_member' || dto.traveler_type === 'family_member'
          ? 'family_member'
          : 'user',
        has_complete_profile: hasCompleteProfile,
        canBook: hasCompleteProfile,
        requiresProfileCompletion: !hasCompleteProfile,
        displayName: dto.email ? `${name} (${dto.email})` : name,
        profileCompletionUrl: hasCompleteProfile ? undefined : '/profile/complete',
      };
    });
  }

  private emptyPagination(): VisaPagination {
    return {
      total: 0,
      per_page: 12,
      current_page: 1,
      last_page: 1,
      from: null,
      to: null,
    };
  }
}
