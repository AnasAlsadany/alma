import { Injectable, inject, signal, computed, OnDestroy } from '@angular/core';
import { Subject, Subscription, forkJoin } from 'rxjs';
import {
  debounceTime,
  distinctUntilChanged,
  switchMap,
  catchError,
  tap,
  finalize,
} from 'rxjs/operators';
import { of } from 'rxjs';
import { HotelSearchService } from '../api/hotel-search.service';
import { BookingStateService } from '../../../flight-bookings/services/state/booking.state';
import { mapTripBookingTypeToServiceBookingFor } from '../../../../shared/utils/trip-booking-type.util';
import { TripBookingType } from '../../../../shared/models/trip-booking-type.model';
import {
  SearchHotels,
  HotelSearchState,
  Hotel,
  PopularLocation,
  PopularLocationDto,
  Traveler,
  TravelerDto,
  SearchStatus,
  HotelFilters,
  PaginationMeta,
  ApiError,
} from '../models/hotel-search.models';

@Injectable({
  providedIn: 'root',
})
export class HotelSearchFacade implements OnDestroy {
  private readonly searchService = inject(HotelSearchService);
  private readonly bookingState = inject(BookingStateService);
  private readonly searchSubject$ = new Subject<SearchHotels>();
  private searchSubscription?: Subscription;

  readonly hotels = signal<Hotel[]>([]);
  readonly locations = signal<PopularLocation[]>([]);
  readonly travelers = signal<Traveler[]>([]);
  readonly loading = signal<boolean>(false);
  readonly locationsLoading = signal<boolean>(false);
  readonly travelersLoading = signal<boolean>(false);
  readonly error = signal<string | null>(null);
  readonly locationsError = signal<string | null>(null);
  readonly travelersError = signal<string | null>(null);
  readonly pagination = signal<PaginationMeta | null>(null);
  readonly searchCriteria = signal<SearchHotels | null>(null);
  readonly filters = signal<HotelFilters | null>(null);
  readonly selectedLocation = signal<PopularLocation | null>(null);
  readonly selectedTraveler = signal<Traveler | null>(null);

  readonly searchStatus = computed<SearchStatus>(() => {
    if (this.loading()) return 'loading';
    if (this.error()) return 'error';
    if (this.hotels().length === 0 && this.searchCriteria()) return 'empty';
    if (this.hotels().length > 0) return 'success';
    return 'idle';
  });

  readonly hasResults = computed(() => this.hotels().length > 0);

  readonly hasMore = computed(() => {
    const pag = this.pagination();
    return pag ? pag.hasNextPage : false;
  });

  readonly bookableTravelers = computed(() =>
    this.travelers().filter((t) => t.canBook),
  );

  readonly travelersNeedingProfile = computed(() =>
    this.travelers().filter((t) => t.requiresProfileCompletion),
  );

  readonly locationsLoaded = computed(
    () => this.locations().length > 0 && !this.locationsLoading(),
  );

  readonly travelersLoaded = computed(
    () => this.travelers().length > 0 && !this.travelersLoading(),
  );

  readonly initialDataReady = computed(
    () => this.locationsLoaded() && this.travelersLoaded(),
  );

  readonly state = computed<HotelSearchState>(() => ({
    hotels: this.hotels(),
    locations: this.locations(),
    travelers: this.travelers(),
    loading: this.loading(),
    locationsLoading: this.locationsLoading(),
    travelersLoading: this.travelersLoading(),
    error: this.error(),
    locationsError: this.locationsError(),
    travelersError: this.travelersError(),
    pagination: this.pagination(),
    filters: this.filters(),
    searchCriteria: this.searchCriteria(),
    selectedLocation: this.selectedLocation(),
    selectedTraveler: this.selectedTraveler(),
  }));

  constructor() {
    this.initializeSearchStream();
  }

  private initializeSearchStream(): void {
    this.searchSubscription = this.searchSubject$
      .pipe(
        debounceTime(400),
        distinctUntilChanged(
          (prev, curr) => JSON.stringify(prev) === JSON.stringify(curr),
        ),
        tap(() => {
          this.loading.set(true);
          this.error.set(null);
        }),
        switchMap((request) =>
          this.searchService.search(request).pipe(
            catchError((error: ApiError) => {
              this.error.set(error.message);
              return of({ hotels: [], meta: null, filters: undefined });
            }),
          ),
        ),
        finalize(() => this.loading.set(false)),
      )
      .subscribe((response) => {
        this.hotels.set(response.hotels);
        this.pagination.set(response.meta);
        if (response.filters) {
          this.filters.set(response.filters as any);
        }
      });
  }

  loadInitialData(): void {
    this.locationsLoading.set(true);
    this.travelersLoading.set(true);

    forkJoin({
      locations: this.searchService.getPopularLocations({ limit: 100 }),
      travelers: this.searchService.getTravelers(
        this.bookingState.corporateId(),
        this.resolveBookingFor(),
      ),
    })
      .pipe(
        catchError((error) => {
          return of({ locations: { data: [] }, travelers: { data: [] } });
        }),
        finalize(() => {
          this.locationsLoading.set(false);
          this.travelersLoading.set(false);
        }),
      )
      .subscribe(({ locations, travelers }) => {
        this.locations.set(this.transformLocations(locations.data));
        this.travelers.set(this.transformTravelers(travelers.data));
      });
  }

  loadLocations(limit: number = 100): void {
    this.locationsLoading.set(true);
    this.locationsError.set(null);

    this.searchService
      .getPopularLocations({ limit })
      .pipe(
        catchError((error: ApiError) => {
          this.locationsError.set(error.message);
          return of({ data: [], total: 0 });
        }),
        finalize(() => this.locationsLoading.set(false)),
      )
      .subscribe((response) => {
        this.locations.set(this.transformLocations(response.data));
      });
  }

  loadTravelers(): void {
    this.travelersLoading.set(true);
    this.travelersError.set(null);

    this.searchService
      .getTravelers(this.bookingState.corporateId(), this.resolveBookingFor())
      .pipe(
        catchError((error: ApiError) => {
          this.travelersError.set(error.message);
          return of({ data: [], total: 0 });
        }),
        finalize(() => this.travelersLoading.set(false)),
      )
      .subscribe((response) => {
        this.travelers.set(this.transformTravelers(response.data));
      });
  }

  private resolveBookingFor(): string {
    return mapTripBookingTypeToServiceBookingFor(
      this.bookingState.bookingType() || TripBookingType.Business,
    );
  }

  search(request: SearchHotels): void {
    this.searchCriteria.set(request);
    this.searchSubject$.next(request);
  }

  searchImmediate(request: SearchHotels): void {
    this.searchCriteria.set(request);
    this.loading.set(true);
    this.error.set(null);

    this.searchService
      .search(request)
      .pipe(
        catchError((error: ApiError) => {
          this.error.set(error.message);
          return of({ hotels: [], meta: null, filters: undefined });
        }),
        finalize(() => this.loading.set(false)),
      )
      .subscribe((response) => {
        this.hotels.set(response.hotels);
        this.pagination.set(response.meta);
        if (response.filters) {
          this.filters.set(response.filters as any);
        }
      });
  }

  loadMore(): void {
    const currentCriteria = this.searchCriteria();
    const currentPagination = this.pagination();

    if (
      !currentCriteria ||
      !currentPagination ||
      !currentPagination.hasNextPage
    ) {
      return;
    }

    const nextPageRequest: SearchHotels = {
      ...currentCriteria,
      page: currentPagination.currentPage + 1,
    };

    this.loading.set(true);
    this.searchService
      .search(nextPageRequest)
      .pipe(
        catchError((error: ApiError) => {
          this.error.set(error.message);
          return of({ hotels: [], meta: null, filters: undefined });
        }),
        finalize(() => this.loading.set(false)),
      )
      .subscribe((response) => {
        this.hotels.set([...this.hotels(), ...(response.hotels)]);
        this.pagination.set(response.meta);
      });
  }

  refresh(): void {
    const criteria = this.searchCriteria();
    if (criteria) {
      this.searchImmediate(criteria);
    }
  }

  selectLocation(location: PopularLocation | null): void {
    this.selectedLocation.set(location);
  }

  selectTraveler(traveler: Traveler | null): boolean {
    if (!traveler) {
      this.selectedTraveler.set(null);
      return true;
    }
    if (!traveler.canBook) {
      this.error.set(
        'Selected traveler must complete their profile before booking.',
      );
      return false;
    }
    this.selectedTraveler.set(traveler);
    return true;
  }

  reset(keepInitialData: boolean = true): void {
    this.hotels.set([]);
    this.loading.set(false);
    this.error.set(null);
    this.pagination.set(null);
    this.searchCriteria.set(null);
    this.filters.set(null);
    this.selectedLocation.set(null);
    this.selectedTraveler.set(null);

    if (!keepInitialData) {
      this.locations.set([]);
      this.travelers.set([]);
      this.locationsLoading.set(false);
      this.travelersLoading.set(false);
      this.locationsError.set(null);
      this.travelersError.set(null);
    }
  }

  clearError(type: 'all' | 'search' | 'locations' | 'travelers' = 'all'): void {
    if (type === 'all' || type === 'search') {
      this.error.set(null);
    }
    if (type === 'all' || type === 'locations') {
      this.locationsError.set(null);
    }
    if (type === 'all' || type === 'travelers') {
      this.travelersError.set(null);
    }
  }

  private transformLocations(dtos: PopularLocationDto[]): PopularLocation[] {
    return dtos.map((dto) => ({
      id: dto.id,
      name: dto.name,
      displayName: `${dto.city}, ${dto.country}`,
      country: dto.country,
      city: dto.city,
    }));
  }

  private transformTravelers(dtos: TravelerDto[]): Traveler[] {
    return dtos.map((dto) => ({
      id: dto.id,
      name: dto.name,
      email: dto.email,
      role: dto.role ?? dto.type ?? 'user',
      has_complete_profile: !!dto.has_complete_profile,
      hasCompleteProfile: !!dto.has_complete_profile,
      canBook: !!dto.has_complete_profile,
      requiresProfileCompletion: !dto.has_complete_profile,
      displayName: `${dto.name} (${dto.email})`,
      profileCompletionUrl: dto.has_complete_profile
        ? undefined
        : '/profile/complete',
    }));
  }

  ngOnDestroy(): void {
    this.searchSubscription?.unsubscribe();
  }
}
