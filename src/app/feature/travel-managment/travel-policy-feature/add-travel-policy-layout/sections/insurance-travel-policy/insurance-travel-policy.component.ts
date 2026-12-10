import { Component, DestroyRef, inject, ViewChild, computed, effect } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ReactiveFormsModule, FormBuilder, FormGroup } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';

import { CustomBtnComponent } from 'shared/components/button/custom-btn/custom-btn.component';
import { ToggleInputComponent } from 'shared/components/inputs/toggle-input/toggle-input.component';
import { SelectInputComponent } from 'shared/components/inputs/select-input/select-input.component';
import { InputTextComponent } from 'shared/components/inputs/input-text/input-text.component';
import { ApprovalWalletCardComponent } from '../../components';
import { AddTravelPolicyStateService } from '../../add-travel-policy-state.service';
import { PolicyMetadataStore, TravelPolicyFacade } from '../../../services/state';
import { TravelPolicyRouterService } from '../../../services';
import {
  buildUpdateInsurancePolicyPayload,
  mapInsuranceApprovalPreset,
  type InsuranceApprovalFormValue,
  type InsuranceBookingRulesFormValue,
  type InsuranceExceptionFormValue,
  type InsuranceRequirementsFormValue,
  type SelectOption,
} from '../../../services/utils';

@Component({
  selector: 'app-insurance-travel-policy',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    TranslateModule,
    CustomBtnComponent,
    ToggleInputComponent,
    SelectInputComponent,
    InputTextComponent,
    ApprovalWalletCardComponent,
  ],
  templateUrl: './insurance-travel-policy.component.html',
  styleUrl: './insurance-travel-policy.component.css',
})
export class InsuranceTravelPolicyComponent {
  private readonly fb = inject(FormBuilder);
  private readonly destroyRef = inject(DestroyRef);
  private readonly metadataStore = inject(PolicyMetadataStore);
  private readonly travelPolicyFacade = inject(TravelPolicyFacade);
  private readonly policyRouter = inject(TravelPolicyRouterService);
  protected readonly state = inject(AddTravelPolicyStateService);

  @ViewChild(ApprovalWalletCardComponent) approvalWalletCard!: ApprovalWalletCardComponent;

  readonly saving = this.travelPolicyFacade.saving;

  readonly travelInsuranceOptions = this.metadataStore.insuranceModeSelectOptions;
  readonly insuranceTypeOptions = this.metadataStore.insuranceFamilyTypeSelectOptions;
  readonly exceptionRequestOptions = this.metadataStore.insuranceExceptionRequestSelectOptions;

  readonly insuranceService = computed(() => this.state.getService('insurance'));

  readonly insuranceRule = computed(() => this.insuranceService()?.insurance_rule ?? null);

  readonly providerOptions = computed(() => this.buildProviderOptions());

  readonly approvalPreset = computed(() => mapInsuranceApprovalPreset(this.insuranceRule()));

  form: FormGroup;

  constructor() {
    this.form = this.fb.group({
      requirementsEnabled: [true],
      travel_insurance: [''],
      insurance_type: [''],
      insurance_providers: [[] as string[]],
      bookingRulesEnabled: [true],
      insurance_purchase_window: [''],
      exceptionEnabled: [true],
      exception_request_allowed: [''],
    });

    this.setupSectionEnabledSync();
    this.setupPatchFromApi();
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

    const raw = this.form.getRawValue();
    const approvalRaw = this.approvalWalletCard?.getFormValue() ?? null;

    const payload = buildUpdateInsurancePolicyPayload(
      policyId,
      {
        enabled: raw.requirementsEnabled,
        travel_insurance: raw.travel_insurance,
        insurance_type: raw.insurance_type,
        insurance_providers: raw.insurance_providers,
      },
      {
        enabled: raw.bookingRulesEnabled,
        insurance_purchase_window: raw.insurance_purchase_window,
      },
      {
        enabled: raw.exceptionEnabled,
        exception_request_allowed: raw.exception_request_allowed,
      },
      (approvalRaw as unknown as InsuranceApprovalFormValue | null),
    );

    this.travelPolicyFacade
      .updateInsurancePolicy(policyId, payload)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((data) => {
        if (!data) {
          return;
        }

        if (this.state.mode() === 'create') {
          this.state.lockNavPath('insurance');
          this.policyRouter.goToCreateTravelSection('holiday-packages');
          return;
        }

        this.state.setPolicyId(data.id);
      });
  }

  private setupPatchFromApi(): void {
    effect(() => {
      const rule = this.insuranceRule();
      const providers =
        this.insuranceService()?.insurance_providers?.map((p) => p.provider) ?? [];

      if (!rule) {
        return;
      }

      this.form.patchValue({
        requirementsEnabled: true,
        travel_insurance: rule.travel_insurance,
        insurance_type: rule.insurance_type,
        insurance_providers: providers,
        bookingRulesEnabled: rule.insurance_purchase_window > 0,
        insurance_purchase_window: String(rule.insurance_purchase_window ?? ''),
        exceptionEnabled: !!rule.exception_request_allowed,
        exception_request_allowed: rule.exception_request_allowed,
      });
      this.applyAllSectionEnabledStates();
    });
  }

  private buildProviderOptions(): SelectOption[] {
    const providers = this.insuranceService()?.insurance_providers ?? [];
    const seen = new Set<string>();

    if (providers.length === 0) {
      return [
        { value: 'Provider A', label: 'Provider A' },
        { value: 'Provider B', label: 'Provider B' },
        { value: 'Provider C', label: 'Provider C' },
      ];
    }
    return providers
      .map((p) => p.provider)
      .filter((name) => {
        if (!name || seen.has(name)) {
          return false;
        }
        seen.add(name);
        return true;
      })
      .map((name) => ({ value: name, label: name }));
  }

  private setupSectionEnabledSync(): void {
    const sections: { enabledKey: string; fields: string[] }[] = [
      {
        enabledKey: 'requirementsEnabled',
        fields: ['travel_insurance', 'insurance_type', 'insurance_providers'],
      },
      { enabledKey: 'bookingRulesEnabled', fields: ['insurance_purchase_window'] },
      { enabledKey: 'exceptionEnabled', fields: ['exception_request_allowed'] },
    ];

    const apply = () => this.applyAllSectionEnabledStates();

    apply();

    for (const { enabledKey } of sections) {
      this.form
        .get(enabledKey)
        ?.valueChanges.pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe(() => apply());
    }
  }

  private applyAllSectionEnabledStates(): void {
    const sections: { enabledKey: string; fields: string[] }[] = [
      {
        enabledKey: 'requirementsEnabled',
        fields: ['travel_insurance', 'insurance_type', 'insurance_providers'],
      },
      { enabledKey: 'bookingRulesEnabled', fields: ['insurance_purchase_window'] },
      { enabledKey: 'exceptionEnabled', fields: ['exception_request_allowed'] },
    ];

    for (const { enabledKey, fields } of sections) {
      const enabled = !!this.form.get(enabledKey)?.value;

      for (const field of fields) {
        const control = this.form.get(field);
        if (!control) {
          continue;
        }

        if (enabled) {
          control.enable({ emitEvent: false });
        } else {
          control.disable({ emitEvent: false });
        }
      }
    }
  }
}
