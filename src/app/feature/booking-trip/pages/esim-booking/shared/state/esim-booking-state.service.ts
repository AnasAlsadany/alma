import { Injectable, signal, computed, inject } from '@angular/core';
import { EsimBookingService } from '../services/esim-booking.service';
import { EsimPlan, TravelerDetails } from '../models/esim-plan.model';
import { EsimBookingState } from '../models/esim-booking.model';
import { Destination, EsimMeta, EsimPlanBillingSnapshot, EsimPlanFilters, EsimPlanSummary, EsimProduct, readEsimPlanBilling } from '../models/esim-catalog.model';
import { EsimSearchContext, EsimSearchResult, EsimSearchTraveler } from '../models/esim-search.model';
import { Pagination } from '../models/esim-api.model';
import { EsimTraveler } from '../models/esim-traveler.model';
import { EsimCheckoutContext, EsimFarePreview } from '../models/esim-checkout.model';
import { resolveEsimRequiresApproval } from '../utils/esim-policy.util';

export interface EsimCachedPlans {
  plans: EsimPlanSummary[];
  pagination: Pagination | null;
}
import { EsimBooking } from '../models/esim-bookings.model';
import { BaseFare, Discount, OtherService } from '../../../flight-bookings/services/booking.service';

@Injectable({
  providedIn: 'root'
})
export class EsimBookingStateService {
  private readonly bookingService = inject(EsimBookingService);


  readonly meta = signal<EsimMeta | null>(null);

  readonly destinations = signal<Destination[]>([]);

  readonly apiTravelers = signal<EsimTraveler[]>([]);

  readonly searchContext = signal<EsimSearchContext | null>(
    EsimBookingStateService.restoreSearchContext(),
  );

  private static readonly SEARCH_CONTEXT_KEY = 'alma.esim.search-context';

  private static restoreSearchContext(): EsimSearchContext | null {
    try {
      const raw = sessionStorage.getItem(
        EsimBookingStateService.SEARCH_CONTEXT_KEY,
      );
      if (!raw) return null;
      const parsed = JSON.parse(raw) as EsimSearchContext;
      return parsed &&
        Number.isFinite(parsed.destination_id) &&
        Array.isArray(parsed.travelers)
        ? parsed
        : null;
    } catch {
      return null;
    }
  }

  readonly destinationsLoading = signal<boolean>(false);
  readonly destinationsError = signal<string | null>(null);

  readonly selectedDestination = computed<Destination | null>(() => {
    const destinationId = this.searchContext()?.destination_id;
    if (destinationId == null) return null;
    return (
      this.destinations().find(
        (destination) => destination.id === destinationId,
      ) ?? null
    );
  });

  setMeta(meta: EsimMeta | null): void {
    this.meta.set(meta);
  }

  setDestinations(destinations: Destination[]): void {
    this.destinations.set(destinations);
  }

  setApiTravelers(travelers: EsimTraveler[]): void {
    this.apiTravelers.set(travelers);
  }

  setSearchContext(context: EsimSearchContext | null): void {
    this.plansCache.clear();
    this.searchContext.set(context);
    try {
      if (context) {
        sessionStorage.setItem(
          EsimBookingStateService.SEARCH_CONTEXT_KEY,
          JSON.stringify(context),
        );
      } else {
        sessionStorage.removeItem(EsimBookingStateService.SEARCH_CONTEXT_KEY);
      }
    } catch {
    }
  }

  setDestinationsLoading(loading: boolean): void {
    this.destinationsLoading.set(loading);
  }

  setDestinationsError(error: string | null): void {
    this.destinationsError.set(error);
  }

  readonly searchResult = signal<EsimSearchResult | null>(null);

  readonly selectedApiProduct = signal<EsimProduct | null>(null);
  readonly selectedApiPlan = signal<EsimPlanSummary | null>(null);
  /** Cost center and billing entity from the eSIM plan response. */
  readonly planBilling = signal<EsimPlanBillingSnapshot | null>(null);


  readonly supportedCountries = signal<
    { name: string; image: string | null }[]
  >([]);

  private readonly plansCache = new Map<string, EsimCachedPlans>();

  private readonly planFiltersCache = new Map<number, EsimPlanFilters>();

  setSearchResult(result: EsimSearchResult | null): void {
    this.searchResult.set(result);
  }

  selectApiPlan(product: EsimProduct, plan: EsimPlanSummary): void {
    this.selectedApiProduct.set(product);
    this.selectedApiPlan.set(plan);
    this.rememberPlanBilling(plan);
    this.syncApprovalRequired();
  }

  rememberPlanBilling(plan: EsimPlanSummary): void {
    const incoming = readEsimPlanBilling(plan);
    const current = this.planBilling();
    if (incoming) {
      this.planBilling.set({ planId: plan.id, ...incoming });
      return;
    }
    if (!current || current.planId !== plan.id) {
      this.planBilling.set(null);
    }
  }

  setSupportedCountries(
    countries: { name: string; image: string | null }[],
  ): void {
    this.supportedCountries.set(countries);
  }

  setSelectedApiProduct(product: EsimProduct | null): void {
    this.selectedApiProduct.set(product);
    this.syncApprovalRequired();
  }

  readonly lastCreatedBooking = signal<EsimBooking | null>(null);

  setLastCreatedBooking(booking: EsimBooking | null): void {
    this.lastCreatedBooking.set(booking);
  }

  readonly selectedTravelers = signal<EsimSearchTraveler[] | null>(null);

  readonly selectedTravelerNames = signal<string[]>([]);

  readonly farePreview = signal<EsimFarePreview | null>(null);

  readonly checkoutContext = signal<EsimCheckoutContext | null>(null);
  readonly checkoutContextLoading = signal(false);
  readonly checkoutContextError = signal<string | null>(null);

  readonly requiresApproval = computed(() =>
    resolveEsimRequiresApproval(
      this.farePreview(),
      this.selectedApiPlan(),
      this.selectedApiProduct(),
      this.checkoutContext(),
    ),
  );

  setSelectedTravelers(travelers: EsimSearchTraveler[]): void {
    this.selectedTravelers.set(travelers);
  }

  setSelectedTravelerNames(names: string[]): void {
    this.selectedTravelerNames.set(names);
  }

  resolveBookingTravelers(): EsimSearchTraveler[] {
    return this.selectedTravelers() ?? this.searchContext()?.travelers ?? [];
  }

  readonly apiTravelerDisplayName = computed<string>(() => {
    const names = this.selectedTravelerNames().filter((name) => !!name?.trim());
    if (names.length) {
      return names.join(', ');
    }
    const policyNames = (this.farePreview()?.policy?.travelers ?? [])
      .map((traveler) => traveler.user_name)
      .filter((name) => !!name?.trim());
    return policyNames.length ? policyNames.join(', ') : '—';
  });

  setFarePreview(fare: EsimFarePreview | null): void {
    this.farePreview.set(fare);
    this.syncApprovalRequired();
  }

  setCheckoutContext(context: EsimCheckoutContext | null): void {
    this.checkoutContext.set(context);
    this.syncApprovalRequired();
  }

  setCheckoutContextLoading(loading: boolean): void {
    this.checkoutContextLoading.set(loading);
  }

  setCheckoutContextError(error: string | null): void {
    this.checkoutContextError.set(error);
  }

  private syncApprovalRequired(): void {
    this.bookingService.isApprovalRequired.set(this.requiresApproval());
  }

  getCachedPlans(cacheKey: string): EsimCachedPlans | undefined {
    return this.plansCache.get(cacheKey);
  }

  setCachedPlans(cacheKey: string, entry: EsimCachedPlans): void {
    this.plansCache.set(cacheKey, entry);
  }

  getCachedPlanFilters(productId: number): EsimPlanFilters | undefined {
    return this.planFiltersCache.get(productId);
  }

  setCachedPlanFilters(productId: number, filters: EsimPlanFilters): void {
    this.planFiltersCache.set(productId, filters);
  }

  readonly selectedPlan = this.bookingService.selectedPlan;
  readonly travelerDetails = this.bookingService.travelerDetails;
  readonly currentStep = this.bookingService.currentStep;
  readonly isLoading = signal<boolean>(false);
  readonly error = signal<string | null>(null);
  readonly bookingState = computed<EsimBookingState>(() => ({
    selectedPlan: this.selectedPlan(),
    travelerDetails: this.travelerDetails(),
    currentStep: this.currentStep(),
    isLoading: this.isLoading(),
    error: this.error()
  }));

  readonly canProceedToNextStep = computed<boolean>(() => {
    const step = this.currentStep();
    const plan = this.selectedPlan();
    const traveler = this.travelerDetails();

    switch (step) {
      case 1:
        return !!plan;
      case 2:
        return !!plan && !!traveler && this.isTravelerDetailsValid();
      default:
        return false;
    }
  });

  readonly isTravelerDetailsValid = computed<boolean>(() => {
    const traveler = this.travelerDetails();
    if (!traveler) return false;

    return !!(
      traveler.firstName &&
      traveler.lastName &&
      traveler.email &&
      traveler.mobileNumber &&
      traveler.dateOfBirth
    );
  });

  readonly baseFare = computed<BaseFare>(() => {
    const plan = this.selectedPlan();
    return plan ? { esim: plan.price } : {};
  });
  readonly otherServices = computed<OtherService[]>(() => []);
  readonly discounts = computed<Discount>(() => ({ percentage: 0, amount: 0 }));
  readonly totalCost = computed(() => this.selectedPlan()?.price ?? 0);

  readonly travelerDisplayName = computed(() => {
    const t = this.travelerDetails();
    if (!t) return '—';
    return `${t.title} ${t.firstName} ${t.lastName}`.trim();
  });

  selectPlan(plan: EsimPlan): void {
    this.bookingService.selectPlan(plan);
    this.clearError();
  }

  updateTravelerDetails(details: TravelerDetails): void {
    this.bookingService.updateTravelerDetails(details);
    this.clearError();
  }

  setStep(step: number): void {
    this.bookingService.setStep(step);
    this.clearError();
  }

  nextStep(): void {
    const current = this.currentStep();
    if (this.canProceedToNextStep()) {
      this.setStep(current + 1);
    }
  }

  previousStep(): void {
    const current = this.currentStep();
    if (current > 1) {
      this.setStep(current - 1);
    }
  }

  setLoading(loading: boolean): void {
    this.isLoading.set(loading);
  }

  setError(error: string | null): void {
    this.error.set(error);
  }

  clearError(): void {
    this.error.set(null);
  }

  reset(): void {
    this.bookingService.clearSelection();
    this.isLoading.set(false);
    this.error.set(null);
  }

  openSuccessModal(payload?: {
    title?: string;
    icon?: string;
    subtitle?: string;
    description?: string;
  }): void {
    this.bookingService.openModal();
    if (payload) {
      if (payload.title) this.bookingService.modalTitle.set(payload.title);
      if (payload.icon) this.bookingService.modalIcon.set(payload.icon);
      if (payload.subtitle) this.bookingService.modalSubtitle.set(payload.subtitle);
      if (payload.description) this.bookingService.modalDescription.set(payload.description);
    }
  }

  closeSuccessModal(): void {
    this.bookingService.closeModal();
  }

  readonly isSuccessModalOpen = this.bookingService.isOpen;
  readonly successModalTitle = this.bookingService.modalTitle;
  readonly successModalIcon = this.bookingService.modalIcon;
  readonly successModalSubtitle = this.bookingService.modalSubtitle;
  readonly successModalDescription = this.bookingService.modalDescription;
}
