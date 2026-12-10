import { Component, DestroyRef, effect, inject, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';

import { CustomBtnComponent } from 'shared/components/button/custom-btn/custom-btn.component';
import { SelectInputComponent } from 'shared/components/inputs/select-input/select-input.component';

import { TravelPolicyRouterService } from './services';
import { PolicySavingCriteriaFacade, TravelPolicyFacade } from './services/state';
import type { TravelPolicyListItem } from './services/models/travel-policy-api.model';
import {
  SAVING_CRITERIA_TIME_WINDOW_OPTIONS,
  type SavingCriteriaTimeWindow,
} from './services/models/policy-saving-criteria';

@Component({
  selector: 'app-travel-policy-feature',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    TranslateModule,
    CustomBtnComponent,
    SelectInputComponent,
  ],
  templateUrl: './travel-policy-feature.component.html',
  styleUrl: './travel-policy-feature.component.css',
})
export class TravelPolicyFeatureComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly destroyRef = inject(DestroyRef);
  private readonly policyRouter = inject(TravelPolicyRouterService);
  readonly savings = inject(PolicySavingCriteriaFacade);
  readonly travelPolicyFacade = inject(TravelPolicyFacade);

  readonly shorthaulOptions = [...SAVING_CRITERIA_TIME_WINDOW_OPTIONS];

  readonly travelPolicies = this.travelPolicyFacade.travelPolicies;
  readonly ltaPolicies = this.travelPolicyFacade.ltaPolicies;
  readonly loadingList = this.travelPolicyFacade.loadingList;

  readonly customizeForm = this.fb.nonNullable.group({
    short_haul_max_hours: ['' as SavingCriteriaTimeWindow | '', Validators.required],
  });

  constructor() {
    effect(() => {
      const maxHours = this.savings.savingCriteria()?.short_haul_max_hours;
      if (maxHours === null || maxHours === undefined) {
        return;
      }
      this.customizeForm.patchValue(
        { short_haul_max_hours: String(maxHours) as SavingCriteriaTimeWindow },
        { emitEvent: false },
      );
    });
  }

  ngOnInit(): void {
    this.savings.loadSavingCriteria();
    this.travelPolicyFacade.loadPolicyLists();
  }

  onSetUpCorporate(): void {
    this.policyRouter.goToCorporateConfig();
  }

  onUpdateCustomize(): void {
    if (!this.customizeForm.valid) {
      return;
    }

    const { short_haul_max_hours } = this.customizeForm.getRawValue();
    this.savings
      .updateShortHaulMaxHours({ short_haul_max_hours: Number(short_haul_max_hours) })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe();
  }

  onAddTravelPolicy(): void {
    this.policyRouter.goToCreateTravel();
  }

  onEditTravelPolicy(policy: TravelPolicyListItem): void {
    this.policyRouter.goToEditTravel(String(policy.id));
  }

  onDeleteTravelPolicy(policy: TravelPolicyListItem): void {
    this.deletePolicy(policy, false);
  }

  onAddLTAPolicy(): void {
    this.policyRouter.goToCreateLta();
  }

  onEditLTAPolicy(policy: TravelPolicyListItem): void {
    this.policyRouter.goToEditLta(String(policy.id));
  }

  onDeleteLTAPolicy(policy: TravelPolicyListItem): void {
    this.deletePolicy(policy, true);
  }

  private deletePolicy(policy: TravelPolicyListItem, lta: boolean): void {
    this.travelPolicyFacade
      .deletePolicy(policy.id, lta)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe();
  }
}
