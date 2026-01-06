import { Component, Input, OnChanges, SimpleChanges, ChangeDetectionStrategy } from '@angular/core';
import { SelectInputComponent, SelectOption } from '../../../../../../shared/components/inputs/select-input/select-input.component';
import { InputTextComponent } from '../../../../../../shared/components/inputs/input-text/input-text.component';
import { TextareaInputComponent } from '../../../../../../shared/components/inputs/textarea-input/textarea-input.component';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-payment-type',
  standalone: true,
  imports: [
    CommonModule,
    TranslateModule,
    SelectInputComponent,
    InputTextComponent,
    TextareaInputComponent,
    ReactiveFormsModule,
  ],
  templateUrl: './payment-type.component.html',
  styleUrls: ['../../add-client.component.css', './payment-type.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PaymentTypeComponent implements OnChanges {
  @Input() form!: FormGroup;
  @Input() submitted: boolean = false;

  ngOnChanges(changes: SimpleChanges): void {
    // Ensure form is properly initialized
    if (changes['form'] && !this.form) {
      // Form validation handled by parent component
    }
  }

  bookingTypeOptions: SelectOption[] = [
    { value: 'all', label: 'All' },
    { value: 'flight', label: 'Flight' },
    { value: 'hotel', label: 'Hotel' },
    { value: 'car', label: 'Car' },
    { value: 'train', label: 'Train' },
  ];

  serviceTypeOptions: SelectOption[] = [
    { value: 'all', label: 'All' },
    { value: 'domestic', label: 'Domestic' },
    { value: 'international', label: 'International' },
  ];

  paymentFormOptions: SelectOption[] = [
    { value: 'credit', label: 'Credit' },
    { value: 'debit', label: 'Debit' },
    { value: 'cash', label: 'Cash' },
    { value: 'bank_transfer', label: 'Bank Transfer' },
  ];

  // Helper methods for form validation
  isFieldInvalid(fieldName: string): boolean {
    if (!this.form) return false;
    const field = this.form.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched || this.submitted));
  }

  getFieldError(fieldName: string): string {
    if (!this.form) return '';
    const field = this.form.get(fieldName);
    if (field && field.errors && (field.dirty || field.touched || this.submitted)) {
      if (field.errors['required']) {
        return 'FIELD_REQUIRED';
      }
      if (field.errors['email']) {
        return 'INVALID_EMAIL';
      }
      if (field.errors['min']) {
        const minValue = field.errors['min'].min;
        return `MIN_VALUE_ERROR`; // يمكن إضافة القيمة في رسالة الخطأ لاحقاً
      }
      if (field.errors['minlength']) {
        return 'MIN_LENGTH_ERROR';
      }
      if (field.errors['maxlength']) {
        return 'MAX_LENGTH_ERROR';
      }
      if (field.errors['pattern']) {
        return 'INVALID_FORMAT';
      }
    }
    return '';
  }
}
