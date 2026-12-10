import { computed, inject, Injectable, signal } from '@angular/core';
import { catchError, finalize, of, switchMap, tap } from 'rxjs';

import type { SelectOption } from 'src/app/shared/components/inputs/select-input/select-input.component';
import type { TripCardModel } from 'src/app/shared/components/trips-card/trips-card.model';
import { MyTripsListService } from '../api/my-trips-list.service';
import { mapBookingToTripCard } from '../utils/mapper/list/my-trips-list.mapper';
import type {
  BookingsListResponse,
  BookingsPaginationState,
  FilterOptionDto,
} from '../model/my-trips-api.model';

export type MyTripsStatusTab = 'upcoming' | 'pending' | 'hold' | 'completed' | 'cancelled';

const DEFAULT_PER_PAGE = 15;
const DEFAULT_STATUS: MyTripsStatusTab = 'upcoming';
const DEFAULT_SERVICE = 'all';

const FALLBACK_SERVICE_FILTERS: FilterOptionDto[] = [
  { value: 'all', label: 'All' },
  { value: 'flight', label: 'Flight' },
  { value: 'train', label: 'Train' },
  { value: 'hotels', label: 'Hotels' },
  { value: 'cabs', label: 'Cabs' },
  { value: 'cruise', label: 'Cruise' },
  { value: 'holiday_packages', label: 'Holiday' },
];

@Injectable({
  providedIn: 'root',
})
export class MyTripsListStore {
  private readonly api = inject(MyTripsListService);

  private readonly _trips = signal<TripCardModel[]>([]);
  private readonly _loading = signal(false);
  private readonly _error = signal<string | null>(null);
  private readonly _selectedStatus = signal<MyTripsStatusTab>(DEFAULT_STATUS);
  private readonly _selectedService = signal<string>(DEFAULT_SERVICE);
  private readonly _searchQuery = signal('');
  private readonly _statusFilters = signal<FilterOptionDto[]>([]);
  private readonly _serviceFilters = signal<FilterOptionDto[]>([]);
  private readonly _pagination = signal<BookingsPaginationState>({
    page: 1,
    perPage: DEFAULT_PER_PAGE,
    total: 0,
    lastPage: 1,
  });

  readonly trips = this._trips.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly error = this._error.asReadonly();
  readonly selectedStatus = this._selectedStatus.asReadonly();
  readonly selectedService = this._selectedService.asReadonly();
  readonly searchQuery = this._searchQuery.asReadonly();
  readonly statusFilters = this._statusFilters.asReadonly();
  readonly pagination = this._pagination.asReadonly();

  readonly serviceOptions = computed<SelectOption[]>(() =>
    this._serviceFilters().map((option) => ({
      value: option.value,
      label: option.label,
    })),
  );

  readonly displayTrips = computed(() => {
    const query = this._searchQuery().toLowerCase().trim();
    const list = this._trips();

    if (!query) {
      return list;
    }

    return list.filter(
      (trip) =>
        trip.title.toLowerCase().includes(query) ||
        (trip.subtitle ?? '').toLowerCase().includes(query) ||
        trip.tripType.toLowerCase().includes(query) ||
        trip.id.toLowerCase().includes(query),
    );
  });

  init(): void {
    this.loadFiltersAndBookings();
  }

  setStatus(status: MyTripsStatusTab): void {
    if (this._selectedStatus() === status) {
      return;
    }

    this._selectedStatus.set(status);
    this._pagination.update((state) => ({ ...state, page: 1 }));
    this.loadBookings();
  }

  setServiceType(serviceType: string | number): void {
    const value = String(serviceType || DEFAULT_SERVICE);

    if (this._selectedService() === value) {
      return;
    }

    this._selectedService.set(value);
    this._pagination.update((state) => ({ ...state, page: 1 }));
    this.loadBookings();
  }

  setSearchQuery(query: string): void {
    this._searchQuery.set(query);
  }

  setPage(page: number): void {
    const { lastPage } = this._pagination();
    const nextPage = Math.min(Math.max(page, 1), lastPage || 1);

    if (nextPage === this._pagination().page) {
      return;
    }

    this._pagination.update((state) => ({ ...state, page: nextPage }));
    this.loadBookings();
  }

  reloadBookings(): void {
    this.loadBookings();
  }

  private loadFiltersAndBookings(): void {
    this._loading.set(true);
    this._error.set(null);

    this.api
      .getFilters()
      .pipe(
        tap((filters) => {
          this._statusFilters.set(filters.statuses);
          this._serviceFilters.set(
            filters.service_types.length
              ? filters.service_types
              : FALLBACK_SERVICE_FILTERS,
          );
        }),
        catchError(() => {
          this._statusFilters.set([]);
          this._serviceFilters.set(FALLBACK_SERVICE_FILTERS);
          return of(null);
        }),
        switchMap(() => this.fetchBookings$()),
        finalize(() => this._loading.set(false)),
      )
      .subscribe({
        next: (response) => {
          if (response) {
            this.applyBookingsResponse(response);
          }
        },
      });
  }

  private loadBookings(): void {
    this._loading.set(true);
    this._error.set(null);

    this.fetchBookings$()
      .pipe(finalize(() => this._loading.set(false)))
      .subscribe({
        next: (response) => {
          if (response) {
            this.applyBookingsResponse(response);
          }
        },
      });
  }

  private fetchBookings$() {
    const pagination = this._pagination();

    return this.api
      .getBookings({
        status: this._selectedStatus(),
        service_type: this._selectedService(),
        per_page: pagination.perPage,
        page: pagination.page,
      })
      .pipe(
        catchError((error: Error) => {
          this._error.set(error.message || 'Failed to load trips');
          this._trips.set([]);
          return of(null);
        }),
      );
  }

  private applyBookingsResponse(response: BookingsListResponse): void {
    this._trips.set(response.data.map((dto, index) => mapBookingToTripCard(dto, index)));
    this._pagination.set({
      page: response.current_page,
      perPage: response.per_page,
      total: response.total,
      lastPage: response.last_page,
    });
    this._error.set(null);
  }
}
