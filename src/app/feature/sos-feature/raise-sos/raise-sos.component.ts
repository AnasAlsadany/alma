import { Component, EventEmitter, Input, Output, OnInit, OnChanges, SimpleChanges, inject } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule,
  AbstractControl,
  ValidationErrors,
} from '@angular/forms';
import { CommonModule } from '@angular/common';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { InputTextComponent } from '../../../shared/components/inputs/input-text/input-text.component';
import { SelectInputComponent, SelectOption } from '../../../shared/components/inputs/select-input/select-input.component';
import { CustomDatePickerComponent } from '../../../shared/components/inputs/custom-date-picker/custom-date-picker.component';
import { PhoneInputComponent } from '../../../shared/components/inputs/phone-input/phone-input.component';

@Component({
  selector: 'app-raise-sos',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    TranslateModule,
    InputTextComponent,
    SelectInputComponent,
    CustomDatePickerComponent,
    PhoneInputComponent
  ],
  templateUrl: './raise-sos.component.html',
  styleUrl: './raise-sos.component.css'
})
export class RaiseSosComponent implements OnInit, OnChanges {
  @Input() isVisible: boolean = false;
  @Input() tripId: string = '101839'; // Pre-filled trip ID
  @Input() saving: boolean = false; // Loading state from parent
  @Input() mode: 'create' | 'edit' = 'create';
  @Input() initialData: Record<string, unknown> | null = null;
  @Output() close = new EventEmitter<void>();
  @Output() save = new EventEmitter<any>();

  private translate = inject(TranslateService);
  private fb = inject(FormBuilder);

  raiseSosForm: FormGroup;
  loading: boolean = false;

  // Country options
  countryOptions: SelectOption[] = [];

  // Preferred contact method options
  contactMethods = [
    { key: 'call', label: 'CALL', checked: true },
    { key: 'email', label: 'EMAIL', checked: false },
    { key: 'liveChat', label: 'LIVE_CHAT', checked: false }
  ];

  get priorityOptions(): SelectOption[] {
    return [
      { value: 'low', label: this.translate.instant('PRIORITY_LOW') || 'Low' },
      { value: 'medium', label: this.translate.instant('PRIORITY_MEDIUM') || 'Medium' },
      { value: 'high', label: this.translate.instant('PRIORITY_HIGH') || 'High' },
      { value: 'critical', label: this.translate.instant('PRIORITY_CRITICAL') || 'Critical' },
    ];
  }

  constructor() {
    this.raiseSosForm = this.fb.group({
      tripId: ['', [Validators.required]],
      travelerName: ['', [Validators.required]],
      corporateName: ['', [Validators.required]],
      phoneNumber: ['', [Validators.required, this.saudiPhoneValidator.bind(this)]],
      dateOfIssue: [null],
      country: ['', [Validators.required]],
      priority: ['critical', [Validators.required]],
      preferredContactMethod: this.fb.group({
        call: [true],
        email: [false],
        liveChat: [false]
      }),
      incidentDescription: ['']
    });
  }

  // Custom validator for Saudi phone number
  private saudiPhoneValidator(control: AbstractControl): ValidationErrors | null {
    if (!control.value) {
      return null; // Don't validate empty values (required validator handles that)
    }

    const phoneValue = control.value.toString().trim();

    // Check if it starts with +966 (Saudi Arabia country code)
    if (phoneValue.startsWith('+966 ')) {
      // Extract the number after +966 and space
      const numberAfterCode = phoneValue.substring(5).replace(/\s/g, '');

      // Must be exactly 9 digits starting with 5
      if (!/^5[0-9]{8}$/.test(numberAfterCode)) {
        return { saudiPhoneInvalid: true };
      }
    } else if (phoneValue.startsWith('+966')) {
      // Handle case without space after country code
      const numberAfterCode = phoneValue.substring(4).replace(/\s/g, '');

      // Must be exactly 9 digits starting with 5
      if (!/^5[0-9]{8}$/.test(numberAfterCode)) {
        return { saudiPhoneInvalid: true };
      }
    }

    // For other country codes, validation passes (phone-input component handles basic validation)
    return null;
  }

  ngOnInit(): void {
    // Set pre-filled trip ID
    if (this.tripId) {
      this.raiseSosForm.patchValue({ tripId: this.tripId });
    }

    // Load countries
    this.loadCountries();
  }

  loadCountries(): void {
    // Sample countries - replace with actual API call
    this.countryOptions = [
      { value: 'SA', label: 'Saudi Arabia' },
      { value: 'AE', label: 'United Arab Emirates' },
      { value: 'EG', label: 'Egypt' },
      { value: 'JO', label: 'Jordan' },
      { value: 'KW', label: 'Kuwait' },
      { value: 'QA', label: 'Qatar' },
      { value: 'BH', label: 'Bahrain' },
      { value: 'OM', label: 'Oman' },
      { value: 'NG', label: 'Nigeria' },
      { value: 'DZ', label: 'Algeria' },
      { value: 'MA', label: 'Morocco' },
      { value: 'TN', label: 'Tunisia' },
      { value: 'LY', label: 'Libya' },
      { value: 'SD', label: 'Sudan' },
      { value: 'TD', label: 'Chad' },
      { value: 'NE', label: 'Niger' },
      { value: 'ML', label: 'Mali' }
    ];
  }

  onClose(): void {
    this.resetForm();
    this.close.emit();
  }

  onContactMethodChange(method: string): void {
    const contactGroup = this.raiseSosForm.get('preferredContactMethod') as FormGroup;
    const currentValue = contactGroup.get(method)?.value;
    contactGroup.patchValue({ [method]: !currentValue });
  }

  isContactMethodChecked(method: string): boolean {
    const contactGroup = this.raiseSosForm.get('preferredContactMethod') as FormGroup;
    return contactGroup.get(method)?.value || false;
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.raiseSosForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  getPhoneNumberErrorMessage(): string {
    const phoneField = this.raiseSosForm.get('phoneNumber');
    if (phoneField?.hasError('required')) {
      return this.translate.instant('MOBILE_NUMBER_REQUIRED');
    }
    if (phoneField?.hasError('saudiPhoneInvalid')) {
      return this.translate.instant('SAUDI_PHONE_NUMBER_MUST_BE_9_DIGITS_STARTING_WITH_5');
    }
    return '';
  }

  onSubmit(): void {
    if (this.raiseSosForm.valid) {
      this.loading = true;
      const formData = {
        ...this.raiseSosForm.value,
        dateOfIssue: this.raiseSosForm.value.dateOfIssue
          ? new Date(this.raiseSosForm.value.dateOfIssue).toISOString()
          : null,
        // phoneNumber already contains country code from phone-input component
        phoneNumber: this.raiseSosForm.value.phoneNumber || ''
      };

      // Emit the form data to parent component which will handle API call
      this.save.emit(formData);

      // Reset loading state after a short delay (parent will handle success/error)
      // The form will be reset when modal closes via ngOnChanges
    } else {
      // Mark all fields as touched to show validation errors
      Object.keys(this.raiseSosForm.controls).forEach(key => {
        const control = this.raiseSosForm.get(key);
        if (control instanceof FormGroup) {
          Object.keys(control.controls).forEach(nestedKey => {
            control.get(nestedKey)?.markAsTouched();
          });
        } else {
          control?.markAsTouched();
        }
      });
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['tripId'] && this.tripId && this.raiseSosForm) {
      this.raiseSosForm.patchValue({ tripId: this.tripId });
    }

    // Reset form when modal is closed (isVisible changes from true to false)
    if (changes['isVisible'] && !changes['isVisible'].firstChange) {
      const previousValue = changes['isVisible'].previousValue;
      const currentValue = changes['isVisible'].currentValue;

      // If modal was open and is now closed, reset the form
      if (previousValue === true && currentValue === false) {
        this.resetForm();
      }

      // If modal is opened, set the tripId if available
      if (currentValue === true) {
        if (this.mode === 'edit' && this.initialData) {
          this.patchInitialData();
        } else if (this.tripId) {
          this.raiseSosForm.patchValue({ tripId: this.tripId });
        }
      }
    }

    if (changes['initialData'] && this.isVisible && this.mode === 'edit') {
      this.patchInitialData();
    }

    // Reset loading state when saving state changes from true to false (error case)
    if (changes['saving'] && !changes['saving'].firstChange) {
      const previousSaving = changes['saving'].previousValue;
      const currentSaving = changes['saving'].currentValue;

      // If saving was true and is now false, reset local loading state
      if (previousSaving === true && currentSaving === false) {
        this.loading = false;
      }
    }
  }

  resetForm(): void {
    this.raiseSosForm.reset({
      tripId: this.tripId || '',
      travelerName: '',
      corporateName: '',
      phoneNumber: '',
      dateOfIssue: null,
      country: '',
      priority: 'critical',
      preferredContactMethod: {
        call: true,
        email: false,
        liveChat: false
      },
      incidentDescription: ''
    });

    // Reset form state
    this.raiseSosForm.markAsUntouched();
    this.raiseSosForm.markAsPristine();
    this.loading = false;
  }

  private patchInitialData(): void {
    if (!this.initialData || !this.raiseSosForm) {
      return;
    }

    const contactMethod = String(this.initialData['preferredContactMethod'] ?? 'call');
    this.raiseSosForm.patchValue({
      tripId: this.initialData['tripId'] ?? this.tripId ?? '',
      travelerName: this.initialData['travelerName'] ?? '',
      corporateName: this.initialData['corporateName'] ?? '',
      phoneNumber: this.initialData['phoneNumber'] ?? '',
      dateOfIssue: this.initialData['dateOfIssue']
        ? new Date(String(this.initialData['dateOfIssue']))
        : null,
      country: this.initialData['country'] ?? '',
      priority: this.initialData['priority'] ?? 'critical',
      preferredContactMethod: {
        call: contactMethod === 'call',
        email: contactMethod === 'email',
        liveChat: contactMethod === 'live_chat' || contactMethod === 'liveChat',
      },
      incidentDescription: this.initialData['incidentDescription'] ?? '',
    });
  }
}
