import { Component, ChangeDetectionStrategy, DestroyRef, inject, input, effect } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';

import { SelectInputComponent } from 'shared/components/inputs/select-input/select-input.component';
import { ToggleInputComponent } from 'shared/components/inputs/toggle-input/toggle-input.component';

import type { AllowBudgetClassDetail } from '../../../services/models/travel-policy-form.model';
import { PolicyMetadataStore } from '../../../services/state';
import { applyPolicyFormEnabledState, setupPolicyFormEnabledSync } from '../../../services/utils';

@Component({
  selector: 'app-allow-budget-class-card',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ReactiveFormsModule,
    TranslateModule,
    SelectInputComponent,
    ToggleInputComponent,
  ],
  templateUrl: './allow-budget-class-card.component.html',
  styleUrl: './allow-budget-class-card.component.css',
})
export class AllowBudgetClassCardComponent {
  private readonly fb = inject(FormBuilder);
  private readonly destroyRef = inject(DestroyRef);
  private readonly metadataStore = inject(PolicyMetadataStore);

  readonly preset = input<AllowBudgetClassDetail | null>(null);
  readonly classOptions = this.metadataStore.fareClassSelectOptions;

  readonly form: FormGroup = this.fb.nonNullable.group({
    enabled: [true],
    allow_budget_hours: [0, [Validators.min(0)]],
    allow_budget_amount: [0, [Validators.min(0)]],
    allow_class_hours: [0, [Validators.min(0)]],
    allow_class_value: [''],
  });

  constructor() {
    setupPolicyFormEnabledSync(this.form, this.destroyRef);
  }

  private readonly patchOnPreset = effect(() => {
    const value = this.preset();
    if (value) {
      this.form.patchValue(
        {
          enabled: value.enabled,
          allow_budget_hours: value.allow_budget_hours,
          allow_budget_amount: value.allow_budget_amount,
          allow_class_hours: value.allow_class_hours,
          allow_class_value: value.allow_class_value,
        },
        { emitEvent: false },
      );
    } else {
      this.form.patchValue(
        {
          allow_budget_hours: 0,
          allow_budget_amount: 0,
          allow_class_hours: 0,
          allow_class_value: '',
        },
        { emitEvent: false },
      );
    }
    applyPolicyFormEnabledState(this.form);
  });

  getFormValue(): Record<string, unknown> {
    return this.form.getRawValue();
  }
}
