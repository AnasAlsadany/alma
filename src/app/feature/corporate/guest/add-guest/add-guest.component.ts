import { Component, Input, Output, EventEmitter, ChangeDetectionStrategy, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';
import { TranslateModule } from '@ngx-translate/core';
import { InputTextComponent } from '../../../../shared/components/inputs/input-text/input-text.component';
import { PhoneInputComponent } from '../../../../shared/components/inputs/phone-input/phone-input.component';
import { CustomDatePickerComponent } from '../../../../shared/components/inputs/custom-date-picker/custom-date-picker.component';
import { TextareaInputComponent } from '../../../../shared/components/inputs/textarea-input/textarea-input.component';
import { CustomBtnComponent } from '../../../../shared/components/button/custom-btn/custom-btn.component';
import { SelectInputComponent, SelectOption } from '../../../../shared/components/inputs/select-input/select-input.component';

export interface GuestData {
  title: string;
  firstName: string;
  middleName: string;
  lastName: string;
  mobileNumber: string;
  email: string;
  country: string;
  nationality: string;
  expiryDate: Date | string;
  paymentMethod: string;
  serviceRules: string;
}

@Component({
  selector: 'app-add-guest',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    TranslateModule,
    SelectInputComponent,
    InputTextComponent,
    PhoneInputComponent,
    CustomDatePickerComponent,
    TextareaInputComponent,
    CustomBtnComponent,
  ],
  templateUrl: './add-guest.component.html',
  styleUrl: './add-guest.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
})
export class AddGuestComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  
  @Input() isVisible: boolean = false;
  @Input() initialData?: Partial<GuestData>;
  @Output() close = new EventEmitter<void>();
  @Output() save = new EventEmitter<GuestData>();

  guestForm: FormGroup;

  // Options for dropdowns
  titleOptions: SelectOption[] = [
    { label: 'Mr.', value: 'mr' },
    { label: 'Mrs.', value: 'mrs' },
    { label: 'Ms.', value: 'ms' },
    { label: 'Dr.', value: 'dr' }
  ];

  countryOptions: SelectOption[] = [
    { label: 'Saudi Arabia', value: 'saudi_arabia' },
    { label: 'United Arab Emirates', value: 'uae' },
    { label: 'Kuwait', value: 'kuwait' },
    { label: 'Qatar', value: 'qatar' },
    { label: 'Bahrain', value: 'bahrain' },
    { label: 'Oman', value: 'oman' }
  ];

  nationalityOptions: SelectOption[] = [
    { label: 'Saudi', value: 'saudi' },
    { label: 'Emirati', value: 'emirati' },
    { label: 'Kuwaiti', value: 'kuwaiti' },
    { label: 'Qatari', value: 'qatari' },
    { label: 'Bahraini', value: 'bahraini' },
    { label: 'Omani', value: 'omani' },
    { label: 'Other', value: 'other' }
  ];

  paymentMethodOptions: SelectOption[] = [
    { label: 'Credit Card', value: 'credit_card' },
    { label: 'Debit Card', value: 'debit_card' },
    { label: 'Bank Transfer', value: 'bank_transfer' },
    { label: 'Cash', value: 'cash' },
    { label: 'Company Account', value: 'company_account' }
  ];

  constructor(private fb: FormBuilder) {
    this.guestForm = this.createForm();
  }

  private createForm(): FormGroup {
    return this.fb.group({
      title: ['', Validators.required],
      firstName: ['', Validators.required],
      middleName: [''],
      lastName: ['', Validators.required],
      mobileNumber: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      country: ['', Validators.required],
      nationality: [''],
      expiryDate: ['', Validators.required],
      paymentMethod: [''],
      serviceRules: ['', Validators.required]
    });
  }

  ngOnInit(): void {
    if (this.initialData) {
      this.guestForm.patchValue(this.initialData);
    }

    this.guestForm.valueChanges
      .pipe(takeUntil(this.destroy$))
      .subscribe();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  onClose(): void {
    this.close.emit();
  }

  onSave(): void {
    if (this.guestForm.valid) {
      this.save.emit(this.guestForm.value);
      this.guestForm.reset();
    }
  }

  onBackdropClick(event: Event): void {
    if (event.target === event.currentTarget) {
      this.onClose();
    }
  }
}
