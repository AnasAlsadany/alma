import { Component, DestroyRef, inject, ViewChild, computed } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ReactiveFormsModule, FormBuilder, FormGroup } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';

import { CustomBtnComponent } from 'shared/components/button/custom-btn/custom-btn.component';
import { ToggleInputComponent } from 'shared/components/inputs/toggle-input/toggle-input.component';
import { InputTextComponent } from 'shared/components/inputs/input-text/input-text.component';
import {
  ApprovalWalletCardComponent,
  BookingRulesCardComponent,
  BudgetPaymentCardComponent,
} from '../../components';
import { AddTravelPolicyStateService } from '../../add-travel-policy-state.service';
import { PolicyMetadataStore, TravelPolicyFacade } from '../../../services/state';
import { TravelPolicyRouterService } from '../../../services';
import {
  buildUpdateCarRentalPolicyPayload,
  mapCarApprovalPreset,
  mapCarBookingRulesPreset,
  mapCarBudgetPreset,
  type CarApprovalFormValue,
  type CarBookingRulesFormValue,
  type CarBudgetFormValue,
} from '../../../services/utils';

@Component({
  selector: 'app-car-travel-policy',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    TranslateModule,
    CustomBtnComponent,
    BookingRulesCardComponent,
    BudgetPaymentCardComponent,
    ApprovalWalletCardComponent,
    ToggleInputComponent,
    InputTextComponent,
  ],
  templateUrl: './car-travel-policy.component.html',
  styleUrl: './car-travel-policy.component.css',
})
export class CarTravelPolicyComponent {
  private readonly destroyRef = inject(DestroyRef);
  private readonly fb = inject(FormBuilder);
  private readonly metadataStore = inject(PolicyMetadataStore);
  private readonly travelPolicyFacade = inject(TravelPolicyFacade);
  private readonly policyRouter = inject(TravelPolicyRouterService);
  protected readonly state = inject(AddTravelPolicyStateService);

  readonly form: FormGroup = this.fb.nonNullable.group({
    refundabilityEnabled: [true],
    refundabilityDays: [''],
  });

  @ViewChild(BookingRulesCardComponent) bookingRulesCard!: BookingRulesCardComponent;
  @ViewChild(BudgetPaymentCardComponent) budgetPaymentCard!: BudgetPaymentCardComponent;
  @ViewChild(ApprovalWalletCardComponent) approvalWalletCard!: ApprovalWalletCardComponent;

  readonly saving = this.travelPolicyFacade.saving;

  readonly cabRule = computed(() => this.state.getService('car_rental')?.cab_rule ?? null);

  readonly bookingRulesPreset = computed(() => mapCarBookingRulesPreset(this.cabRule()));
  readonly budgetPreset = computed(() => mapCarBudgetPreset(this.cabRule()));
  readonly approvalPreset = computed(() => mapCarApprovalPreset(this.cabRule()));

  onCancel(): void {
    this.policyRouter.goToList();
  }

  onSave(): void {
    const policyId = this.state.policyId();
    if (!policyId) {
      return;
    }

    this.travelPolicyFacade.clearError();

    const payload = buildUpdateCarRentalPolicyPayload(
      policyId,
      (this.bookingRulesCard?.getFormValue() ?? null) as unknown as CarBookingRulesFormValue | null,
      (this.budgetPaymentCard?.getFormValue() ?? null) as unknown as CarBudgetFormValue | null,
      (this.approvalWalletCard?.getFormValue() ?? null) as unknown as CarApprovalFormValue | null,
      this.metadataStore.metadata()?.budget_units ?? [],
    );

    this.travelPolicyFacade
      .updateCarRentalPolicy(policyId, payload)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((data) => {
        if (!data) {
          return;
        }

        if (this.state.mode() === 'create') {
          this.state.lockNavPath('car-rental');
          this.policyRouter.goToCreateTravelSection('train');
          return;
        }

        this.state.setPolicyId(data.id);
      });
  }
}
