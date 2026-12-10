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
import { TranslateModule } from '@ngx-translate/core';
import { Subscription } from 'rxjs';
import { InputTextComponent } from 'src/app/shared/components/inputs/input-text/input-text.component';
import { SelectInputComponent } from 'src/app/shared/components/inputs/select-input/select-input.component';
import { CustomDatePickerComponent } from 'src/app/shared/components/inputs/custom-date-picker/custom-date-picker.component';
import { ManualBookingWizardFacade } from '../../../services/state/manual-booking-wizard.facade';
import type {
  OfflineInsuranceReference,
  OfflineLookupItem,
} from '../../../services/models/offline-bookings.model';
import { lookupToSelectOptions } from '../../../utils/mappers/offline-booking-payload.mapper';

@Component({
  selector: 'app-insurance-details-form',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    TranslateModule,
    InputTextComponent,
    SelectInputComponent,
    CustomDatePickerComponent,
  ],
  templateUrl: './insurance-details-form.component.html',
})
export class InsuranceDetailsFormComponent implements OnInit, OnDestroy {
  private readonly facade = inject(ManualBookingWizardFacade);
  private readonly injector = inject(Injector);
  private readonly subscriptions = new Subscription();

  @Input({ required: true }) formGroup!: FormGroup;
  @Input() showError!: (name: string) => boolean;

  get ref(): OfflineInsuranceReference | null {
    return this.facade.serviceReference() as OfflineInsuranceReference | null;
  }

  get destinationsList(): OfflineLookupItem[] {
    return this.ref?.destinations ?? this.ref?.insurance_destinations ?? [];
  }

  get plansList(): OfflineLookupItem[] {
    const allPlans = this.ref?.plans ?? this.ref?.insurance_plans ?? [];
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

  ngOnInit(): void {
    const destinationControl = this.formGroup.get('destination_id');
    const planControl = this.formGroup.get('plan_id');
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

    this.syncFromSelectedPlan(planControl.value);

    runInInjectionContext(this.injector, () => {
      effect(() => {
        this.facade.serviceReference();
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

  private onDestinationChanged(_destinationId: unknown): void {
    const planControl = this.formGroup.get('plan_id');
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

    if (
      selected.destination_id != null &&
      this.formGroup.get('destination_id')?.value == null
    ) {
      this.formGroup.patchValue(
        { destination_id: selected.destination_id },
        { emitEvent: false },
      );
    }
  }
}
