import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ViewChild,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
} from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';

import { CustomBtnComponent } from 'shared/components/button/custom-btn/custom-btn.component';
import { InputTextComponent } from 'shared/components/inputs/input-text/input-text.component';
import { ToggleInputComponent } from 'shared/components/inputs/toggle-input/toggle-input.component';

import { DialogComponent } from 'src/app/feature/booking-trip/shared/ui/dialog/dialog.component';

import {
  ApprovalWalletCardComponent,
  BookingFareCardComponent,
  BookingRulesCardComponent,
  BudgetPaymentCardComponent,
  PolicyExceptionFormComponent,
  SectorsPolicyCardComponent,
} from '../../components';
import { AddTravelPolicyStateService } from '../../add-travel-policy-state.service';
import {
  PolicyMetadataStore,
  TravelPolicyFacade,
} from '../../../services/state';
import { TravelPolicyRouterService } from '../../../services';
import {
  buildTrainServiceData,
  buildUpdateTrainPolicyPayload,
  type FlightExceptionTabFormValue,
  type TrainApprovalWalletFormValue,
  type TrainBookingFareFormValue,
  type TrainBookingRulesFormValue,
  type TrainBudgetPaymentFormValue,
} from '../../../services/utils/mapper';
import type { FlightExceptionFormPreset } from '../../../services/utils';

@Component({
  selector: 'app-train-travel-policy',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ReactiveFormsModule,
    TranslateModule,
    CustomBtnComponent,
    InputTextComponent,
    ToggleInputComponent,
    BookingFareCardComponent,
    BookingRulesCardComponent,
    BudgetPaymentCardComponent,
    ApprovalWalletCardComponent,
    SectorsPolicyCardComponent,
    DialogComponent,
    PolicyExceptionFormComponent,
  ],
  templateUrl: './train-travel-policy.component.html',
  styleUrl: './train-travel-policy.component.css',
})
export class TrainTravelPolicyComponent {
  private readonly destroyRef = inject(DestroyRef);
  private readonly fb = inject(FormBuilder);
  private readonly metadataStore = inject(PolicyMetadataStore);
  private readonly policyRouter = inject(TravelPolicyRouterService);
  protected readonly state = inject(AddTravelPolicyStateService);
  protected readonly travelPolicyFacade = inject(TravelPolicyFacade);

  @ViewChild(BookingFareCardComponent) private bookingFareCard?: BookingFareCardComponent;
  @ViewChild(BookingRulesCardComponent) private bookingRulesCard?: BookingRulesCardComponent;
  @ViewChild(BudgetPaymentCardComponent) private budgetPaymentCard?: BudgetPaymentCardComponent;
  @ViewChild(ApprovalWalletCardComponent) private approvalWalletCard?: ApprovalWalletCardComponent;
  @ViewChild(SectorsPolicyCardComponent) private sectorsPolicyCard?: SectorsPolicyCardComponent;
  @ViewChild(PolicyExceptionFormComponent) private exceptionForm?: PolicyExceptionFormComponent;

  readonly saving = this.travelPolicyFacade.saving;

  readonly form: FormGroup = this.fb.nonNullable.group({
    refundabilityEnabled: [true],
    refundabilityDays: [''],
  });

  readonly exceptions = signal<FlightExceptionTabFormValue[]>([]);

  readonly exceptionDialogOpen = signal(false);
  readonly editingIndex = signal<number | null>(null);

  protected readonly editingPreset = computed<FlightExceptionFormPreset | null>(() => {
    const index = this.editingIndex();
    if (index === null) {
      return null;
    }
    const entry = this.exceptions()[index];
    return entry ? exceptionFormValueToPreset(entry) : null;
  });

  protected readonly scopePreset = computed(() => this.state.getTrainScopePreset() ?? null);

  private patchedForServiceId: number | null = null;

  constructor() {
    effect(() => {
      const service = this.state.getService('train');
      const serviceId = service?.id ?? null;
      if (serviceId === this.patchedForServiceId) {
        return;
      }
      this.patchedForServiceId = serviceId;

      const presets = this.state.getTrainExceptionPresets();
      this.exceptions.set(presets.map((preset) => exceptionPresetToFormValue(preset)));
    });

    effect(() => {
      const id = this.state.policyId();
      if (id) {
        this.travelPolicyFacade.setPolicyId(id);
      }
    });
  }

  onAddException(): void {
    this.editingIndex.set(null);
    this.exceptionDialogOpen.set(true);
  }

  onEditException(index: number): void {
    this.editingIndex.set(index);
    this.exceptionDialogOpen.set(true);
  }

  onRemoveException(index: number): void {
    this.exceptions.update((list) => list.filter((_, i) => i !== index));
  }

  onExceptionDialogClose(): void {
    this.exceptionDialogOpen.set(false);
    this.editingIndex.set(null);
  }

  onExceptionDialogSave(): void {
    const value = this.exceptionForm?.getFormValue() ?? null;
    if (!value) {
      this.onExceptionDialogClose();
      return;
    }

    const index = this.editingIndex();
    this.exceptions.update((list) => {
      if (index === null) {
        return [...list, value];
      }
      return list.map((item, i) => (i === index ? value : item));
    });

    this.onExceptionDialogClose();
  }

  exceptionRouteCount(entry: FlightExceptionTabFormValue): number {
    return (entry.routes ?? []).filter(
      (route) => Number(route.from_id) > 0 && Number(route.to_id) > 0,
    ).length;
  }

  exceptionAllowBudgetSummary(entry: FlightExceptionTabFormValue): string | null {
    const allow = entry.allowBudgetClass;
    if (!allow?.enabled) {
      return null;
    }
    const amount = Number(allow.allow_budget_amount ?? 0);
    const hours = Number(allow.allow_budget_hours ?? 0);
    if (!amount && !hours) {
      return null;
    }
    return `SAR ${amount} / ${hours}h`;
  }

  exceptionAllowClassSummary(entry: FlightExceptionTabFormValue): string | null {
    const allow = entry.allowBudgetClass;
    if (!allow?.enabled) {
      return null;
    }
    const klass = (allow.allow_class_value ?? '').trim();
    const hours = Number(allow.allow_class_hours ?? 0);
    if (!klass && !hours) {
      return null;
    }
    return klass ? `${klass} / ${hours}h` : `${hours}h`;
  }

  onCancel(): void {
    this.policyRouter.goToList();
  }

  onSave(): void {
    const policyId = this.state.policyId() ?? this.travelPolicyFacade.policyId();
    if (!policyId) {
      return;
    }

    this.travelPolicyFacade.clearError();

    const sectorsPolicy = this.state.isLTA()
      ? (this.sectorsPolicyCard?.getFormValue() ?? null)
      : null;

    const serviceData = buildTrainServiceData({
      bookingFare: (this.bookingFareCard?.getFormValue() ?? null) as TrainBookingFareFormValue | null,
      bookingRules: (this.bookingRulesCard?.getFormValue() ?? null) as TrainBookingRulesFormValue | null,
      budgetPayment: (this.budgetPaymentCard?.getFormValue() ?? null) as TrainBudgetPaymentFormValue | null,
      approvalWallet: (this.approvalWalletCard?.getFormValue() ?? null) as TrainApprovalWalletFormValue | null,
      sectorsPolicy,
      exceptions: this.exceptions(),
      budgetUnits: this.metadataStore.metadata()?.budget_units ?? [],
    });

    const headerName = this.state.policyDetail()?.name ?? '';
    const payload = buildUpdateTrainPolicyPayload(
      policyId,
      { name: headerName, business_type: '' },
      serviceData,
    );

    this.travelPolicyFacade
      .updateTrainPolicy(policyId, payload)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((data) => {
        if (!data) {
          return;
        }

        if (this.state.mode() === 'create') {
          this.state.lockNavPath('train');
          this.policyRouter.goToCreateTravelSection('cruise');
          return;
        }

        this.state.setPolicyId(data.id);
      });
  }
}

function exceptionFormValueToPreset(value: FlightExceptionTabFormValue): FlightExceptionFormPreset {
  return {
    enabled: value.enabled !== false,
    routes: (value.routes ?? [])
      .map((route) => ({
        from_id: Number(route.from_id) || 0,
        to_id: Number(route.to_id) || 0,
        budget: Number(route.budget ?? 0) || 0,
        trip: String(route.trip ?? 'one_way'),
      }))
      .filter((route) => route.from_id > 0 && route.to_id > 0),
    allowBudgetClass: value.allowBudgetClass
      ? {
          enabled: value.allowBudgetClass.enabled,
          allow_budget_hours: Number(value.allowBudgetClass.allow_budget_hours ?? 0),
          allow_budget_amount: Number(value.allowBudgetClass.allow_budget_amount ?? 0),
          allow_class_hours: Number(value.allowBudgetClass.allow_class_hours ?? 0),
          allow_class_value: String(value.allowBudgetClass.allow_class_value ?? ''),
        }
      : null,
  };
}

function exceptionPresetToFormValue(preset: FlightExceptionFormPreset): FlightExceptionTabFormValue {
  return {
    enabled: preset.enabled,
    routes: preset.routes.map((route) => ({
      from_id: route.from_id,
      to_id: route.to_id,
      budget: route.budget,
      trip: route.trip,
    })),
    allowBudgetClass: preset.allowBudgetClass
      ? {
          enabled: preset.allowBudgetClass.enabled,
          allow_budget_hours: preset.allowBudgetClass.allow_budget_hours,
          allow_budget_amount: preset.allowBudgetClass.allow_budget_amount,
          allow_class_hours: preset.allowBudgetClass.allow_class_hours,
          allow_class_value: preset.allowBudgetClass.allow_class_value,
        }
      : null,
  };
}
