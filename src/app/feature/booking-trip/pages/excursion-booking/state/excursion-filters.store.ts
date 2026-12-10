import { Injectable, inject, signal } from '@angular/core';
import { catchError, finalize, of, tap } from 'rxjs';
import type { ApiExcursionType } from '../data-access/models/excursion-search.model';
import {
  ActiveExcursionFilters,
  ExcursionFiltersData,
} from '../data-access/models/excursion-filters.model';
import { ExcursionApiService } from '../data-access/api/excursion-api.service';

@Injectable({
  providedIn: 'root',
})
export class ExcursionFiltersStore {
  private readonly api = inject(ExcursionApiService);

  private readonly _availableFilters = signal<ExcursionFiltersData | null>(null);
  private readonly _activeFilters = signal<ActiveExcursionFilters>({});
  private readonly _filtersMetaReady = signal(false);
  private readonly _loading = signal(false);
  private readonly _error = signal<string | null>(null);
  private loadedType: ApiExcursionType | null = null;
  private seedCategoryId?: number;
  /** Latest type the UI asked for; stale responses for other types are ignored. */
  private latestRequestedType: ApiExcursionType | null = null;
  private filtersRequestGen = 0;

  readonly availableFilters = this._availableFilters.asReadonly();
  readonly activeFilters = this._activeFilters.asReadonly();
  readonly filtersMetaReady = this._filtersMetaReady.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly error = this._error.asReadonly();

  loadFilters(
    excursionType: ApiExcursionType,
    options?: { categoryId?: number },
  ): void {
    this.seedCategoryId = options?.categoryId;
    this.latestRequestedType = excursionType;

    if (this.loadedType === excursionType && this._availableFilters()) {
      this.hydrateActiveFilters();
      this._filtersMetaReady.set(true);
      return;
    }

    const gen = ++this.filtersRequestGen;
    const requestedType = excursionType;

    this._filtersMetaReady.set(false);
    this._loading.set(true);
    this._error.set(null);

    this.api
      .getSearchFilters(excursionType)
      .pipe(
        tap((filters) => {
          if (!this.isCurrentFiltersRequest(gen, requestedType)) {
            return;
          }
          this.loadedType = requestedType;
          this._availableFilters.set(filters);
          this.hydrateActiveFilters();
        }),
        catchError((error: { message?: string }) => {
          if (this.isCurrentFiltersRequest(gen, requestedType)) {
            this._error.set(error?.message || 'Failed to load excursion filters');
            this._availableFilters.set(null);
          }
          return of(null);
        }),
        finalize(() => {
          if (gen === this.filtersRequestGen) {
            this._loading.set(false);
            this._filtersMetaReady.set(true);
          }
        }),
      )
      .subscribe();
  }

  updateFilter<K extends keyof ActiveExcursionFilters>(
    key: K,
    value: ActiveExcursionFilters[K],
  ): void {
    this._activeFilters.update((current) => ({
      ...current,
      [key]: value,
    }));
  }

  updateFilters(filters: Partial<ActiveExcursionFilters>): void {
    this._activeFilters.update((current) => ({
      ...current,
      ...filters,
    }));
  }

  resetFilters(): void {
    this.hydrateActiveFilters();
  }

  private isCurrentFiltersRequest(
    gen: number,
    requestedType: ApiExcursionType,
  ): boolean {
    return (
      gen === this.filtersRequestGen &&
      this.latestRequestedType === requestedType
    );
  }

  private hydrateActiveFilters(): void {
    const filters = this._availableFilters();
    const defaultSort = filters?.sort_options[0]?.value;
    this._activeFilters.set({
      ...(defaultSort ? { sort: defaultSort } : {}),
      ...(this.seedCategoryId ? { category_ids: [this.seedCategoryId] } : {}),
    });
  }
}
