import { Injectable, signal, computed, effect, inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { CabDetailsRequestBody, SearchCabs } from '../models/cab-search.models';
import { CabsType } from '../shared/cabs-type.enum';
import { toISODateString } from '../../utils/cab-search.utils';

export interface CabDriverDetails {
  firstName: string;
  middleName: string;
  lastName: string;
  workEmail: string;
  mobileNumber: string;
  licenseIssuedBy: string;
  title: string;
}

export interface CabSearchStoreState {
  pickupLocationId: string | number | null;
  pickupCity: string | null;
  pickupCountry: string | null;
  dropoffLocationId: string | number | null;
  dropoffCity: string | null;
  pickupDate: string | null;
  returnDate: string | null;
  pickupTime: string | null;
  dropoffTime: string | null;
  adults: number;
  children: number;
  serviceType: string;
  travelerIds: (string | number)[];
  sortBy: string;
  page: number;
  perPage: number;
  /** The selected vehicle id — set when entering the details page. */
  vehicleId: number | null;
  /** Driver details collected on the cab-details-booking page. */
  driverDetails: CabDriverDetails | null;
}

const INITIAL_STATE: CabSearchStoreState = {
  pickupLocationId: null,
  pickupCity: null,
  pickupCountry: null,
  dropoffLocationId: null,
  dropoffCity: null,
  pickupDate: null,
  returnDate: null,
  pickupTime: null,
  dropoffTime: null,
  adults: 1,
  children: 0,
  serviceType: CabsType.Rental,
  travelerIds: [],
  sortBy: 'price_asc',
  page: 1,
  perPage: 15,
  vehicleId: null,
  driverDetails: null,
};

@Injectable({
  providedIn: 'root',
})
export class CabSearchStore {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly STORAGE_KEY = 'cab_search_state';

  readonly state = signal<CabSearchStoreState>(INITIAL_STATE);

  readonly pickupLocationId = computed(() => this.state().pickupLocationId);
  readonly pickupCity = computed(() => this.state().pickupCity);
  readonly pickupCountry = computed(() => this.state().pickupCountry);
  readonly dropoffLocationId = computed(() => this.state().dropoffLocationId);
  readonly dropoffCity = computed(() => this.state().dropoffCity);
  readonly pickupDate = computed(() => this.state().pickupDate);
  readonly returnDate = computed(() => this.state().returnDate);
  readonly pickupTime = computed(() => this.state().pickupTime);
  readonly dropoffTime = computed(() => this.state().dropoffTime);
  readonly adults = computed(() => this.state().adults);
  readonly children = computed(() => this.state().children);
  readonly serviceType = computed(() => this.state().serviceType);
  readonly travelerIds = computed(() => this.state().travelerIds ?? []);
  readonly travelerId = computed(() => {
    const ids = this.state().travelerIds;
    if (!ids?.length) return null;
    return ids[0];
  });
  readonly sortBy = computed(() => this.state().sortBy);
  readonly page = computed(() => this.state().page);
  readonly perPage = computed(() => this.state().perPage);
  readonly vehicleId = computed(() => this.state().vehicleId);
  readonly driverDetails = computed(() => this.state().driverDetails);

  readonly searchCriteria = computed<SearchCabs>(() => {
    const s = this.state();
    const pickupDate = s.pickupDate ? toISODateString(s.pickupDate) : '';
    const dropoffDate = s.returnDate ? toISODateString(s.returnDate) : '';
    const adults =
      s.adults > 0
        ? s.adults
        : Math.max(1, s.travelerIds?.length || 1);
    return {
      pickup_location_id: s.pickupLocationId ? Number(s.pickupLocationId) : undefined,
      dropoff_location_id: s.dropoffLocationId ? Number(s.dropoffLocationId) : undefined,
      pickup_date: pickupDate || undefined,
      pickup_time: s.pickupTime || undefined,
      dropoff_date: dropoffDate || undefined,
      dropoff_time: s.dropoffTime || undefined,
      adults,
      children: s.children ?? 0,
      service_type: s.serviceType || undefined,
      traveler_id: s.travelerIds?.length ? s.travelerIds[0] : undefined,
      sort_by: s.sortBy,
      page: s.page,
      per_page: s.perPage,
    };
  });

  readonly hasValidSearch = computed(() => true);

  /** Same JSON body as cab search, for POST vehicle details endpoints. */
  buildDetailsRequestPayload(
    overrides: Partial<CabDetailsRequestBody> = {},
  ): CabDetailsRequestBody | null {
    const s = this.state();
    const criteria = this.searchCriteria();

    const pickupLocationId =
      overrides.pickup_location_id ??
      (s.pickupLocationId != null ? Number(s.pickupLocationId) : undefined);
    const dropoffLocationId =
      overrides.dropoff_location_id ??
      (s.dropoffLocationId != null ? Number(s.dropoffLocationId) : undefined);
    const pickupDate = overrides.pickup_date ?? criteria.pickup_date;
    const pickupTime = overrides.pickup_time ?? criteria.pickup_time;

    if (
      pickupLocationId == null ||
      Number.isNaN(pickupLocationId) ||
      dropoffLocationId == null ||
      Number.isNaN(dropoffLocationId) ||
      !pickupDate ||
      !pickupTime
    ) {
      return null;
    }

    const body: CabDetailsRequestBody = {
      pickup_location_id: pickupLocationId,
      dropoff_location_id: dropoffLocationId,
      pickup_date: pickupDate,
      pickup_time: pickupTime,
      booking_for: overrides.booking_for ?? 'business',
    };

    const dropoffDate = overrides.dropoff_date ?? criteria.dropoff_date;
    const dropoffTime = overrides.dropoff_time ?? criteria.dropoff_time;
    const travelerId =
      overrides.traveler_id ??
      (s.travelerIds?.length ? Number(s.travelerIds[0]) : undefined);

    const result: CabDetailsRequestBody = {
      ...body,
      ...(dropoffDate ? { dropoff_date: dropoffDate } : {}),
      ...(dropoffTime ? { dropoff_time: dropoffTime } : {}),
      ...(travelerId != null && !Number.isNaN(travelerId)
        ? { traveler_id: travelerId }
        : {}),
      ...(overrides.corporate_id != null ? { corporate_id: overrides.corporate_id } : {}),
    };

    return result;
  }

  constructor() {
    this.hydrateFromStorage();

    effect(() => {
      const state = this.state();
      if (isPlatformBrowser(this.platformId)) {
        try {
          sessionStorage.setItem(this.STORAGE_KEY, JSON.stringify(state));
        } catch (e) {}
      }
    });
  }

  updateState(partialState: Partial<CabSearchStoreState>): void {
    this.state.update((current) => ({ ...current, ...partialState }));
  }

  setDriverDetails(details: CabDriverDetails): void {
    this.updateState({ driverDetails: details });
  }

  setPage(page: number): void {
    this.updateState({ page });
  }

  setSortBy(sortBy: string): void {
    this.updateState({ sortBy });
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
          const migrated = this.migrateStoredState(parsed);
          this.state.set({ ...INITIAL_STATE, ...migrated });
        }
      } catch (e) {}
    }
  }

  private migrateStoredState(parsed: Record<string, unknown>): Record<string, unknown> {
    const result = { ...parsed };
    if (result['travelerIds'] != null && !Array.isArray(result['travelerIds'])) {
      result['travelerIds'] = [];
    }
    if (result['vehicleId'] === undefined) {
      result['vehicleId'] = null;
    }
    if (result['sortBy'] === 'price_low') {
      result['sortBy'] = 'price_asc';
    }
    if (result['sortBy'] === 'price_high') {
      result['sortBy'] = 'price_desc';
    }
    if (result['dropoffTime'] === undefined) {
      result['dropoffTime'] = null;
    }
    if (result['adults'] === undefined) {
      result['adults'] = 1;
    }
    if (result['children'] === undefined) {
      result['children'] = 0;
    }
    if (result['driverDetails'] === undefined) {
      result['driverDetails'] = null;
    }
    return result;
  }
}
