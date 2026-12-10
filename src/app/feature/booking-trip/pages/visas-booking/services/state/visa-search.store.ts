import { Injectable, computed, effect, inject, PLATFORM_ID, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import {
  VisaBookingFor,
  VisaEntryType,
  VisaSearchRequest,
  VisaSearchTraveler,
  VisaType,
} from '../models/visa-search.models';
import { VisaFarePreviewRequest } from '../models/visa-fare.models';

export interface VisaSearchStoreState {
  bookingFor: VisaBookingFor;
  travelers: VisaSearchTraveler[];
  departureDate: string | null;
  returnDate: string | null;
  entryType: VisaEntryType;
  visaType: VisaType | string | null;
  locationId: number | null;
  locationName: string | null;
  page: number;
  perPage: number;
}

const INITIAL_STATE: VisaSearchStoreState = {
  bookingFor: 'business',
  travelers: [],
  departureDate: null,
  returnDate: null,
  entryType: 'single',
  visaType: null,
  locationId: null,
  locationName: null,
  page: 1,
  perPage: 12,
};

@Injectable({
  providedIn: 'root',
})
export class VisaSearchStore {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly STORAGE_KEY = 'visa_search_state';

  readonly state = signal<VisaSearchStoreState>(INITIAL_STATE);

  readonly bookingFor = computed(() => this.state().bookingFor);
  readonly travelers = computed(() => this.state().travelers ?? []);
  readonly departureDate = computed(() => this.state().departureDate);
  readonly returnDate = computed(() => this.state().returnDate);
  readonly entryType = computed(() => this.state().entryType);
  readonly visaType = computed(() => this.state().visaType);
  readonly locationId = computed(() => this.state().locationId);
  readonly locationName = computed(() => this.state().locationName);
  readonly page = computed(() => this.state().page);
  readonly perPage = computed(() => this.state().perPage);

  readonly travelerCount = computed(() => this.travelers().length);
  readonly effectiveAdults = computed(() => {
    const count = this.travelerCount();
    return count > 0 ? count : 1;
  });

  readonly searchCriteria = computed<VisaSearchRequest>(() => {
    const current = this.state();
    return {
      booking_for: current.bookingFor,
      travelers: current.travelers,
      departure_date: current.departureDate || '',
      return_date: current.returnDate || undefined,
      entry_type: current.entryType,
      visa_type: current.visaType || undefined,
      location_id: current.locationId ?? undefined,
      page: current.page,
      per_page: current.perPage,
    };
  });

  readonly hasValidSearch = computed(() => {
    const current = this.state();
    return !!(
      current.bookingFor &&
      current.travelers.length > 0 &&
      current.departureDate &&
      current.returnDate &&
      current.entryType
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

  updateState(partialState: Partial<VisaSearchStoreState>): void {
    this.state.update((current) => ({ ...current, ...partialState }));
  }

  setPage(page: number): void {
    this.updateState({ page });
  }

  buildSearchRequest(): VisaSearchRequest {
    return this.searchCriteria();
  }

  buildFarePreviewRequest(
    visaPlanId: number,
    visaDestinationId?: number,
  ): VisaFarePreviewRequest {
    const current = this.state();
    return {
      booking_for: current.bookingFor,
      visa_plan_id: visaPlanId,
      travelers: current.travelers,
      visa_destination_id: visaDestinationId,
      departure_date: current.departureDate || undefined,
      adults: this.effectiveAdults(),
      children: 0,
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
      const parsed = JSON.parse(stored) as Partial<VisaSearchStoreState>;
      this.state.set({ ...INITIAL_STATE, ...parsed });
    } catch {
      // Ignore invalid stored state
    }
  }
}
