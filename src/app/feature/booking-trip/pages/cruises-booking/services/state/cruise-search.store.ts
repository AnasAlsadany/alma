import {
  Injectable,
  signal,
  computed,
  effect,
  inject,
  PLATFORM_ID,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { SearchCruises } from '../models/cruise-search.models';

export interface CruiseSearchStoreState {
  fromLocationId: string | number | null;
  fromCity: string | null;
  fromCountry: string | null;
  toLocationId: string | number | null;
  toCity: string | null;
  toCountry: string | null;
  departureDate: string | null;
  returnDate: string | null;
  travelerIds: (string | number)[];
  page: number;
  perPage: number;
}

const INITIAL_STATE: CruiseSearchStoreState = {
  fromLocationId: null,
  fromCity: null,
  fromCountry: null,
  toLocationId: null,
  toCity: null,
  toCountry: null,
  departureDate: null,
  returnDate: null,
  travelerIds: [],
  page: 1,
  perPage: 10,
};

@Injectable({
  providedIn: 'root',
})
export class CruiseSearchStore {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly STORAGE_KEY = 'cruise_search_state';

  readonly state = signal<CruiseSearchStoreState>(INITIAL_STATE);

  readonly fromLocationId = computed(() => this.state().fromLocationId);
  readonly fromCity = computed(() => this.state().fromCity);
  readonly fromCountry = computed(() => this.state().fromCountry);
  readonly toLocationId = computed(() => this.state().toLocationId);
  readonly toCity = computed(() => this.state().toCity);
  readonly toCountry = computed(() => this.state().toCountry);
  readonly departureDate = computed(() => this.state().departureDate);
  readonly returnDate = computed(() => this.state().returnDate);
  readonly travelerIds = computed(() => this.state().travelerIds);
  readonly page = computed(() => this.state().page);
  readonly perPage = computed(() => this.state().perPage);

  /**
   * Reactive duration calculated from departure and return dates (in nights).
   * Returns null when either date is absent or the difference is non-positive.
   */
  readonly durationNights = computed<number | null>(() => {
    const dep = this.state().departureDate;
    const ret = this.state().returnDate;
    if (!dep || !ret) return null;
    const depDate = new Date(dep);
    const retDate = new Date(ret);
    if (isNaN(depDate.getTime()) || isNaN(retDate.getTime())) return null;
    const nights = Math.round(
      (retDate.getTime() - depDate.getTime()) / (1000 * 60 * 60 * 24),
    );
    return nights > 0 ? nights : null;
  });

  readonly travelerId = computed(() => {
    const ids = this.state().travelerIds;
    if (!ids?.length) return null;
    const num = Number(ids[0]);
    return Number.isFinite(num) && num > 0 ? num : null;
  });

  readonly searchCriteria = computed<SearchCruises>(() => {
    const s = this.state();
    const travelerId = this.travelerId();
    return {
      from_location_id: s.fromLocationId ?? undefined,
      to_location_id: s.toLocationId ?? undefined,
      departure_date: s.departureDate || undefined,
      return_date: s.returnDate || undefined,
      duration_nights: this.durationNights() ?? undefined,
      traveler_ids: s.travelerIds.length ? s.travelerIds : undefined,
      traveler_id: travelerId ?? undefined,
      page: s.page,
      per_page: s.perPage,
    };
  });

  readonly hasValidSearch = computed(() => {
    const s = this.state();
    return !!(s.departureDate && s.returnDate && s.fromLocationId && s.toLocationId);
  });

  constructor() {
    this.hydrateFromStorage();

    effect(() => {
      const state = this.state();
      if (isPlatformBrowser(this.platformId)) {
        try {
          sessionStorage.setItem(this.STORAGE_KEY, JSON.stringify(state));
        } catch {}
      }
    });
  }

  updateState(partialState: Partial<CruiseSearchStoreState>): void {
    this.state.update((current) => ({ ...current, ...partialState }));
  }

  setPage(page: number): void {
    this.updateState({ page });
  }

  reset(): void {
    this.state.set(INITIAL_STATE);
    if (isPlatformBrowser(this.platformId)) {
      sessionStorage.removeItem(this.STORAGE_KEY);
    }
  }

  private hydrateFromStorage(): void {
    if (isPlatformBrowser(this.platformId)) {
      try {
        const stored = sessionStorage.getItem(this.STORAGE_KEY);
        if (stored) {
          const parsed = JSON.parse(stored);
          this.state.set({ ...INITIAL_STATE, ...parsed });
        }
      } catch {}
    }
  }
}
