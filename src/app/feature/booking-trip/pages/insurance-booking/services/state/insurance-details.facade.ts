import { Injectable, computed, inject, signal } from '@angular/core';
import { catchError, of } from 'rxjs';
import { InsurancePlansService } from '../api/insurance-plans.service';
import { InsuranceSearchStore } from './insurance-search.store';
import { InsurancePlanDetails } from '../models/insurance-plan.models';
import { InsuranceCheckoutContext, InsuranceFarePreview } from '../models/insurance-fare.models';

@Injectable({
  providedIn: 'root',
})
export class InsuranceDetailsFacade {
  private readonly plansService = inject(InsurancePlansService);
  private readonly searchStore = inject(InsuranceSearchStore);

  readonly planDetails = signal<InsurancePlanDetails | null>(null);
  readonly detailsLoading = signal(false);
  readonly detailsError = signal<string | null>(null);

  readonly farePreview = signal<InsuranceFarePreview | null>(null);
  readonly fareLoading = signal(false);

  readonly checkoutContext = signal<InsuranceCheckoutContext | null>(null);

  readonly insurance = computed(() => this.planDetails()?.insurance ?? null);
  readonly policy = computed(() => this.planDetails()?.policy ?? null);

  readonly requiresApproval = computed(
    () =>
      this.policy()?.requires_approval ||
      this.farePreview()?.requires_approval ||
      this.farePreview()?.policy?.requires_approval ||
      this.checkoutContext()?.policy?.requires_approval ||
      false,
  );

  loadPlan(planId: number): void {
    const request = this.searchStore.buildPlanDetailsRequest();
    if (!request.destination_id || !request.start_date || !request.end_date) {
      this.detailsError.set('Missing search criteria');
      return;
    }

    this.detailsLoading.set(true);
    this.detailsError.set(null);

    this.plansService
      .getPlanDetails(planId, request)
      .pipe(
        catchError((error) => {
          this.detailsError.set(error?.message || 'Failed to load insurance plan');
          return of(null);
        }),
      )
      .subscribe((details) => {
        this.detailsLoading.set(false);
        this.planDetails.set(details);
        if (details) {
          this.seedFareFromPlanDetails(details);
          this.loadFarePreview(planId);
        }
      });
  }

  loadFarePreview(planId: number): void {
    this.fareLoading.set(true);

    this.plansService
      .getFarePreview(this.searchStore.buildFarePreviewRequest(planId))
      .pipe(
        catchError(() => of(null)),
      )
      .subscribe((fare) => {
        this.fareLoading.set(false);
        if (fare) {
          this.farePreview.set(fare);
        }
      });
  }

  loadCheckoutContext(planId: number): void {
    this.plansService
      .getCheckoutContext(this.searchStore.buildCheckoutContextRequest(planId))
      .pipe(catchError(() => of(null)))
      .subscribe((context) => {
        this.checkoutContext.set(context);
      });
  }

  private seedFareFromPlanDetails(details: InsurancePlanDetails): void {
    const insurance = details.insurance;
    if (!insurance || this.farePreview()) return;

    this.farePreview.set({
      base_fare: insurance.base_fare,
      taxes_fees: insurance.taxes_fees,
      platform_fee: insurance.platform_fee,
      total_amount: insurance.total_amount,
      currency: insurance.currency,
      adults: details.summary.travelers_count,
      is_in_policy: details.policy?.is_in_policy ?? details.policy?.in_policy,
      requires_approval: details.policy?.requires_approval,
      policy: details.policy,
    });
  }
}
