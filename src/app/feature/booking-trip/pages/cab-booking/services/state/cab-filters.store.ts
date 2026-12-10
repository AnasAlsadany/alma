import { Injectable, inject, signal, computed } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { CabFiltersService } from '../api/cab-filters.service';
import {
  CabFiltersData,
  ActiveCabFilters,
  CabAccordionState,
} from '../models/cab-filters.models';
import { tap, catchError, of, finalize } from 'rxjs';

function normalizeActiveFiltersForCompare(f: ActiveCabFilters): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const key of Object.keys(f).sort() as (keyof ActiveCabFilters)[]) {
    const v = f[key];
    if (v === undefined) continue;
    if (Array.isArray(v)) out[String(key)] = [...v].map(String).sort();
    else out[String(key)] = v;
  }
  return out;
}

function activeFiltersSnapshotEqual(a: ActiveCabFilters, b: ActiveCabFilters): boolean {
  return (
    JSON.stringify(normalizeActiveFiltersForCompare(a)) ===
    JSON.stringify(normalizeActiveFiltersForCompare(b))
  );
}

@Injectable({
  providedIn: 'root',
})
export class CabFiltersStore {
  private readonly filtersService = inject(CabFiltersService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  private readonly _availableFilters = signal<CabFiltersData | null>(null);
  private readonly _activeFilters = signal<ActiveCabFilters>({});
  /** First cab-filters GET finished (success or error) — list search should wait for default sort merge. */
  private readonly _filtersMetaReady = signal(false);
  private readonly _loading = signal<boolean>(false);
  private readonly _error = signal<string | null>(null);

  private readonly _accordionState = signal<CabAccordionState>({
    providers: true,
    service_types: false,
    vehicle_types: true,
    fuel_types: false,
    transmissions: false,
    manufacturers: true,
    features: false,
    numeric_filters: false,
    boolean_filters: false,
  });

  readonly availableFilters = this._availableFilters.asReadonly();
  readonly activeFilters = this._activeFilters.asReadonly();
  readonly filtersMetaReady = this._filtersMetaReady.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly error = this._error.asReadonly();
  readonly accordionState = this._accordionState.asReadonly();

  readonly hasActiveFilters = computed(() => Object.keys(this._activeFilters()).length > 0);

  readonly activeFiltersCount = computed(() => {
    const f = this._activeFilters();
    let count = 0;
    if (f.provider_ids?.length) count++;
    if (f.service_type) count++;
    if (f.vehicle_type?.length) count++;
    if (f.fuel_type?.length) count++;
    if (f.transmission) count++;
    if (f.manufacturers?.length) count++;
    if (f.features?.length) count++;
    if (f.min_seats || f.max_seats) count++;
    if (f.min_luggage) count++;
    if (f.min_year || f.max_year) count++;
    if (f.min_rating) count++;
    if (f.is_featured) count++;
    return count;
  });

  loadFilters(forceRefresh: boolean = false): void {
    this._loading.set(true);
    this._error.set(null);

    this.filtersService
      .getFilters(forceRefresh)
      .pipe(
        tap((filters) => {
          if (!filters) return;
          this._availableFilters.set(filters);
          const defaultSort = filters.sort_options?.default;
          this._activeFilters.update((current) => {
            if (!defaultSort || current.sort_by) return current;
            return { ...current, sort_by: defaultSort };
          });
        }),
        catchError((error) => {
          this._error.set(error.message || 'Failed to load cab filters');
          return of(null);
        }),
        finalize(() => {
          this._loading.set(false);
          this._filtersMetaReady.set(true);
        }),
      )
      .subscribe();
  }

  updateFilter(filterType: keyof ActiveCabFilters, value: any): void {
    this._activeFilters.update((filters) => ({ ...filters, [filterType]: value }));
  }

  updateFilters(filters: Partial<ActiveCabFilters>): void {
    this._activeFilters.update((current) => {
      const next: ActiveCabFilters = { ...current };
      (Object.entries(filters) as [keyof ActiveCabFilters, unknown][]).forEach(([key, val]) => {
        if (val === undefined) return;
        (next as Record<string, unknown>)[key as string] = val as unknown;
      });
      if (activeFiltersSnapshotEqual(current, next)) return current;
      return next;
    });
  }

  resetFilters(): void {
    const defaultSort = this._availableFilters()?.sort_options?.default;
    this._activeFilters.set(defaultSort ? { sort_by: defaultSort } : {});
  }

  toggleAccordion(section: keyof CabAccordionState): void {
    this._accordionState.update((state) => ({ ...state, [section]: !state[section] }));
  }

  loadFiltersFromUrl(): void {
    const qp = this.route.snapshot.queryParams;
    const filters: ActiveCabFilters = {};

    if (qp['provider_id']) {
      filters.provider_ids = Array.isArray(qp['provider_id'])
        ? qp['provider_id'].map(Number)
        : [Number(qp['provider_id'])];
    }
    if (qp['service_type']) {
      filters.service_type = qp['service_type'];
    }
    if (qp['vehicle_type']) {
      filters.vehicle_type = Array.isArray(qp['vehicle_type'])
        ? qp['vehicle_type']
        : [qp['vehicle_type']];
    }
    if (qp['fuel_type']) {
      filters.fuel_type = Array.isArray(qp['fuel_type'])
        ? qp['fuel_type']
        : [qp['fuel_type']];
    }
    if (qp['transmission']) {
      filters.transmission = qp['transmission'];
    }
    if (qp['manufacturer']) {
      filters.manufacturers = Array.isArray(qp['manufacturer'])
        ? qp['manufacturer']
        : [qp['manufacturer']];
    }
    if (qp['features']) {
      filters.features = Array.isArray(qp['features']) ? qp['features'] : [qp['features']];
    }
    if (qp['min_seats']) filters.min_seats = Number(qp['min_seats']);
    if (qp['max_seats']) filters.max_seats = Number(qp['max_seats']);
    if (qp['min_luggage']) filters.min_luggage = Number(qp['min_luggage']);
    if (qp['min_year']) filters.min_year = Number(qp['min_year']);
    if (qp['max_year']) filters.max_year = Number(qp['max_year']);
    if (qp['min_rating']) filters.min_rating = Number(qp['min_rating']);
    if (qp['is_featured']) {
      filters.is_featured = qp['is_featured'] === 'true' || qp['is_featured'] === '1';
    }
    if (qp['sort_by']) filters.sort_by = qp['sort_by'];

    this._activeFilters.set(filters);
  }
}
