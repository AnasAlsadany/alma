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
import { HolidayPackagesService } from '../api/holiday-packages.service';
import { HotelSearchService } from '../../../hotel-booking/services/api/hotel-search.service';
import { BookingStateService } from '../../../flight-bookings/services/state/booking.state';
import { mapTripBookingTypeToServiceBookingFor } from '../../../../shared/utils/trip-booking-type.util';
import { TripBookingType } from '../../../../shared/models/trip-booking-type.model';
import type { Traveler, TravelerDto } from '../../../hotel-booking/services/models/hotel-search.models';
import {
  HolidayApiError,
  HolidayCity,
  HolidayPagination,
  HolidaySearchStatus,
  SearchHolidayPackages,
  HolidayPackageSearchItem,
} from '../models/holiday-search.models';

@Injectable({
  providedIn: 'root',
})
export class HolidaySearchFacade implements OnDestroy {
  private readonly packagesService = inject(HolidayPackagesService);
  private readonly hotelSearchService = inject(HotelSearchService);
  private readonly bookingState = inject(BookingStateService);

  private filterSubject$ = new Subject<SearchHolidayPackages>();
  private filterStreamSubscription?: Subscription;
  private httpSubscription?: Subscription;

  readonly packages = signal<HolidayPackageSearchItem[]>([]);
  readonly citiesFrom = signal<HolidayCity[]>([]);
  readonly citiesTo = signal<HolidayCity[]>([]);
  readonly travelers = signal<Traveler[]>([]);
  readonly loading = signal(false);
  readonly citiesLoading = signal(false);
  readonly travelersLoading = signal(false);
  readonly error = signal<string | null>(null);
  readonly citiesError = signal<string | null>(null);
  readonly travelersError = signal<string | null>(null);
  readonly pagination = signal<HolidayPagination | null>(null);
  readonly searchCriteria = signal<SearchHolidayPackages | null>(null);

  readonly searchStatus = computed<HolidaySearchStatus>(() => {
    if (this.loading()) return 'loading';
    if (this.error()) return 'error';
    if (this.packages().length === 0 && this.searchCriteria()) return 'empty';
    if (this.packages().length > 0) return 'success';
    return 'idle';
  });

  readonly hasResults = computed(() => this.packages().length > 0);

  readonly bookableTravelers = computed(() =>
    this.travelers().filter((traveler) => traveler.canBook),
  );

  readonly citiesLoaded = computed(
    () => this.citiesFrom().length > 0 && this.citiesTo().length > 0 && !this.citiesLoading(),
  );

  readonly travelersLoaded = computed(
    () => this.travelers().length > 0 && !this.travelersLoading(),
  );

  readonly initialDataReady = computed(() => this.citiesLoaded() && this.travelersLoaded());

  constructor() {
    this.bindDebouncedFilterStream();
  }

  loadInitialData(): void {
    this.citiesLoading.set(true);
    this.travelersLoading.set(true);

    forkJoin({
      cities: this.packagesService.getCities(1, 50),
      travelers: this.hotelSearchService.getTravelers(
        this.bookingState.corporateId(),
        this.resolveBookingFor(),
      ),
    })
      .pipe(
        catchError(() =>
          of({
            cities: {
              from: { data: [], pagination: this.emptyPagination() },
              to: { data: [], pagination: this.emptyPagination() },
            },
            travelers: { data: [] as Traveler[], total: 0 },
          }),
        ),
        finalize(() => {
          this.citiesLoading.set(false);
          this.travelersLoading.set(false);
        }),
      )
      .subscribe(({ cities, travelers }) => {
        this.citiesFrom.set(cities.from?.data ?? []);
        this.citiesTo.set(cities.to?.data ?? []);
        this.travelers.set(this.transformTravelers(travelers.data ?? []));
      });
  }

  loadCities(): void {
    this.citiesLoading.set(true);
    this.citiesError.set(null);

    this.packagesService
      .getCities(1, 50)
      .pipe(
        catchError((error: HolidayApiError) => {
          this.citiesError.set(error.message);
          return of({
            from: { data: [], pagination: this.emptyPagination() },
            to: { data: [], pagination: this.emptyPagination() },
          });
        }),
        finalize(() => this.citiesLoading.set(false)),
      )
      .subscribe((cities) => {
        this.citiesFrom.set(cities.from?.data ?? []);
        this.citiesTo.set(cities.to?.data ?? []);
      });
  }

  loadTravelers(): void {
    this.travelersLoading.set(true);
    this.travelersError.set(null);

    this.hotelSearchService
      .getTravelers(this.bookingState.corporateId(), this.resolveBookingFor())
      .pipe(
        catchError((error: HolidayApiError) => {
          this.travelersError.set(error.message);
          return of({ data: [] as Traveler[], total: 0 });
        }),
        finalize(() => this.travelersLoading.set(false)),
      )
      .subscribe((response) => {
        this.travelers.set(this.transformTravelers(response.data ?? []));
      });
  }

  private resolveBookingFor(): string {
    return mapTripBookingTypeToServiceBookingFor(
      this.bookingState.bookingType() || TripBookingType.Business,
    );
  }

  /** Debounced search for sidebar filtration (400ms). */
  search(request: SearchHolidayPackages): void {
    this.searchCriteria.set(request);
    this.filterSubject$.next(request);
  }

  /** Immediate search for criteria / searchbar / pagination. Cancels pending filter debounce. */
  searchImmediate(request: SearchHolidayPackages): void {
    this.cancelPendingFilterSearch();
    this.executeHttpSearch(request);
  }

  reset(keepInitialData = true): void {
    this.cancelPendingFilterSearch();
    this.httpSubscription?.unsubscribe();
    this.httpSubscription = undefined;

    this.packages.set([]);
    this.loading.set(false);
    this.error.set(null);
    this.pagination.set(null);
    this.searchCriteria.set(null);

    if (!keepInitialData) {
      this.citiesFrom.set([]);
      this.citiesTo.set([]);
      this.travelers.set([]);
    }
  }

  ngOnDestroy(): void {
    this.filterStreamSubscription?.unsubscribe();
    this.httpSubscription?.unsubscribe();
    this.filterSubject$.complete();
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

  /** Drops any buffered/debounced filter requests so immediate search wins. */
  private cancelPendingFilterSearch(): void {
    this.filterStreamSubscription?.unsubscribe();
    this.filterSubject$ = new Subject<SearchHolidayPackages>();
    this.bindDebouncedFilterStream();
  }

  private executeHttpSearch(request: SearchHolidayPackages): void {
    this.searchCriteria.set(request);
    this.loading.set(true);
    this.error.set(null);

    this.httpSubscription?.unsubscribe();
    this.httpSubscription = this.packagesService
      .search(request)
      .pipe(
        catchError((error: HolidayApiError) => {
          this.error.set(error.message);
          return of({ packages: [], pagination: this.emptyPagination() });
        }),
        finalize(() => this.loading.set(false)),
      )
      .subscribe((response) => {
        this.packages.set(response.packages ?? []);
        this.pagination.set(response.pagination ?? this.emptyPagination());
      });
  }

  private transformTravelers(dtos: TravelerDto[]): Traveler[] {
    return dtos.map((dto) => ({
      id: dto.id,
      name: dto.name,
      email: dto.email,
      role: dto.role ?? dto.type ?? 'user',
      type: dto.type,
      has_complete_profile: !!dto.has_complete_profile,
      canBook: !!dto.has_complete_profile,
      requiresProfileCompletion: !dto.has_complete_profile,
      displayName: `${dto.name} (${dto.email})`,
      profileCompletionUrl: dto.has_complete_profile ? undefined : '/profile/complete',
    }));
  }

  private emptyPagination(): HolidayPagination {
    return {
      total: 0,
      per_page: 15,
      current_page: 1,
      last_page: 1,
      from: null,
      to: null,
    };
  }
}
