import { Injectable, computed, inject, signal } from '@angular/core';
import { catchError, of } from 'rxjs';
import { VisaService } from '../api/visa.service';
import { VisaSearchStore } from './visa-search.store';
import { VisaDestinationDetails } from '../models/visa-destination.models';
import { VisaFarePreview } from '../models/visa-fare.models';
import { VisaPlanSummary } from '../models/visa-search.models';

@Injectable({
  providedIn: 'root',
})
export class VisaDetailsFacade {
  private readonly visaService = inject(VisaService);
  private readonly searchStore = inject(VisaSearchStore);

  readonly destinationDetails = signal<VisaDestinationDetails | null>(null);
  readonly detailsLoading = signal(false);
  readonly detailsError = signal<string | null>(null);

  readonly farePreview = signal<VisaFarePreview | null>(null);
  readonly fareLoading = signal(false);
  readonly fareError = signal<string | null>(null);

  readonly selectedPlanId = signal<number | null>(null);

  readonly destination = computed(() => this.destinationDetails());
  readonly costCenter = computed(() => this.destinationDetails()?.cost_center ?? null);
  readonly billingEntity = computed(
    () => this.destinationDetails()?.billing_entity ?? null,
  );
  readonly plans = computed(() => this.destinationDetails()?.plans ?? []);
  readonly info = computed(() => this.destinationDetails()?.info ?? []);
  readonly process = computed(() => this.destinationDetails()?.process ?? []);
  readonly policy = computed(
    () => this.farePreview()?.policy ?? this.destinationDetails()?.policy ?? null,
  );
  readonly requiresApproval = computed(
    () =>
      this.farePreview()?.policy?.requires_approval ||
      this.destinationDetails()?.policy?.requires_approval ||
      false,
  );
  readonly selectedPlan = computed<VisaPlanSummary | null>(() => {
    const plans = this.plans();
    const id = this.selectedPlanId();
    if (!plans.length) return null;
    return plans.find((plan) => plan.id === id) ?? plans[0] ?? null;
  });

  loadDestination(destinationId: number): void {
    if (!this.searchStore.hasValidSearch()) {
      this.detailsError.set('Missing search criteria');
      return;
    }

    this.detailsLoading.set(true);
    this.detailsError.set(null);

    this.visaService
      .getDestination(destinationId, this.searchStore.buildSearchRequest())
      .pipe(
        catchError((error) => {
          this.detailsError.set(error?.message || 'Failed to load visa details');
          return of(null);
        }),
      )
      .subscribe((details) => {
        this.detailsLoading.set(false);
        this.destinationDetails.set(details);
        if (!details) return;

        const firstPlanId = details.plans?.[0]?.id ?? null;
        const planId = this.selectedPlanId() ?? firstPlanId;
        this.selectedPlanId.set(planId);

        if (planId != null) {
          this.loadFarePreview(planId, destinationId);
        }
      });
  }

  selectPlan(planId: number, destinationId?: number): void {
    this.selectedPlanId.set(planId);
    const resolvedDestinationId =
      destinationId ?? this.destinationDetails()?.id ?? undefined;
    this.loadFarePreview(planId, resolvedDestinationId);
  }

  loadFarePreview(visaPlanId: number, visaDestinationId?: number): void {
    this.fareLoading.set(true);
    this.fareError.set(null);
    this.selectedPlanId.set(visaPlanId);

    this.visaService
      .getFarePreview(
        this.searchStore.buildFarePreviewRequest(visaPlanId, visaDestinationId),
      )
      .pipe(
        catchError((error) => {
          this.fareError.set(error?.message || 'Failed to load fare preview');
          return of(null);
        }),
      )
      .subscribe((fare) => {
        this.fareLoading.set(false);
        this.farePreview.set(fare);
      });
  }

  reset(): void {
    this.destinationDetails.set(null);
    this.detailsLoading.set(false);
    this.detailsError.set(null);
    this.farePreview.set(null);
    this.fareLoading.set(false);
    this.fareError.set(null);
    this.selectedPlanId.set(null);
  }
}
