import { Component, DestroyRef, inject, ViewChild, computed } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ReactiveFormsModule, FormBuilder, FormGroup } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';

import { CustomBtnComponent } from 'shared/components/button/custom-btn/custom-btn.component';
import {
  ApprovalWalletCardComponent,
  BookingFareCardComponent,
  BookingRulesCardComponent,
  BudgetPaymentCardComponent,
} from '../../components';
import { AddTravelPolicyStateService } from '../../add-travel-policy-state.service';
import { PolicyMetadataStore, TravelPolicyFacade } from '../../../services/state';
import { TravelPolicyRouterService } from '../../../services';
import {
  buildUpdateVisaPolicyPayload,
  mapVisaApprovalPreset,
  mapVisaBookingFarePreset,
  mapVisaBookingRulesPreset,
  mapVisaBudgetPreset,
  normalizeVisaTravelPolicyService,
  type VisaApprovalFormValue,
  type VisaBookingFareFormValue,
  type VisaBookingRulesFormValue,
  type VisaBudgetFormValue,
} from '../../../services/utils';

@Component({
  selector: 'app-visa-travel-policy',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    TranslateModule,
    CustomBtnComponent,
    BookingFareCardComponent,
    BookingRulesCardComponent,
    BudgetPaymentCardComponent,
    ApprovalWalletCardComponent,
  ],
  templateUrl: './visa-travel-policy.component.html',
  styleUrl: './visa-travel-policy.component.css',
})
export class VisaTravelPolicyComponent {
  private readonly destroyRef = inject(DestroyRef);
  private readonly fb = inject(FormBuilder);
  private readonly metadataStore = inject(PolicyMetadataStore);
  private readonly travelPolicyFacade = inject(TravelPolicyFacade);
  private readonly policyRouter = inject(TravelPolicyRouterService);
  protected readonly state = inject(AddTravelPolicyStateService);

  @ViewChild(BookingFareCardComponent) bookingFareCard!: BookingFareCardComponent;
  @ViewChild(BookingRulesCardComponent) bookingRulesCard!: BookingRulesCardComponent;
  @ViewChild(BudgetPaymentCardComponent) budgetPaymentCard!: BudgetPaymentCardComponent;
  @ViewChild(ApprovalWalletCardComponent) approvalWalletCard!: ApprovalWalletCardComponent;

  readonly saving = this.travelPolicyFacade.saving;

  readonly visaService = computed(() => this.state.getService('visa'));

  readonly visaData = computed(() => {
    if (this.travelPolicyFacade.loadingDetail()) {
      return null;
    }
    return normalizeVisaTravelPolicyService(this.visaService());
  });

  readonly bookingFarePreset = computed(() => mapVisaBookingFarePreset(this.visaData()));
  readonly bookingRulesPreset = computed(() => mapVisaBookingRulesPreset(this.visaData()));
  readonly budgetPreset = computed(() => mapVisaBudgetPreset(this.visaData()));
  readonly approvalPreset = computed(() => mapVisaApprovalPreset(this.visaData()));

  form: FormGroup;

  constructor() {
    this.form = this.fb.group({});
  }

  onCancel(): void {
    this.policyRouter.goToList();
  }

  onSave(): void {
    const policyId = this.state.policyId();
    if (!policyId) {
      return;
    }

    this.travelPolicyFacade.clearError();

    const payload = buildUpdateVisaPolicyPayload(
      policyId,
      (this.bookingFareCard?.getFormValue() ?? null) as unknown as VisaBookingFareFormValue | null,
      (this.bookingRulesCard?.getFormValue() ?? null) as unknown as VisaBookingRulesFormValue | null,
      (this.budgetPaymentCard?.getFormValue() ?? null) as unknown as VisaBudgetFormValue | null,
      (this.approvalWalletCard?.getFormValue() ?? null) as unknown as VisaApprovalFormValue | null,
      this.metadataStore.metadata()?.budget_units ?? [],
    );

    this.travelPolicyFacade
      .updateVisaPolicy(policyId, payload)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((data) => {
        if (!data) {
          return;
        }

        if (this.state.mode() === 'create') {
          this.state.lockNavPath('visa-appointments');
          this.policyRouter.goToCreateTravelSection('esim');
          return;
        }

        this.state.setPolicyId(data.id);
      });
  }
}
