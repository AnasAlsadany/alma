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
import { CabSearchService } from '../api/cab-search.service';
import { BookingStateService } from '../../../flight-bookings/services/state/booking.state';
import { mapTripBookingTypeToServiceBookingFor } from '../../../../shared/utils/trip-booking-type.util';
import { TripBookingType } from '../../../../shared/models/trip-booking-type.model';
import {
  SearchCabs,
  CabSearchState,
  CabVehicle,
  CabLocation,
  CabLocationDto,
  Traveler,
  TravelerDto,
  SearchStatus,
  PaginationMeta,
  ApiError,
} from '../models/cab-search.models';

@Injectable({
  providedIn: 'root',
})
export class CabSearchFacade implements OnDestroy {
  private readonly searchService = inject(CabSearchService);
  private readonly bookingState = inject(BookingStateService);
  private readonly searchSubject$ = new Subject<SearchCabs>();
  private searchSubscription?: Subscription;
  private immediateSearchSubscription?: Subscription;

  readonly vehicles = signal<CabVehicle[]>([]);
  readonly locations = signal<CabLocation[]>([]);
  readonly travelers = signal<Traveler[]>([]);
  readonly loading = signal<boolean>(false);
  readonly locationsLoading = signal<boolean>(false);
  readonly travelersLoading = signal<boolean>(false);
  readonly error = signal<string | null>(null);
  readonly locationsError = signal<string | null>(null);
  readonly travelersError = signal<string | null>(null);
  readonly pagination = signal<PaginationMeta | null>(null);
  readonly searchCriteria = signal<SearchCabs | null>(null);
  readonly selectedLocation = signal<CabLocation | null>(null);

  readonly searchStatus = computed<SearchStatus>(() => {
    if (this.loading()) return 'loading';
    if (this.error()) return 'error';
    if (this.vehicles().length === 0 && this.searchCriteria()) return 'empty';
    if (this.vehicles().length > 0) return 'success';
    return 'idle';
  });

  readonly hasResults = computed(() => this.vehicles().length > 0);

  readonly hasMore = computed(() => {
    const pag = this.pagination();
    return pag ? pag.hasNextPage : false;
  });

  readonly locationsLoaded = computed(
    () => this.locations().length > 0 && !this.locationsLoading(),
  );

  readonly travelersLoaded = computed(
    () => this.travelers().length > 0 && !this.travelersLoading(),
  );

  readonly initialDataReady = computed(
    () => this.locationsLoaded() && this.travelersLoaded(),
  );

  readonly state = computed<CabSearchState>(() => ({
    vehicles: this.vehicles(),
    locations: this.locations(),
    travelers: this.travelers(),
    loading: this.loading(),
    locationsLoading: this.locationsLoading(),
    travelersLoading: this.travelersLoading(),
    error: this.error(),
    locationsError: this.locationsError(),
    travelersError: this.travelersError(),
    pagination: this.pagination(),
    searchCriteria: this.searchCriteria(),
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
              return of({ vehicles: [], meta: null });
            }),
          ),
        ),
        finalize(() => this.loading.set(false)),
      )
      .subscribe((response) => {
        this.vehicles.set(response.vehicles);
        this.pagination.set(response.meta);
        this.loading.set(false);
      });
  }

  loadInitialData(): void {
    this.locationsLoading.set(true);
    this.travelersLoading.set(true);

    forkJoin({
      locations: this.searchService.getLocations({ limit: 100 }),
      travelers: this.searchService.getTravelers(
        this.bookingState.corporateId(),
        this.resolveBookingFor(),
      ),
    })
      .pipe(
        catchError(() =>
          of({
            locations: { data: [] as CabLocationDto[], total: 0 },
            travelers: { data: [] as TravelerDto[], total: 0 },
          }),
        ),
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

  loadTravelers(): void {
    this.travelersLoading.set(true);
    this.travelersError.set(null);

    this.searchService
      .getTravelers(this.bookingState.corporateId(), this.resolveBookingFor())
      .pipe(
        catchError((error: ApiError) => {
          this.travelersError.set(error.message);
          return of({ data: [] as TravelerDto[], total: 0 });
        }),
        finalize(() => this.travelersLoading.set(false)),
      )
      .subscribe((response) => {
        this.travelers.set(this.transformTravelers(response.data));
      });
  }

  resolveBookingFor(): 'business' | 'personal' | 'lta' {
    return mapTripBookingTypeToServiceBookingFor(
      this.bookingState.bookingType() || TripBookingType.Business,
    );
  }

  loadLocations(limit: number = 100): void {
    this.locationsLoading.set(true);
    this.locationsError.set(null);

    this.searchService
      .getLocations({ limit })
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

  search(request: SearchCabs): void {
    this.searchCriteria.set(request);
    this.searchSubject$.next(request);
  }

  searchImmediate(request: SearchCabs): void {
    this.searchCriteria.set(request);
    this.immediateSearchSubscription?.unsubscribe();
    this.loading.set(true);
    this.error.set(null);

    this.immediateSearchSubscription = this.searchService
      .search(request)
      .pipe(
        catchError((error: ApiError) => {
          this.error.set(error.message);
          return of({ vehicles: [], meta: null });
        }),
        finalize(() => this.loading.set(false)),
      )
      .subscribe((response) => {
        this.vehicles.set(response.vehicles);
        this.pagination.set(response.meta);
      });
  }

  loadMore(): void {
    const currentCriteria = this.searchCriteria();
    const currentPagination = this.pagination();

    if (!currentCriteria || !currentPagination || !currentPagination.hasNextPage) {
      return;
    }

    const nextPageRequest: SearchCabs = {
      ...currentCriteria,
      page: currentPagination.currentPage + 1,
    };

    this.loading.set(true);
    this.searchService
      .search(nextPageRequest)
      .pipe(
        catchError((error: ApiError) => {
          this.error.set(error.message);
          return of({ vehicles: [], meta: null });
        }),
        finalize(() => this.loading.set(false)),
      )
      .subscribe((response) => {
        this.vehicles.set([...this.vehicles(), ...response.vehicles]);
        this.pagination.set(response.meta);
      });
  }

  refresh(): void {
    const criteria = this.searchCriteria();
    if (criteria) {
      this.searchImmediate(criteria);
    }
  }

  selectLocation(location: CabLocation | null): void {
    this.selectedLocation.set(location);
  }

  reset(keepInitialData: boolean = true): void {
    this.vehicles.set([]);
    this.loading.set(false);
    this.error.set(null);
    this.pagination.set(null);
    this.searchCriteria.set(null);
    this.selectedLocation.set(null);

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

  private transformLocations(dtos: CabLocationDto[]): CabLocation[] {
    return dtos.map((dto) => ({
      id: dto.id,
      name: dto.name,
      city: dto.city,
      country: dto.country,
      code: dto.code,
      displayName: `${dto.city}, ${dto.country}`,
    }));
  }

  private transformTravelers(dtos: TravelerDto[]): Traveler[] {
    return dtos.map((dto) => ({
      id: dto.id,
      name: dto.name,
      email: dto.email,
      role: dto.role ?? dto.type ?? 'user',
      has_complete_profile: !!dto.has_complete_profile,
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
    this.immediateSearchSubscription?.unsubscribe();
  }
}
