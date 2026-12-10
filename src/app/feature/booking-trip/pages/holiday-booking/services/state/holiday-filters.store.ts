import { Injectable, computed, inject, signal } from '@angular/core';
import { catchError, of, tap } from 'rxjs';
import { HolidayPackagesService } from '../api/holiday-packages.service';
import {
  DEFAULT_HOLIDAY_BUDGET,
  HolidayAccordionState,
  HolidayActiveFilters,
  HolidayMetaData,
} from '../models/holiday-filters.models';

@Injectable({
  providedIn: 'root',
})
export class HolidayFiltersStore {
  private readonly packagesService = inject(HolidayPackagesService);

  private readonly _availableFilters = signal<HolidayMetaData | null>(null);
  private readonly _activeFilters = signal<HolidayActiveFilters>({});
  private readonly _loading = signal(false);
  private readonly _error = signal<string | null>(null);
  private readonly _accordionState = signal<HolidayAccordionState>({
    packageCategory: true,
    daysDuration: true,
    budgetPerPerson: true,
    source: true,
    hotelRating: true,
    themes: true,
    policy: false,
  });

  readonly availableFilters = this._availableFilters.asReadonly();
  readonly activeFilters = this._activeFilters.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly error = this._error.asReadonly();
  readonly accordionState = this._accordionState.asReadonly();

  readonly hasActiveFilters = computed(() => {
    const filters = this._activeFilters();
    return !!(
      filters.package_categories?.length ||
      filters.duration_ranges?.length ||
      filters.source_slugs?.length ||
      filters.hotel_categories?.length ||
      filters.themes?.length ||
      filters.policy ||
      filters.budget_min != null ||
      filters.budget_max != null ||
      filters.sort
    );
  });

  loadFilters(): void {
    this._loading.set(true);
    this._error.set(null);

    this.packagesService
      .getMeta()
      .pipe(
        tap((meta) => {
          this._availableFilters.set(meta);
          const defaultSort = meta.sort_options?.[0]?.value;
          if (defaultSort && !this._activeFilters().sort) {
            this._activeFilters.update((current) => ({ ...current, sort: defaultSort }));
          }
          this._loading.set(false);
        }),
        catchError((error) => {
          this._loading.set(false);
          this._error.set(error?.message || 'Failed to load holiday filters');
          return of(null);
        }),
      )
      .subscribe();
  }

  updateFilter<K extends keyof HolidayActiveFilters>(
    filterType: K,
    value: HolidayActiveFilters[K],
  ): void {
    this._activeFilters.update((filters) => ({
      ...filters,
      [filterType]: value,
    }));
  }

  updateFilters(filters: Partial<HolidayActiveFilters>): void {
    this._activeFilters.update((current) => ({ ...current, ...filters }));
  }

  resetFilters(): void {
    const defaultSort = this._availableFilters()?.sort_options?.[0]?.value;
    this._activeFilters.set(defaultSort ? { sort: defaultSort } : {});
  }

  toggleAccordion(section: keyof HolidayAccordionState): void {
    this._accordionState.update((state) => ({
      ...state,
      [section]: !state[section],
    }));
  }

  budgetBounds(): { min: number; max: number } {
    return {
      min: DEFAULT_HOLIDAY_BUDGET.min,
      max: DEFAULT_HOLIDAY_BUDGET.max,
    };
  }
}
