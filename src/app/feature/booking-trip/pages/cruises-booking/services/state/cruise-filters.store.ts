import { Injectable, inject, signal, computed } from '@angular/core';
import { catchError, finalize, of, tap } from 'rxjs';
import { CruiseFiltersService } from '../api/cruise-filters.service';
import {
  ActiveCruiseFilters,
  CruiseFiltersData,
  hasCruisePriceRange,
  hasValidCruisePriceFilter,
} from '../models/cruise-filters.models';
import { resolveCruiseTravelerId } from '../models/cruise-search.models';
import { CruiseSearchStore } from './cruise-search.store';

@Injectable({
  providedIn: 'root',
})
export class CruiseFiltersStore {
  private readonly filtersService = inject(CruiseFiltersService);
  private readonly searchStore = inject(CruiseSearchStore);

  private readonly _availableFilters = signal<CruiseFiltersData | null>(null);
  private readonly _activeFilters = signal<ActiveCruiseFilters>({});
  private readonly _filtersMetaReady = signal(false);
  private readonly _loading = signal(false);
  private readonly _error = signal<string | null>(null);

  readonly availableFilters = this._availableFilters.asReadonly();
  readonly activeFilters = this._activeFilters.asReadonly();
  readonly filtersMetaReady = this._filtersMetaReady.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly error = this._error.asReadonly();

  /** True when filter metadata is loaded and price bounds are ready for search. */
  readonly filtersSearchReady = computed(() => {
    if (!this._filtersMetaReady()) return false;
    const data = this._availableFilters();
    if (!data) return false;
    if (!hasCruisePriceRange(data.price_range)) return true;
    const active = this._activeFilters();
    return hasValidCruisePriceFilter(active.min_price, active.max_price);
  });

  readonly hasActiveFilters = computed(() => {
    const f = this._activeFilters();
    return Object.keys(f).some((key) => {
      const val = f[key as keyof ActiveCruiseFilters];
      if (val === undefined || val === null || val === '') return false;
      if (Array.isArray(val)) return val.length > 0;
      return true;
    });
  });

  loadFilters(forceRefresh: boolean = false): void {
    this._loading.set(true);
    this._error.set(null);

    const travelerId = resolveCruiseTravelerId(this.searchStore.searchCriteria());
    const queryParams = travelerId ? { traveler_id: travelerId } : undefined;

    this.filtersService
      .getFilters(forceRefresh, queryParams)
      .pipe(
        tap((filters) => {
          this._availableFilters.set(filters);
          const defaultSort = filters.sort_options[0]?.key;
          const { min, max } = filters.price_range;
          this._activeFilters.set({
            ...(defaultSort ? { sort_by: defaultSort } : {}),
            ...(hasCruisePriceRange(filters.price_range)
              ? { min_price: min, max_price: max }
              : {}),
          });
        }),
        catchError((error) => {
          this._error.set(error.message || 'Failed to load cruise filters');
          return of(null);
        }),
        finalize(() => {
          this._loading.set(false);
          this._filtersMetaReady.set(true);
        }),
      )
      .subscribe();
  }

  updateFilters(filters: Partial<ActiveCruiseFilters>): void {
    this._activeFilters.update((current) => {
      const next: ActiveCruiseFilters = { ...current };
      (Object.entries(filters) as [keyof ActiveCruiseFilters, unknown][]).forEach(
        ([key, val]) => {
          if (val === undefined) return;
          (next as Record<string, unknown>)[key as string] = val;
        },
      );
      return next;
    });
  }

  resetFilters(): void {
    const filters = this._availableFilters();
    const defaultSort = filters?.sort_options[0]?.key;
    const { min, max } = filters?.price_range ?? { min: 0, max: 0 };
    this._activeFilters.set({
      ...(defaultSort ? { sort_by: defaultSort } : {}),
      ...(hasCruisePriceRange(filters?.price_range)
        ? { min_price: min, max_price: max }
        : {}),
    });
  }
}
