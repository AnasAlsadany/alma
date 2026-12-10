import { Component, Input, Output, EventEmitter, OnInit, inject, ChangeDetectorRef, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { InputTextComponent } from 'shared/components/inputs/input-text/input-text.component';
import { SelectInputComponent, SelectOption } from 'shared/components/inputs/select-input/select-input.component';
import { RadioInputComponent } from 'shared/components/inputs/radio-input/radio-input.component';
import { CheckboxInputComponent } from 'shared/components/inputs/checkbox-input/checkbox-input.component';
import { CustomBtnComponent } from 'shared/components/button/custom-btn/custom-btn.component';

@Component({
  selector: 'app-add-credit-card',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    TranslateModule,
    InputTextComponent,
    SelectInputComponent,
    RadioInputComponent,
    CheckboxInputComponent,
    CustomBtnComponent
  ],
  templateUrl: './add-credit-card.component.html',
  styleUrl: './add-credit-card.component.css'
})
export class AddCreditCardComponent implements OnInit {
  @Input() open: boolean = false;
  @Output() close = new EventEmitter<void>();
  @Output() save = new EventEmitter<any>();

  private fb = inject(FormBuilder);
  private cdr = inject(ChangeDetectorRef);

  cardForm!: FormGroup;
  isSubmitting = signal(false);
  setAsDefault = signal(false);

  cardTypeOptions: SelectOption[] = [
    { value: 'visa', label: 'VISA' },
    { value: 'mastercard', label: 'Mastercard' },
    { value: 'amex', label: 'American Express' },
  ];

  cardCategoryOptions: Array<{ value: string | number; label: string }> = [
    { value: 'company', label: 'Company Card' },
    { value: 'cta', label: 'CTA Card' },
  ];

  monthOptions: SelectOption[] = Array.from({ length: 12 }, (_, i) => {
    const month = String(i + 1).padStart(2, '0');
    return { value: month, label: month };
  });

  yearOptions: SelectOption[] = Array.from({ length: 20 }, (_, i) => {
    const year = String(new Date().getFullYear() + i);
    return { value: year, label: year };
  });

  ngOnInit(): void {
    this.createForm();
  }

  createForm(): void {
    this.cardForm = this.fb.group({
      cardCategory: ['company', [Validators.required]],
      proxyName: ['', [Validators.required]],
      cardNumber: ['', [Validators.required, Validators.pattern(/^\d{13,19}$/)]],
      expiryMonth: ['', [Validators.required]],
      expiryYear: ['', [Validators.required]],
      cardType: ['', [Validators.required]],
      consent: [false, [Validators.requiredTrue]],
    });
  }

  onClose(): void {
    this.cardForm.reset({
      cardCategory: 'company',
      consent: false,
    });
    this.setAsDefault.set(false);
    this.close.emit();
  }

  onBackdropClick(): void {
    this.onClose();
  }

  onSubmit(): void {
    if (this.cardForm.valid && !this.isSubmitting()) {
      this.isSubmitting.set(true);
      const formValue = {
        ...this.cardForm.value,
        setAsDefault: this.setAsDefault(),
      };
      this.save.emit(formValue);
      this.isSubmitting.set(false);
      this.cdr.markForCheck();
    }
  }

  getFieldError(fieldName: string): string {
    const field = this.cardForm.get(fieldName);
    if (field?.errors && field.touched) {
      if (field.errors['required']) {
        return `${fieldName} is required`;
      }
      if (field.errors['pattern']) {
        return 'Invalid format';
      }
      if (field.errors['requiredTrue']) {
        return 'Consent is required';
      }
    }
    return '';
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.cardForm.get(fieldName);
    return !!(field && field.invalid && field.touched);
  }

  get isFormValid(): boolean {
    return this.cardForm.valid;
  }
}
