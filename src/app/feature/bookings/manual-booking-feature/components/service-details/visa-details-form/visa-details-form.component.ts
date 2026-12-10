import {
  Component,
  Input,
  effect,
  inject,
  Injector,
  OnDestroy,
  OnInit,
  runInInjectionContext,
} from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { Subscription } from 'rxjs';
import { InputTextComponent } from 'src/app/shared/components/inputs/input-text/input-text.component';
import { SelectInputComponent } from 'src/app/shared/components/inputs/select-input/select-input.component';
import { CustomDatePickerComponent } from 'src/app/shared/components/inputs/custom-date-picker/custom-date-picker.component';
import { ManualBookingWizardFacade } from '../../../services/state/manual-booking-wizard.facade';
import type {
  OfflineLookupItem,
  OfflineVisaReference,
  OfflineVisaValueLabel,
} from '../../../services/models/offline-bookings.model';
import { lookupToSelectOptions } from '../../../utils/mappers/offline-booking-payload.mapper';

const DEFAULT_VISA_TYPE_OPTIONS: OfflineVisaValueLabel[] = [
  { value: 'tourist', label: 'Tourist Visa' },
  { value: 'work', label: 'Work Visa' },
];

@Component({
  selector: 'app-visa-details-form',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    TranslateModule,
    InputTextComponent,
    SelectInputComponent,
    CustomDatePickerComponent,
  ],
  templateUrl: './visa-details-form.component.html',
})
export class VisaDetailsFormComponent implements OnInit, OnDestroy {
  private readonly facade = inject(ManualBookingWizardFacade);
  private readonly translate = inject(TranslateService);
  private readonly injector = inject(Injector);
  private readonly subscriptions = new Subscription();

  @Input({ required: true }) formGroup!: FormGroup;
  @Input() showError!: (name: string) => boolean;

  get ref(): OfflineVisaReference | null {
    return this.facade.serviceReference() as OfflineVisaReference | null;
  }

  get destinationsList(): OfflineLookupItem[] {
    return this.ref?.destinations ?? this.ref?.visa_destinations ?? [];
  }

  get plansList(): OfflineLookupItem[] {
    const allPlans = this.ref?.plans ?? this.ref?.visa_plans ?? [];
    const destinationId = this.formGroup?.get('destination_id')?.value;
    if (destinationId == null || destinationId === '') {
      return allPlans;
    }

    const filtered = allPlans.filter(
      (plan) =>
        plan.destination_id == null ||
        String(plan.destination_id) === String(destinationId),
    );
    return filtered.length > 0 ? filtered : allPlans;
  }

  get destinationOptions() {
    return lookupToSelectOptions(this.destinationsList);
  }

  get planOptions() {
    return lookupToSelectOptions(this.plansList);
  }

  get hasDestinationOptions(): boolean {
    return this.destinationOptions.length > 0;
  }

  get hasPlanOptions(): boolean {
    return this.planOptions.length > 0;
  }

  get visaTypeOptions() {
    const fromRef = this.normalizeValueLabelOptions(this.ref?.visa_types);
    if (fromRef.length > 0) {
      return fromRef;
    }
    return DEFAULT_VISA_TYPE_OPTIONS;
  }

  get entryTypeOptions() {
    const fromRef = this.normalizeValueLabelOptions(this.ref?.entry_types);
    if (fromRef.length > 0) {
      return fromRef.map((option) => ({
        value: option.value,
        label: this.entryTypeLabel(option.value, option.label),
      }));
    }
    return [
      { value: 'single', label: this.entryTypeLabel('single') },
      { value: 'multi', label: this.entryTypeLabel('multi') },
    ];
  }

  ngOnInit(): void {
    const destinationControl = this.formGroup.get('destination_id');
    const planControl = this.formGroup.get('visa_plan_id');
    if (!destinationControl || !planControl) {
      return;
    }

    this.subscriptions.add(
      destinationControl.valueChanges.subscribe((destinationId) => {
        this.onDestinationChanged(destinationId);
      }),
    );

    this.subscriptions.add(
      planControl.valueChanges.subscribe((planId) => {
        this.syncFromSelectedPlan(planId);
      }),
    );

    this.syncFromSelectedDestination(destinationControl.value);
    this.syncFromSelectedPlan(planControl.value);

    runInInjectionContext(this.injector, () => {
      effect(() => {
        this.facade.serviceReference();
        this.syncFromSelectedDestination(destinationControl.value);
        this.syncFromSelectedPlan(planControl.value);
      });
    });
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }

  onDestinationSelected(destinationId: unknown): void {
    this.onDestinationChanged(destinationId);
  }

  onPlanSelected(planId: unknown): void {
    this.syncFromSelectedPlan(planId);
  }

  private entryTypeLabel(value: string, fallbackLabel?: string): string {
    if (value === 'single') {
      return this.translate.instant('HOME_SEARCH.VISAS.SINGLE_ENTRY');
    }
    if (value === 'multi') {
      return this.translate.instant('HOME_SEARCH.VISAS.MULTI_ENTRY');
    }
    return fallbackLabel?.trim() || value;
  }

  private normalizeValueLabelOptions(
    values: Array<string | OfflineVisaValueLabel> | null | undefined,
  ): OfflineVisaValueLabel[] {
    if (!values?.length) {
      return [];
    }

    return values
      .map((item) => {
        if (typeof item === 'string') {
          const value = item.trim();
          return value ? { value, label: value } : null;
        }

        const value = String(item?.value ?? '').trim();
        if (!value) {
          return null;
        }

        const label = String(item?.label ?? value).trim() || value;
        return { value, label };
      })
      .filter((item): item is OfflineVisaValueLabel => item != null);
  }

  private onDestinationChanged(destinationId: unknown): void {
    this.syncFromSelectedDestination(destinationId);

    const planControl = this.formGroup.get('visa_plan_id');
    if (!planControl) {
      return;
    }

    const currentPlanId = planControl.value;
    const stillValid = this.plansList.some(
      (plan) => String(plan.id) === String(currentPlanId),
    );
    if (!stillValid) {
      planControl.setValue(null, { emitEvent: false });
    }
  }

  private syncFromSelectedDestination(destinationId: unknown): void {
    if (destinationId == null || destinationId === '') {
      return;
    }

    const selected = this.destinationsList.find(
      (item) => String(item.id) === String(destinationId),
    );
    if (!selected) {
      return;
    }

    const patch: Record<string, unknown> = {};
    if (selected.visa_type && !this.formGroup.get('visa_type')?.value) {
      patch['visa_type'] = selected.visa_type;
    }
    if (selected.entry_type && !this.formGroup.get('entry_type')?.value) {
      patch['entry_type'] = selected.entry_type;
    }

    if (Object.keys(patch).length > 0) {
      this.formGroup.patchValue(patch, { emitEvent: false });
    }
  }

  private syncFromSelectedPlan(planId: unknown): void {
    if (planId == null || planId === '') {
      return;
    }

    const selected = this.plansList.find(
      (item) => String(item.id) === String(planId),
    );
    if (!selected) {
      return;
    }

    const patch: Record<string, unknown> = {};
    if (selected.visa_type) {
      patch['visa_type'] = selected.visa_type;
    }
    if (selected.entry_type) {
      patch['entry_type'] = selected.entry_type;
    }
    if (
      selected.destination_id != null &&
      this.formGroup.get('destination_id')?.value == null
    ) {
      patch['destination_id'] = selected.destination_id;
    }

    if (Object.keys(patch).length > 0) {
      this.formGroup.patchValue(patch, { emitEvent: false });
    }
  }
}
