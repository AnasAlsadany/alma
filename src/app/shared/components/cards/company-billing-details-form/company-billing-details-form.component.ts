import { CommonModule } from '@angular/common';
import { Component, effect, EventEmitter, input, Output } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { CheckboxInputComponent, InputTextComponent, TextareaInputComponent } from '../../inputs';
import {
  CompanyBillingFormValue,
  CompanyBillingPrefill,
} from './company-billing-details.model';

@Component({
  selector: 'app-company-billing-details-form',
  standalone: true,
  imports: [
    TranslateModule,
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    InputTextComponent,
    TextareaInputComponent,
    CheckboxInputComponent,
  ],
  templateUrl: './company-billing-details-form.component.html',
  styleUrl: './company-billing-details-form.component.css',
})
export class CompanyBillingDetailsFormComponent {
  readonly prefill = input<CompanyBillingPrefill | null>(null);

  @Output() submitEvent = new EventEmitter<void>();

  public form: FormGroup = new FormGroup({
    billingEntity: new FormControl(''),
    costCenter: new FormControl(''),
    reasonForTravel: new FormControl('', [Validators.required]),
    travelerRemarks: new FormControl(''),
    billToClient: new FormControl(false),
  });

  constructor() {
    this.form.get('billingEntity')?.disable({ emitEvent: false });
    this.form.get('costCenter')?.disable({ emitEvent: false });

    effect(() => {
      this.applyPrefill(this.prefill());
    });
  }

  getFormValue(): CompanyBillingFormValue {
    return this.form.getRawValue() as CompanyBillingFormValue;
  }

  onSubmit(): void {
    this.form.markAllAsTouched();

    if (this.form.valid) {
      this.submitEvent.emit();
    }
  }

  private applyPrefill(data: CompanyBillingPrefill | null): void {
    this.setPrefilledControl('billingEntity', data?.billingEntity);
    this.setPrefilledControl('costCenter', data?.costCenter);
  }

  private setPrefilledControl(controlName: 'billingEntity' | 'costCenter', value?: string): void {
    const control = this.form.get(controlName);
    if (!control) return;

    // API may return null for these read-only fields — show "-" instead of blank.
    control.setValue(value?.trim() || '-', { emitEvent: false });
    // Billing entity / cost center come from corporate profile — never editable.
    control.disable({ emitEvent: false });
  }
}
