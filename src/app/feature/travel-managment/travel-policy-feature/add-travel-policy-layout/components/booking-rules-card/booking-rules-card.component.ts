import { Component, DestroyRef, inject, input, effect } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';

import { ToggleInputComponent } from 'shared/components/inputs/toggle-input/toggle-input.component';
import { InputTextComponent } from 'shared/components/inputs/input-text/input-text.component';

import {
  applyPolicyFormEnabledState,
  setupPolicyFormEnabledSync,
} from '../../../services/utils';

@Component({
  selector: 'app-booking-rules-card',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    TranslateModule,
    ToggleInputComponent,
    InputTextComponent,
  ],
  templateUrl: './booking-rules-card.component.html',
  styleUrl: './booking-rules-card.component.css',
})
export class BookingRulesCardComponent {
  private readonly fb = inject(FormBuilder);
  private readonly destroyRef = inject(DestroyRef);

  readonly advanceBookingDaysDescKey = input<string>(
    'ADD_TRAVEL_POLICY_LAYOUT.FLIGHT.ADVANCE_BOOKING_DAYS_DESC',
  );

  readonly preset = input<unknown>(null);

  readonly form: FormGroup = this.fb.nonNullable.group({
    enabled: [true],
    advanced_booking_days: ['', Validators.required],
  });

  constructor() {
    setupPolicyFormEnabledSync(this.form, this.destroyRef);
  }

  private readonly patchOnPreset = effect(() => {
    const block = this.preset();
    if (!block || typeof block !== 'object') {
      return;
    }

    const data = block as Record<string, unknown>;
    const days = data['advanced_booking_days'];
    this.form.patchValue({
      enabled: true,
      advanced_booking_days: days != null ? String(days) : '',
    });
    applyPolicyFormEnabledState(this.form);
  });

  getFormValue(): Record<string, unknown> {
    return this.form.getRawValue();
  }
}
