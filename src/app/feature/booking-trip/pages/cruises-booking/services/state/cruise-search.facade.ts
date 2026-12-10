import { Injectable, inject, signal, computed, OnDestroy } from '@angular/core';
import { Subject, Subscription, forkJoin, of } from 'rxjs';
import {
  debounceTime,
  distinctUntilChanged,
  switchMap,
  catchError,
  tap,
  finalize,
} from 'rxjs/operators';
import { cruiseSearchParamsKey } from '../models/cruise-search.models';
import { CruiseSearchService } from '../api/cruise-search.service';
import { BookingStateService } from '../../../flight-bookings/services/state/booking.state';
import { mapTripBookingTypeToServiceBookingFor } from '../../../../shared/utils/trip-booking-type.util';
import { TripBookingType } from '../../../../shared/models/trip-booking-type.model';
import {
  CruiseLocation,
  CruiseTraveler,
  CruiseTravelerFormItem,
  CruiseTravelerIdItem,
  CruiseApiError,
  SearchCruisesParams,
  CruiseSearchStatus,
  PaginationMeta,
  mapCruiseTravelerToFormItem,
} from '../models/cruise-search.models';
import { Cruise } from '../../shared/models/cruise.model';

@Injectable({
  providedIn: 'root',
})
export class CruiseSearchFacade implements OnDestroy {
  private readonly searchService = inject(CruiseSearchService);
  private readonly bookingState = inject(BookingStateService);
  private readonly searchSubject$ = new Subject<SearchCruisesParams>();
  private readonly immediateSearch$ = new Subject<SearchCruisesParams>();
  private searchSubscription?: Subscription;
  private immediateSearchSubscription?: Subscription;

  readonly cruises = signal<Cruise[]>([]);
  readonly locations = signal<CruiseLocation[]>([]);
  readonly travelers = signal<CruiseTraveler[]>([]);
  readonly travelerFormItems = signal<CruiseTravelerFormItem[]>([]);
  readonly selectedTraveler = signal<CruiseTraveler | null>(null);

  readonly loading = signal(false);
  readonly locationsLoading = signal(false);
  readonly travelersLoading = signal(false);
  readonly travelerDetailsLoading = signal(false);

  readonly error = signal<string | null>(null);
  readonly locationsError = signal<string | null>(null);
  readonly travelersError = signal<string | null>(null);
  readonly travelerDetailsError = signal<string | null>(null);

  readonly pagination = signal<PaginationMeta | null>(null);
  readonly searchCriteria = signal<SearchCruisesParams | null>(null);

  readonly searchStatus = computed<CruiseSearchStatus>(() => {
    if (this.loading()) return 'loading';
    if (this.error()) return 'error';
    if (this.cruises().length === 0 && this.searchCriteria()) return 'empty';
    if (this.cruises().length > 0) return 'success';
    return 'idle';
  });

  readonly hasResults = computed(() => this.cruises().length > 0);

  readonly hasMore = computed(() => {
    const pag = this.pagination();
    return pag ? pag.hasNextPage : false;
  });

  readonly currentPage = computed(
    () => this.pagination()?.currentPage ?? 1,
  );

  readonly totalPages = computed(
    () => this.pagination()?.totalPages ?? 1,
  );

  readonly itemsPerPage = computed(
    () => this.pagination()?.itemsPerPage ?? 10,
  );

  /** Page buttons with -1 = ellipsis (server pagination, many pages). */
  readonly pageNumbers = computed(() => {
    const total = this.totalPages();
    const current = this.currentPage();
    const maxVisible = 5;

    if (total <= maxVisible + 2) {
      return Array.from({ length: total }, (_, i) => i + 1);
    }

    const pages: number[] = [1];
    let start = Math.max(2, current - 1);
    let end = Math.min(total - 1, current + 1);

    if (current <= 3) {
      start = 2;
      end = maxVisible;
    }
    if (current >= total - 2) {
      start = total - maxVisible + 1;
      end = total - 1;
    }

    if (start > 2) pages.push(-1);
    for (let i = start; i <= end; i++) pages.push(i);
    if (end < total - 1) pages.push(-1);
    pages.push(total);

    return pages;
  });

  readonly showingText = computed(() => {
    const pag = this.pagination();
    if (!pag || pag.totalItems <= 0) return '';
    const start = (pag.currentPage - 1) * pag.itemsPerPage + 1;
    const end = Math.min(pag.currentPage * pag.itemsPerPage, pag.totalItems);
    return `${start}-${end} of ${pag.totalItems}`;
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

  constructor() {
    this.initializeSearchStream();
    this.initializeImmediateSearchStream();
  }

  private initializeImmediateSearchStream(): void {
    this.immediateSearchSubscription = this.immediateSearch$
      .pipe(
        debounceTime(0),
        distinctUntilChanged(
          (prev, curr) => cruiseSearchParamsKey(prev) === cruiseSearchParamsKey(curr),
        ),
        tap(() => {
          this.loading.set(true);
          this.error.set(null);
        }),
        switchMap((request) =>
          this.searchService.search(request).pipe(
            catchError((err: CruiseApiError) => {
              this.error.set(err.message);
              return of({ cruises: [], meta: null });
            }),
          ),
        ),
        finalize(() => this.loading.set(false)),
      )
      .subscribe((response) => {
        this.cruises.set(response.cruises);
        this.pagination.set(response.meta);
      });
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
            catchError((err: CruiseApiError) => {
              this.error.set(err.message);
              return of({ cruises: [], meta: null });
            }),
          ),
        ),
        finalize(() => this.loading.set(false)),
      )
      .subscribe((response) => {
        this.cruises.set(response.cruises);
        this.pagination.set(response.meta);
        this.loading.set(false);
      });
  }

  search(request: SearchCruisesParams): void {
    this.searchCriteria.set(request);
    this.searchSubject$.next(request);
  }

  searchImmediate(request: SearchCruisesParams): void {
    this.searchCriteria.set(request);
    this.immediateSearch$.next(request);
  }

  loadMore(): void {
    const criteria = this.searchCriteria();
    const pag = this.pagination();
    if (!criteria || !pag?.hasNextPage) return;

    const nextRequest: SearchCruisesParams = {
      ...criteria,
      page: pag.currentPage + 1,
    };

    this.loading.set(true);
    this.searchService
      .search(nextRequest)
      .pipe(
        catchError((err: CruiseApiError) => {
          this.error.set(err.message);
          return of({ cruises: [], meta: null });
        }),
        finalize(() => this.loading.set(false)),
      )
      .subscribe((response) => {
        this.cruises.set([...this.cruises(), ...response.cruises]);
        this.pagination.set(response.meta);
        this.searchCriteria.set(nextRequest);
      });
  }

  loadInitialData(): void {
    this.locationsLoading.set(true);
    this.travelersLoading.set(true);
    this.locationsError.set(null);
    this.travelersError.set(null);

    forkJoin({
      locations: this.searchService.getLocations({ limit: 100 }),
      travelers: this.searchService.getTravelers(
        this.bookingState.corporateId(),
        this.resolveBookingFor(),
      ),
    })
      .pipe(
        catchError(() =>
          of({ locations: { data: [], total: 0 }, travelers: { data: [], total: 0 } }),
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

  loadLocations(limit: number = 100): void {
    this.locationsLoading.set(true);
    this.locationsError.set(null);

    this.searchService
      .getLocations({ limit })
      .pipe(
        catchError((error: CruiseApiError) => {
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
        catchError((error: CruiseApiError) => {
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

  loadTravelerDetails(travelerIds: CruiseTravelerIdItem[]): void {
    if (!travelerIds.length) return;
    this.travelerDetailsLoading.set(true);
    this.travelerDetailsError.set(null);

    this.searchService
      .getTravelerDetails({ traveler_ids: travelerIds })
      .pipe(
        catchError((error: CruiseApiError) => {
          this.travelerDetailsError.set(error.message);
          return of({ success: false, data: { travelers: [] } });
        }),
        finalize(() => this.travelerDetailsLoading.set(false)),
      )
      .subscribe((response) => {
        if (response.success && Array.isArray(response.data?.travelers)) {
          this.travelerFormItems.set(
            response.data.travelers.map(mapCruiseTravelerToFormItem),
          );
        }
      });
  }

  selectTraveler(traveler: CruiseTraveler | null): boolean {
    if (!traveler) {
      this.selectedTraveler.set(null);
      return true;
    }
    if (!traveler.canBook) {
      return false;
    }
    this.selectedTraveler.set(traveler);
    return true;
  }

  reset(keepInitialData: boolean = true): void {
    this.cruises.set([]);
    this.loading.set(false);
    this.error.set(null);
    this.pagination.set(null);
    this.searchCriteria.set(null);
    this.selectedTraveler.set(null);
    this.travelerFormItems.set([]);
    this.locationsError.set(null);
    this.travelersError.set(null);
    this.travelerDetailsError.set(null);

    if (!keepInitialData) {
      this.locations.set([]);
      this.travelers.set([]);
      this.locationsLoading.set(false);
      this.travelersLoading.set(false);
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

  ngOnDestroy(): void {
    this.searchSubscription?.unsubscribe();
    this.immediateSearchSubscription?.unsubscribe();
  }

  private transformLocations(dtos: CruiseLocation[]): CruiseLocation[] {
    return dtos.map((dto) => ({
      ...dto,
      displayName:
        dto.displayName ??
        (dto.city ? `${dto.city}, ${dto.country}` : dto.name),
    }));
  }

  private transformTravelers(dtos: any[]): CruiseTraveler[] {
    return dtos.map((dto) => ({
      id: dto.id,
      name: dto.name ?? '',
      email: dto.email ?? '',
      phone: dto.phone,
      type: dto.type ?? dto.role ?? 'user',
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
}
