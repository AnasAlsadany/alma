import { Injectable, OnDestroy, computed, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { Subscription, catchError, finalize, forkJoin, of } from 'rxjs';
import { InsurancePlansService } from '../api/insurance-plans.service';
import { HotelSearchService } from '../../../hotel-booking/services/api/hotel-search.service';
import { BookingStateService } from '../../../flight-bookings/services/state/booking.state';
import { mapTripBookingTypeToServiceBookingFor } from '../../../../shared/utils/trip-booking-type.util';
import { TripBookingType } from '../../../../shared/models/trip-booking-type.model';
import type { Traveler } from '../../../hotel-booking/services/models/hotel-search.models';
import {
  InsuranceDestination,
  InsuranceFilterOption,
  InsurancePagination,
  InsuranceSearchStatus,
  SearchInsurancePlans,
  InsuranceSearchFiltersData,
} from '../models/insurance-search.models';
import { InsurancePlanListItem } from '../models/insurance-plan.models';
import { mapPlanCardToListItem } from '../../utils/insurance-search.utils';
import { InsuranceSearchStore } from './insurance-search.store';

const FALLBACK_SORT = 'price_asc';

@Injectable({
  providedIn: 'root',
})
export class InsuranceSearchFacade implements OnDestroy {
  private readonly plansService = inject(InsurancePlansService);
  private readonly hotelSearchService = inject(HotelSearchService);
  private readonly bookingState = inject(BookingStateService);
  private readonly searchStore = inject(InsuranceSearchStore);

  private httpSubscription?: Subscription;

  readonly plans = signal<InsurancePlanListItem[]>([]);
  readonly destinations = signal<InsuranceDestination[]>([]);
  readonly travelers = signal<Traveler[]>([]);
  readonly filters = signal<InsuranceSearchFiltersData | null>(null);
  /** True after filters request settles — list waits on this to avoid invalid-sort double search. */
  readonly filtersReady = signal(false);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly pagination = signal<InsurancePagination | null>(null);
  readonly searchCriteria = signal<SearchInsurancePlans | null>(null);

  readonly searchStatus = computed<InsuranceSearchStatus>(() => {
    if (this.loading()) return 'loading';
    if (this.error()) return 'error';
    if (this.plans().length === 0 && this.searchCriteria()) return 'empty';
    if (this.plans().length > 0) return 'success';
    return 'idle';
  });

  readonly bookableTravelers = computed(() =>
    this.travelers().filter((traveler) => traveler.canBook),
  );

  loadInitialData(): void {
    forkJoin({
      meta: this.plansService.getMeta(),
      travelers: this.hotelSearchService.getTravelers(
        this.bookingState.corporateId(),
        this.resolveBookingFor(),
      ),
    })
      .pipe(
        catchError(() =>
          of({
            meta: { locations: [] as InsuranceDestination[] },
            travelers: { data: [] as Traveler[], total: 0 },
          }),
        ),
      )
      .subscribe(({ meta, travelers }) => {
        this.destinations.set(meta.locations ?? []);
        this.travelers.set(this.transformTravelers(travelers.data ?? []));
      });
  }

  loadTravelers(): void {
    this.hotelSearchService
      .getTravelers(this.bookingState.corporateId(), this.resolveBookingFor())
      .pipe(
        catchError(() => of({ data: [] as Traveler[], total: 0 })),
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

  loadFilters(destinationId?: number | null): void {
    this.filtersReady.set(false);
    this.plansService
      .getSearchFilters(destinationId ? { destination_id: destinationId } : undefined)
      .pipe(
        catchError(() => of(null)),
        finalize(() => this.filtersReady.set(true)),
      )
      .subscribe((filters) => {
        this.filters.set(filters);
        this.syncSortWithFilters(filters);
      });
  }

  /** Call when entering the list so a stale ready flag cannot trigger an early search. */
  invalidateFiltersReady(): void {
    this.filtersReady.set(false);
  }

  searchImmediate(request: SearchInsurancePlans): void {
    this.httpSubscription?.unsubscribe();
    this.executeSearch(request);
  }

  ngOnDestroy(): void {
    this.httpSubscription?.unsubscribe();
  }

  private syncSortWithFilters(filters: InsuranceSearchFiltersData | null): void {
    const options = this.extractSortOptions(filters);
    const current = this.searchStore.sort();
    const isValid =
      !!current && options.some((value) => String(value) === String(current));
    if (isValid) return;

    const apiDefault = this.extractDefaultSort(filters);
    const next =
      (apiDefault && options.includes(apiDefault) ? apiDefault : null) ||
      options[0] ||
      FALLBACK_SORT;
    this.searchStore.setSort(next);
  }

  private extractSortOptions(filters: InsuranceSearchFiltersData | null): string[] {
    const raw = filters?.sort_options as
      | InsuranceFilterOption[]
      | { default?: string; options?: InsuranceFilterOption[] }
      | null
      | undefined;

    const apiOptions = Array.isArray(raw)
      ? raw
      : Array.isArray(raw?.options)
        ? raw.options
        : [];

    if (apiOptions.length) {
      return apiOptions
        .map((option) => String(option.value ?? option.code ?? option.id ?? ''))
        .filter(Boolean);
    }

    return [FALLBACK_SORT, 'price_desc'];
  }

  private extractDefaultSort(filters: InsuranceSearchFiltersData | null): string {
    const raw = filters?.sort_options as
      | { default?: string }
      | InsuranceFilterOption[]
      | null
      | undefined;
    if (raw && !Array.isArray(raw) && raw.default) {
      return String(raw.default);
    }
    return '';
  }

  private transformTravelers(dtos: Traveler[]): Traveler[] {
    return dtos.map((dto) => ({
      ...dto,
      type: dto.type === 'family_member' ? 'family_member' : 'user',
      has_complete_profile: !!dto.has_complete_profile,
      canBook: !!dto.has_complete_profile,
      requiresProfileCompletion: !dto.has_complete_profile,
      displayName: dto.displayName || `${dto.name} (${dto.email})`,
      profileCompletionUrl: dto.has_complete_profile ? undefined : '/profile/complete',
    }));
  }

  private executeSearch(request: SearchInsurancePlans): void {
    this.loading.set(true);
    this.error.set(null);
    this.searchCriteria.set(request);

    this.httpSubscription = this.plansService
      .search(request)
      .pipe(
        catchError((error: unknown) => {
          // Unsubscribed/cancelled request — do not surface as validation failure.
          if (
            error instanceof HttpErrorResponse &&
            (error.status === 0 || error.statusText === 'Unknown Error')
          ) {
            return of(null);
          }
          const message =
            (error as { message?: string })?.message ||
            'Failed to search insurance plans';
          this.error.set(message);
          this.plans.set([]);
          this.pagination.set(null);
          return of(null);
        }),
        finalize(() => this.loading.set(false)),
      )
      .subscribe((data) => {
        if (!data) return;
        this.plans.set((data.plans ?? []).map(mapPlanCardToListItem));
        this.pagination.set(data.pagination ?? null);
      });
  }
}
