import { Injectable, signal, computed, effect, inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { SearchHotels } from '../models/hotel-search.models';
import { HotelDetailsRequestBody } from '../models/hotel-details.models';

export interface HotelSearchStoreState {
  checkInDate: string | null;
  checkOutDate: string | null;
  locationId: string | number | null;
  city: string | null;
  country: string | null;
  rooms: number;
  adults: number;
  children: number;
  infants: number;
  /** Selected traveler IDs - always stored as array (single = [id], multiple = [id1, id2, ...]) */
  travelerIds: (string | number)[];
  sortBy: string;
  page: number;
  perPage: number;
  addFlight: boolean;
  addCar: boolean;
}

const INITIAL_STATE: HotelSearchStoreState = {
  checkInDate: null,
  checkOutDate: null,
  locationId: null,
  city: null,
  country: null,
  rooms: 1,
  adults: 1,
  children: 0,
  infants: 0,
  travelerIds: [],
  // Leave empty until filters are loaded; backend will apply its default.
  sortBy: '',
  page: 1,
  perPage: 10,
  addFlight: false,
  addCar: false,
};

@Injectable({
  providedIn: 'root'
})
export class HotelSearchStore {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly STORAGE_KEY = 'hotel_search_state';

  readonly state = signal<HotelSearchStoreState>(INITIAL_STATE);

  readonly checkInDate = computed(() => this.state().checkInDate);
  readonly checkOutDate = computed(() => this.state().checkOutDate);
  readonly locationId = computed(() => this.state().locationId);
  readonly city = computed(() => this.state().city);
  readonly country = computed(() => this.state().country);
  readonly rooms = computed(() => this.state().rooms);
  readonly adults = computed(() => this.state().adults);
  readonly children = computed(() => this.state().children);
  readonly infants = computed(() => this.state().infants);
  /** @deprecated Use travelerIds for multi-select. Returns first ID for backward compat. */
  readonly travelerId = computed(() => {
    const ids = this.state().travelerIds;
    if (!ids?.length) return null;
    return ids[0];
  });
  readonly travelerIds = computed(() => this.state().travelerIds ?? []);
  readonly sortBy = computed(() => this.state().sortBy);
  readonly page = computed(() => this.state().page);
  readonly perPage = computed(() => this.state().perPage);
  readonly addFlight = computed(() => this.state().addFlight);
  readonly addCar = computed(() => this.state().addCar);

  readonly searchCriteria = computed<SearchHotels>(() => {
    const s = this.state();
    return {
      check_in_date: s.checkInDate || '',
      check_out_date: s.checkOutDate || '',
      location_id: s.locationId ? Number(s.locationId) : undefined,
      city: s.city || undefined,
      country: s.country || undefined,
      rooms: s.rooms,
      adults: s.adults,
      children: s.children,
      infants: s.infants,
      traveler_id: s.travelerIds?.length ? s.travelerIds[0] : undefined,
      sort_by: s.sortBy || undefined,
      page: s.page,
      per_page: s.perPage,
      add_flight: s.addFlight,
      add_car: s.addCar
    };
  });

  readonly hasValidSearch = computed(() => {
    const s = this.state();
    return !!(s.checkInDate && s.checkOutDate && (s.city || s.locationId));
  });

  constructor() {
    this.hydrateFromStorage();

    effect(() => {
      const state = this.state();
      if (isPlatformBrowser(this.platformId)) {
        try {
          sessionStorage.setItem(this.STORAGE_KEY, JSON.stringify(state));
        } catch (e) {
        }
      }
    });
  }

  updateState(partialState: Partial<HotelSearchStoreState>) {
    this.state.update(current => ({ ...current, ...partialState }));
  }

  /** Same JSON body as hotel search, for POST details endpoints. */
  buildDetailsRequestPayload(
    overrides: Partial<HotelDetailsRequestBody> = {},
  ): HotelDetailsRequestBody {
    const s = this.state();
    const travelers = overrides.travelers?.length
      ? overrides.travelers
      : (s.travelerIds ?? [])
          .map((id) => ({
            traveler_type: 'user',
            traveler_id: Number(id),
          }))
          .filter((traveler) => !Number.isNaN(traveler.traveler_id));

    const body: HotelDetailsRequestBody = {
      check_in_date: overrides.check_in_date ?? s.checkInDate ?? '',
      check_out_date: overrides.check_out_date ?? s.checkOutDate ?? '',
      adults: overrides.adults ?? s.adults,
      children: overrides.children ?? s.children,
      rooms: overrides.rooms ?? s.rooms,
      booking_for: overrides.booking_for ?? 'business',
      location_id:
        overrides.location_id ??
        (s.locationId != null ? Number(s.locationId) : undefined),
      traveler_id: overrides.traveler_id,
    };

    if (travelers.length) {
      return { ...body, travelers };
    }

    return body;
  }

  setPage(page: number) {
    this.updateState({ page });
  }

  setSortBy(sortBy: string) {
    this.updateState({ sortBy });
  }

  reset() {
    this.state.set(INITIAL_STATE);
    if (isPlatformBrowser(this.platformId)) {
      sessionStorage.removeItem(this.STORAGE_KEY);
    }
  }

  private hydrateFromStorage() {
    if (isPlatformBrowser(this.platformId)) {
      try {
        const stored = sessionStorage.getItem(this.STORAGE_KEY);
        if (stored) {
          const parsed = JSON.parse(stored);
          const migrated = this.migrateStoredState(parsed);
          this.state.set({ ...INITIAL_STATE, ...migrated });
        }
      } catch (e) {
      }
    }
  }

  private migrateStoredState(parsed: Record<string, unknown>): Record<string, unknown> {
    const result = { ...parsed };
    if (result['travelerId'] != null && result['travelerIds'] == null) {
      result['travelerIds'] = [result['travelerId']];
      delete result['travelerId'];
    }
    if (result['travelerIds'] != null && !Array.isArray(result['travelerIds'])) {
      result['travelerIds'] = [];
    }
    return result;
  }
}
