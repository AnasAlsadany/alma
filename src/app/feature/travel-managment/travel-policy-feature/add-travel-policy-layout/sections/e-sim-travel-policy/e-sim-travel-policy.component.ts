import { Component, DestroyRef, inject, ViewChild, computed, effect, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';

import { CustomBtnComponent } from 'shared/components/button/custom-btn/custom-btn.component';
import { SelectInputComponent } from 'shared/components/inputs/select-input/select-input.component';
import { DialogComponent } from 'src/app/feature/booking-trip/shared/ui/dialog/dialog.component';
import {
  ApprovalWalletCardComponent,
  BookingFareCardComponent,
  BookingRulesCardComponent,
  BudgetPaymentCardComponent,
  SectorsPolicyCardComponent,
} from '../../components';
import { AddTravelPolicyStateService } from '../../add-travel-policy-state.service';
import { PolicyMetadataStore, TravelPolicyFacade } from '../../../services/state';
import { TravelPolicyRouterService } from '../../../services';
import {
  buildUpdateEsimPolicyPayload,
  mapEsimApprovalPreset,
  mapEsimBookingFarePreset,
  mapEsimBookingRulesPreset,
  mapEsimBudgetPreset,
  mapEsimExceptionFormValue,
  mapEsimLtaToSectorsPreset,
  normalizeEsimTravelPolicyService,
  type EsimApprovalFormValue,
  type EsimBookingFareFormValue,
  type EsimBookingRulesFormValue,
  type EsimBudgetFormValue,
  type EsimExceptionFormValue,
} from '../../../services/utils';
import type { SelectOption } from '../../../services/utils/metadata-select-options';

@Component({
  selector: 'app-e-sim-travel-policy',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    TranslateModule,
    CustomBtnComponent,
    SelectInputComponent,
    DialogComponent,
    BookingFareCardComponent,
    BookingRulesCardComponent,
    BudgetPaymentCardComponent,
    ApprovalWalletCardComponent,
    SectorsPolicyCardComponent,
  ],
  templateUrl: './e-sim-travel-policy.component.html',
  styleUrl: './e-sim-travel-policy.component.css',
})
export class ESimTravelPolicyComponent {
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
  readonly exceptionDialogOpen = signal(false);
  readonly exception = signal<EsimExceptionFormValue | null>(null);

  readonly coverageTypeOptions = this.metadataStore.coverageTypeSelectOptions;
  readonly dataPlanOptions = this.metadataStore.dataPlanSelectOptions;

  readonly esimService = computed(() => this.state.getService('esim'));

  readonly esimData = computed(() => {
    if (this.travelPolicyFacade.loadingDetail()) {
      return null;
    }
    return normalizeEsimTravelPolicyService(this.esimService());
  });

  readonly bookingFarePreset = computed(() => mapEsimBookingFarePreset(this.esimData()));
  readonly bookingRulesPreset = computed(() => mapEsimBookingRulesPreset(this.esimData()));
  readonly budgetPreset = computed(() => mapEsimBudgetPreset(this.esimData()));
  readonly approvalPreset = computed(() => mapEsimApprovalPreset(this.esimData()));
  readonly sectorsPreset = computed(() => mapEsimLtaToSectorsPreset(this.esimData()));

  readonly form: FormGroup;
  readonly exceptionDialogForm: FormGroup;

  constructor() {
    this.form = this.fb.group({});

    this.exceptionDialogForm = this.fb.nonNullable.group({
      coverage_type: ['', Validators.required],
      data_plan: ['', Validators.required],
      budget_limit: [0, [Validators.required, Validators.min(0)]],
    });

    effect(() => {
      this.exception.set(mapEsimExceptionFormValue(this.esimData()));
    });
  }

  onAddException(): void {
    this.exceptionDialogForm.reset({
      coverage_type: '',
      data_plan: '',
      budget_limit: 0,
    });
    this.exceptionDialogOpen.set(true);
  }

  onEditException(): void {
    const current = this.exception();
    if (current) {
      this.exceptionDialogForm.patchValue({
        coverage_type: current.coverage_type ?? '',
        data_plan: current.data_plan ?? '',
        budget_limit: Number(current.budget_limit) || 0,
      });
    }
    this.exceptionDialogOpen.set(true);
  }

  onExceptionDialogClose(): void {
    this.exceptionDialogOpen.set(false);
  }

  onExceptionDialogSubmit(): void {
    if (this.exceptionDialogForm.invalid) {
      this.exceptionDialogForm.markAllAsTouched();
      return;
    }

    const value = this.exceptionDialogForm.getRawValue();
    this.exception.set({
      coverage_type: value.coverage_type,
      data_plan: value.data_plan,
      budget_limit: Number(value.budget_limit),
    });
    this.exceptionDialogOpen.set(false);
  }

  removeException(): void {
    this.exception.set(null);
  }

  getOptionLabel(options: SelectOption[], value: string | undefined): string {
    if (!value) {
      return '';
    }
    return options.find((option) => String(option.value) === String(value))?.label ?? value;
  }

  getCoverageLabel(value: string | undefined): string {
    return this.getOptionLabel(this.coverageTypeOptions(), value);
  }

  getDataPlanLabel(value: string | undefined): string {
    return this.getOptionLabel(this.dataPlanOptions(), value);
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

    const payload = buildUpdateEsimPolicyPayload(
      policyId,
      (this.bookingFareCard?.getFormValue() ?? null) as unknown as EsimBookingFareFormValue | null,
      (this.bookingRulesCard?.getFormValue() ?? null) as unknown as EsimBookingRulesFormValue | null,
      (this.budgetPaymentCard?.getFormValue() ?? null) as unknown as EsimBudgetFormValue | null,
      (this.approvalWalletCard?.getFormValue() ?? null) as unknown as EsimApprovalFormValue | null,
      this.exception(),
      this.metadataStore.metadata()?.budget_units ?? [],
    );

    this.travelPolicyFacade
      .updateEsimPolicy(policyId, payload)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((data) => {
        if (!data) {
          return;
        }

        if (this.state.mode() === 'create') {
          this.state.lockNavPath('esim');
          this.policyRouter.goToCreateTravelSection('excursion');
          return;
        }

        this.state.setPolicyId(data.id);
      });
  }
}
