import { Injectable, PLATFORM_ID, effect, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { catchError, finalize, forkJoin, map, of } from 'rxjs';
import type { Excursion } from '../data-access/models/excursion-search-card.model';
import {
  ExcursionSearchRequest,
  ExcursionMapPin,
  ExcursionActivityMap,
} from '../data-access/models/excursion-search.model';
import { ExcursionApiService } from '../data-access/api/excursion-api.service';
import { mapSearchCard } from '../utils/excursion-search-card.mapper';

@Injectable({
  providedIn: 'root',
})
export class ExcursionSearchFacade {
  private readonly api = inject(ExcursionApiService);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly storageKey = 'excursion_search_state';

  readonly criteria = signal<ExcursionSearchRequest | null>(null);
  readonly results = signal<Excursion[]>([]);
  readonly mapPins = signal<ExcursionMapPin[]>([]);
  readonly activityMaps = signal<Record<number, ExcursionActivityMap>>({});
  readonly loading = signal(false);
  private mapsRequestKey = '';
  /** Only the latest search generation may mutate results / pins / loading. */
  private searchRequestGen = 0;

  constructor() {
    this.hydrateFromStorage();
    effect(() => {
      const criteria = this.criteria();
      if (!isPlatformBrowser(this.platformId)) {
        return;
      }
      try {
        if (criteria) {
          sessionStorage.setItem(this.storageKey, JSON.stringify(criteria));
        } else {
          sessionStorage.removeItem(this.storageKey);
        }
      } catch {
        // Ignore storage failures (private mode, quota, etc.)
      }
    });
  }

  setCriteria(request: ExcursionSearchRequest | null): void {
    this.criteria.set(request);
  }

  search(request: ExcursionSearchRequest): void {
    const gen = ++this.searchRequestGen;
    this.loading.set(true);
    this.api
      .search(request)
      .pipe(
        finalize(() => {
          if (gen === this.searchRequestGen) {
            this.loading.set(false);
          }
        }),
      )
      .subscribe({
        next: ({ items, map_pins }) => {
          if (gen !== this.searchRequestGen) {
            return;
          }
          this.results.set(items.map((item) => mapSearchCard(item)));
          this.mapPins.set(map_pins ?? []);
        },
        error: () => {
          if (gen !== this.searchRequestGen) {
            return;
          }
          this.results.set([]);
          this.mapPins.set([]);
        },
      });
  }

  activityIds(): number[] {
    return [
      ...new Set([
        ...this.results().map((item) => item.id),
        ...this.mapPins().map((pin) => pin.activity_id),
      ]),
    ].filter((id) => Number.isFinite(id) && id > 0);
  }

  prefetchActivityMaps(activityIds?: number[]): void {
    const ids = [...new Set(activityIds?.length ? activityIds : this.activityIds())]
      .filter((id) => Number.isFinite(id) && id > 0)
      .sort((a, b) => a - b);
    if (!ids.length) {
      return;
    }
    const key = ids.join(',');
    if (key === this.mapsRequestKey) {
      return;
    }
    this.mapsRequestKey = key;
    forkJoin(
      ids.map((id) =>
        this.api.getActivityMap(id).pipe(
          map((data) => ({ id, data })),
          catchError(() => of({ id, data: null })),
        ),
      ),
    ).subscribe((entries) => {
      // R6: merge-by-id cache only; stale batches add/update entries without
      // replacing current search results or pins. Left unchanged intentionally.
      const next: Record<number, ExcursionActivityMap> = { ...this.activityMaps() };
      for (const { id, data } of entries) {
        if (data) {
          next[data.activity_id || id] = data;
        }
      }
      this.activityMaps.set(next);
    });
  }

  private hydrateFromStorage(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }
    try {
      const stored = sessionStorage.getItem(this.storageKey);
      if (!stored) {
        return;
      }
      const parsed = JSON.parse(stored) as ExcursionSearchRequest;
      if (parsed?.location_id && parsed?.activity_date && parsed?.excursion_type) {
        this.criteria.set(parsed);
      }
    } catch {
      sessionStorage.removeItem(this.storageKey);
    }
  }
}
