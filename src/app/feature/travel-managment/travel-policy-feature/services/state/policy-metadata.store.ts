import { computed, inject, Injectable } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { catchError, map, of, shareReplay } from 'rxjs';

import { PolicyMetadataService } from '../api/policy-metadata.service';
import type { PolicyMetadata } from '../models/policy-metadata';
import {
  metadataNumberToSelectOptions,
  metadataToSelectOptions,
  numbersToSelectOptions,
  stringsToSelectOptions,
  type SelectOption,
} from '../utils/metadata-select-options';

@Injectable({
  providedIn: 'root',
})
export class PolicyMetadataStore {
  private readonly policyMetadataService = inject(PolicyMetadataService);

  readonly metadata = toSignal(
    this.policyMetadataService.getMetadata().pipe(
      map((response) => response.data),
      catchError(() => of(null as PolicyMetadata | null)),
      shareReplay(1),
    ),
    { initialValue: null as PolicyMetadata | null },
  );

  readonly businessTypeSelectOptions = computed(() =>
    metadataToSelectOptions(this.metadata()?.business_types),
  );

  readonly fareClassSelectOptions = computed(() =>
    metadataToSelectOptions(this.metadata()?.fare_classes),
  );

  readonly fareTypeSelectOptions = computed(() =>
    metadataToSelectOptions(this.metadata()?.fare_types),
  );

  readonly fareCategorySelectOptions = computed(() =>
    metadataToSelectOptions(this.metadata()?.fare_categories),
  );

  readonly inPolicyApprovalSelectOptions = computed(() =>
    metadataToSelectOptions(this.metadata()?.in_policy_approvals),
  );

  readonly outOfPolicyApprovalSelectOptions = computed(() =>
    metadataToSelectOptions(this.metadata()?.out_of_policy_approvals),
  );

  readonly walletScopeSelectOptions = computed(() =>
    metadataToSelectOptions(this.metadata()?.wallet_scopes),
  );

  readonly budgetComparisonSelectOptions = computed(() =>
    metadataToSelectOptions(this.metadata()?.budget_comparison_types),
  );

  readonly budgetUnitSelectOptions = computed(() =>
    metadataToSelectOptions(this.metadata()?.budget_units),
  );

  readonly mealPlanSelectOptions = computed(() =>
    metadataToSelectOptions(this.metadata()?.meal_plans),
  );

  readonly cruiseCabinClassSelectOptions = computed(() =>
    metadataToSelectOptions(this.metadata()?.cruise_cabin_classes),
  );

  readonly packageTypeSelectOptions = computed(() =>
    metadataToSelectOptions(this.metadata()?.package_types),
  );

  readonly visaTypeSelectOptions = computed(() =>
    metadataToSelectOptions(this.metadata()?.visa_types),
  );

  readonly coverageTypeSelectOptions = computed(() =>
    metadataToSelectOptions(this.metadata()?.coverage_types),
  );

  readonly dataPlanSelectOptions = computed(() =>
    metadataToSelectOptions(this.metadata()?.data_plans),
  );

  readonly excursionTypeSelectOptions = computed(() =>
    metadataToSelectOptions(this.metadata()?.excursion_types),
  );

  readonly routeTripTypeSelectOptions = computed(() =>
    metadataToSelectOptions(this.metadata()?.route_trip_types),
  );

  readonly exceptionTripModeSelectOptions = computed(() =>
    metadataToSelectOptions(this.metadata()?.exception_trip_modes),
  );

  readonly policyLocatableSelectOptions = computed(() =>
    metadataToSelectOptions(this.metadata()?.policy_locatable_types),
  );

  readonly ltaPeriodSelectOptions = computed(() =>
    stringsToSelectOptions(this.metadata()?.lta_periods),
  );

  readonly ltaSectorsAllowedSelectOptions = computed(() =>
    numbersToSelectOptions(this.metadata()?.star_ratings),
  );

  readonly trainBudgetBaseSelectOptions = computed(() =>
    metadataToSelectOptions(this.metadata()?.train_budget_bases),
  );

  readonly insuranceModeSelectOptions = computed(() =>
    metadataToSelectOptions(this.metadata()?.insurance_modes),
  );

  readonly insuranceFamilyTypeSelectOptions = computed(() =>
    metadataToSelectOptions(this.metadata()?.insurance_family_types),
  );

  readonly insuranceExceptionRequestSelectOptions = computed(() =>
    metadataToSelectOptions(this.metadata()?.insurance_exception_request_modes),
  );

  selectOptionsForPolicyType(policyType: string): SelectOption[] {
    switch (policyType) {
      case 'holiday':
        return this.packageTypeSelectOptions();
      case 'visa':
        return this.visaTypeSelectOptions();
      case 'esim':
        return this.coverageTypeSelectOptions();
      case 'excursion':
        return this.excursionTypeSelectOptions();
      default:
        return this.fareClassSelectOptions();
    }
  }
}
