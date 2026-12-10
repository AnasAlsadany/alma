import { Injectable, computed, effect, inject, PLATFORM_ID, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { SearchHolidayPackages, HolidayBookingFor } from '../models/holiday-search.models';
import { HolidayPackageDetailsQuery } from '../models/holiday-package.models';
import { HolidayFarePreviewRequest } from '../models/holiday-fare.models';

export interface HolidaySearchStoreState {
  fromCityId: number | null;
  toCityId: number | null;
  fromCity: string | null;
  toCity: string | null;
  fromCountry: string | null;
  toCountry: string | null;
  checkInDate: string | null;
  checkOutDate: string | null;
  rooms: number;
  adults: number;
  children: number;
  travelerIds: (string | number)[];
  bookingFor: HolidayBookingFor;
  sort: string;
  page: number;
  perPage: number;
}

const INITIAL_STATE: HolidaySearchStoreState = {
  fromCityId: null,
  toCityId: null,
  fromCity: null,
  toCity: null,
  fromCountry: null,
  toCountry: null,
  checkInDate: null,
  checkOutDate: null,
  rooms: 1,
  adults: 1,
  children: 0,
  travelerIds: [],
  bookingFor: 'business',
  sort: '',
  page: 1,
  perPage: 15,
};

@Injectable({
  providedIn: 'root',
})
export class HolidaySearchStore {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly STORAGE_KEY = 'holiday_search_state';

  readonly state = signal<HolidaySearchStoreState>(INITIAL_STATE);

  readonly fromCityId = computed(() => this.state().fromCityId);
  readonly toCityId = computed(() => this.state().toCityId);
  readonly fromCity = computed(() => this.state().fromCity);
  readonly toCity = computed(() => this.state().toCity);
  readonly checkInDate = computed(() => this.state().checkInDate);
  readonly checkOutDate = computed(() => this.state().checkOutDate);
  readonly rooms = computed(() => this.state().rooms);
  readonly adults = computed(() => this.state().adults);
  readonly children = computed(() => this.state().children);
  readonly travelerIds = computed(() => this.state().travelerIds ?? []);
  private readonly numericTravelerIds = computed(() =>
    this.travelerIds()
      .map((id) => Number(id))
      .filter((id) => !Number.isNaN(id)),
  );
  readonly travelerId = computed(() => this.numericTravelerIds()[0] ?? null);
  readonly bookingFor = computed(() => this.state().bookingFor);
  readonly sort = computed(() => this.state().sort);
  readonly page = computed(() => this.state().page);
  readonly perPage = computed(() => this.state().perPage);

  /** Travelers picked in "Booking For". */
  readonly travelerCount = computed(() => this.numericTravelerIds().length);

  /**
   * Adults charged on the package: one per selected traveler, falling back to
   * the room/guest picker when no traveler is selected (e.g. guest bookings).
   */
  readonly effectiveAdults = computed(() => {
    const count = this.travelerCount();
    return count > 0 ? count : this.state().adults;
  });

  readonly searchCriteria = computed<SearchHolidayPackages>(() => {
    const current = this.state();
    const travelerIds = this.numericTravelerIds();
    const travelerIdArray = travelerIds.length ? travelerIds : undefined;
    return {
      from_city_id: current.fromCityId ?? 0,
      to_city_id: current.toCityId ?? 0,
      check_in_date: current.checkInDate || '',
      check_out_date: current.checkOutDate || '',
      rooms: current.rooms,
      adults: current.adults,
      children: current.children,
      booking_for: current.bookingFor,
      traveler_id: travelerIdArray,
      sort: current.sort || undefined,
      page: current.page,
      per_page: current.perPage,
    };
  });

  readonly hasValidSearch = computed(() => {
    const current = this.state();
    return !!(
      current.fromCityId &&
      current.toCityId &&
      current.checkInDate &&
      current.checkOutDate
    );
  });

  constructor() {
    this.hydrateFromStorage();

    effect(() => {
      const current = this.state();
      if (isPlatformBrowser(this.platformId)) {
        try {
          sessionStorage.setItem(this.STORAGE_KEY, JSON.stringify(current));
        } catch {
          // Ignore quota / private mode errors
        }
      }
    });
  }

  updateState(partialState: Partial<HolidaySearchStoreState>): void {
    this.state.update((current) => ({ ...current, ...partialState }));
  }

  setPage(page: number): void {
    this.updateState({ page });
  }

  setSort(sort: string): void {
    this.updateState({ sort, page: 1 });
  }

  buildDetailsQuery(): HolidayPackageDetailsQuery {
    const current = this.state();
    const ids = this.numericTravelerIds();
    return {
      adults: this.effectiveAdults(),
      children: current.children,
      departure_date: current.checkInDate || '',
      booking_for: current.bookingFor,
      traveler_id: ids.length ? ids : undefined,
    };
  }

  buildFarePreviewRequest(
    packageId: number,
    insurancePlanId: number,
  ): HolidayFarePreviewRequest {
    const current = this.state();
    const travelerIds = this.numericTravelerIds();
    return {
      holiday_package_id: packageId,
      booking_for: current.bookingFor,
      traveler_id: travelerIds.length ? travelerIds : undefined,
      adults: this.effectiveAdults(),
      children: current.children,
      rooms: current.rooms,
      has_insurance: true,
      insurance_plan_id: insurancePlanId,
    };
  }

  reset(): void {
    this.state.set(INITIAL_STATE);
    if (isPlatformBrowser(this.platformId)) {
      sessionStorage.removeItem(this.STORAGE_KEY);
    }
  }

  private hydrateFromStorage(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    try {
      const stored = sessionStorage.getItem(this.STORAGE_KEY);
      if (!stored) return;
      const parsed = JSON.parse(stored) as Partial<HolidaySearchStoreState>;
      this.state.set({ ...INITIAL_STATE, ...parsed });
    } catch {
      // Ignore invalid stored state
    }
  }
}
