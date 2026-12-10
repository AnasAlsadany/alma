import { Component, DestroyRef, inject, input, effect } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, FormGroup } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';

import { ToggleInputComponent } from 'shared/components/inputs/toggle-input/toggle-input.component';
import { SelectInputComponent } from 'shared/components/inputs/select-input/select-input.component';
import { CheckboxInputComponent } from 'shared/components/inputs/checkbox-input/checkbox-input.component';

import { PolicyMetadataStore } from '../../../services/state';
import {
  applyPolicyFormEnabledState,
  setupPolicyFormEnabledSync,
} from '../../../services/utils';

@Component({
  selector: 'app-approval-wallet-card',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    TranslateModule,
    ToggleInputComponent,
    SelectInputComponent,
    CheckboxInputComponent,
  ],
  templateUrl: './approval-wallet-card.component.html',
  styleUrl: './approval-wallet-card.component.css',
})
export class ApprovalWalletCardComponent {
  private readonly fb = inject(FormBuilder);
  private readonly destroyRef = inject(DestroyRef);
  private readonly metadataStore = inject(PolicyMetadataStore);

  readonly showOutOfPolicyPayment = input<boolean>(false);
  readonly outOfPolicyPaymentDescKey = input<string>(
    'ADD_TRAVEL_POLICY_LAYOUT.FLIGHT.OUT_OF_POLICY_PAYMENT_DESC',
  );
  readonly preset = input<unknown>(null);

  readonly approvalOptions = this.metadataStore.inPolicyApprovalSelectOptions;
  readonly outOfPolicyApprovalOptions = this.metadataStore.outOfPolicyApprovalSelectOptions;
  readonly walletOptions = this.metadataStore.walletScopeSelectOptions;

  readonly form: FormGroup = this.fb.nonNullable.group({
    enabled: [true],
    in_policy: [''],
    out_of_policy: [''],
    wallet_allowed: [''],
    out_of_policy_payment_staff: [false],
    out_of_policy_payment_corporate: [false],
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
    this.form.patchValue({
      enabled: true,
      in_policy: String(data['in_policy'] ?? ''),
      out_of_policy: String(data['out_of_policy'] ?? ''),
      wallet_allowed: String(data['wallet_allowed'] ?? ''),
      out_of_policy_payment_staff: patchPolicyBoolean(
        data['out_of_policy_payment_staff'] ?? data['out_of_policy_staff'],
      ),
      out_of_policy_payment_corporate: patchPolicyBoolean(
        data['out_of_policy_payment_corporate'] ?? data['out_of_policy_corporate'],
      ),
    });
    applyPolicyFormEnabledState(this.form);
  });

  getFormValue(): Record<string, unknown> {
    return this.form.getRawValue();
  }
}

function patchPolicyBoolean(value: unknown, fallback = false): boolean {
  if (value === undefined || value === null) {
    return fallback;
  }
  if (typeof value === 'boolean') {
    return value;
  }
  if (typeof value === 'number') {
    return value !== 0;
  }
  if (typeof value === 'string') {
    const normalized = value.trim().toLowerCase();
    if (normalized === 'true' || normalized === '1') {
      return true;
    }
    if (normalized === 'false' || normalized === '0' || normalized === '') {
      return false;
    }
  }
  return Boolean(value);
}
