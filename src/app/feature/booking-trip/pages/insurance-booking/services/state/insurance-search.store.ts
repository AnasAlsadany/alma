import { Injectable, computed, effect, inject, PLATFORM_ID, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import {
  InsuranceBookingFor,
  InsuranceTravelerRef,
  SearchInsurancePlans,
} from '../models/insurance-search.models';
import { InsurancePlanDetailsRequest } from '../models/insurance-plan.models';
import { InsuranceCheckoutContextRequest, InsuranceFarePreviewRequest } from '../models/insurance-fare.models';

export interface InsuranceSearchStoreState {
  destinationId: number | null;
  destinationName: string | null;
  destinationLabel: string | null;
  startDate: string | null;
  endDate: string | null;
  travelers: InsuranceTravelerRef[];
  bookingFor: InsuranceBookingFor;
  sort: string;
  page: number;
  perPage: number;
  providerIds: number[];
  planTypes: string[];
  insuranceTypes: string[];
  priceMin: number | null;
  priceMax: number | null;
  policy: 'in_policy' | 'out_of_policy' | null;
}

const INITIAL_STATE: InsuranceSearchStoreState = {
  destinationId: null,
  destinationName: null,
  destinationLabel: null,
  startDate: null,
  endDate: null,
  travelers: [],
  bookingFor: 'business',
  sort: 'price_asc',
  page: 1,
  perPage: 15,
  providerIds: [],
  planTypes: [],
  insuranceTypes: [],
  priceMin: null,
  priceMax: null,
  policy: null,
};

@Injectable({
  providedIn: 'root',
})
export class InsuranceSearchStore {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly STORAGE_KEY = 'insurance_search_state';

  readonly state = signal<InsuranceSearchStoreState>(INITIAL_STATE);

  readonly destinationId = computed(() => this.state().destinationId);
  readonly startDate = computed(() => this.state().startDate);
  readonly endDate = computed(() => this.state().endDate);
  readonly travelers = computed(() => this.state().travelers);
  readonly bookingFor = computed(() => this.state().bookingFor);
  readonly sort = computed(() => this.state().sort);
  readonly page = computed(() => this.state().page);
  readonly perPage = computed(() => this.state().perPage);
  readonly providerIds = computed(() => this.state().providerIds);
  readonly planTypes = computed(() => this.state().planTypes);
  readonly insuranceTypes = computed(() => this.state().insuranceTypes);
  readonly priceMin = computed(() => this.state().priceMin);
  readonly priceMax = computed(() => this.state().priceMax);
  readonly policy = computed(() => this.state().policy);

  readonly travelerCount = computed(() => this.travelers().length);

  readonly searchCriteria = computed<SearchInsurancePlans>(() => {
    const current = this.state();
    return {
      booking_for: current.bookingFor,
      destination_id: current.destinationId ?? 0,
      start_date: current.startDate || '',
      end_date: current.endDate || '',
      travelers: current.travelers,
      sort: current.sort || undefined,
      provider_ids: current.providerIds.length ? current.providerIds : undefined,
      plan_types: current.planTypes.length ? current.planTypes : undefined,
      insurance_types: current.insuranceTypes.length ? current.insuranceTypes : undefined,
      price_min: current.priceMin ?? undefined,
      price_max: current.priceMax ?? undefined,
      policy: current.policy ?? undefined,
      page: current.page,
      per_page: current.perPage,
    };
  });

  readonly hasValidSearch = computed(() => {
    const current = this.state();
    return !!(
      current.destinationId &&
      current.startDate &&
      current.endDate &&
      current.travelers.length > 0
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

  updateState(partialState: Partial<InsuranceSearchStoreState>): void {
    this.state.update((current) => ({ ...current, ...partialState }));
  }

  setPage(page: number): void {
    this.updateState({ page });
  }

  setSort(sort: string): void {
    const current = this.state();
    if (current.sort === sort && current.page === 1) return;
    this.updateState({ sort, page: 1 });
  }

  setFilters(partial: Partial<Pick<
    InsuranceSearchStoreState,
    'providerIds' | 'planTypes' | 'insuranceTypes' | 'priceMin' | 'priceMax' | 'policy' | 'sort'
  >>): void {
    this.updateState({ ...partial, page: 1 });
  }

  buildPlanDetailsRequest(): InsurancePlanDetailsRequest {
    const current = this.state();
    return {
      booking_for: current.bookingFor,
      destination_id: current.destinationId ?? 0,
      start_date: current.startDate || '',
      end_date: current.endDate || '',
      travelers: current.travelers,
    };
  }

  buildFarePreviewRequest(planId: number): InsuranceFarePreviewRequest {
    const current = this.state();
    return {
      booking_for: current.bookingFor,
      plan_id: planId,
      destination_id: current.destinationId ?? 0,
      start_date: current.startDate || '',
      end_date: current.endDate || '',
      travelers: current.travelers,
    };
  }

  buildCheckoutContextRequest(planId: number): InsuranceCheckoutContextRequest {
    const current = this.state();
    return {
      booking_for: current.bookingFor,
      plan_id: planId,
      destination_id: current.destinationId ?? undefined,
      travelers: current.travelers,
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
      const parsed = JSON.parse(stored) as Partial<InsuranceSearchStoreState>;
      this.state.set({ ...INITIAL_STATE, ...parsed });
    } catch {
      // Ignore invalid stored state
    }
  }
}
