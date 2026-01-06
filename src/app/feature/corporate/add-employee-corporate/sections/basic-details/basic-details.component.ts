import { Component, Input, Output, EventEmitter, OnInit, OnChanges, SimpleChanges, ViewChild, ChangeDetectionStrategy, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule,
  AbstractControl,
  ValidationErrors,
} from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { Subject, takeUntil } from 'rxjs';
import {
  SelectInputComponent,
  SelectOption,
} from '../../../../../shared/components/inputs/select-input/select-input.component';
import { InputTextComponent } from '../../../../../shared/components/inputs/input-text/input-text.component';
import { CustomDatePickerComponent } from '../../../../../shared/components/inputs/custom-date-picker/custom-date-picker.component';
import { PhoneInputComponent } from '../../../../../shared/components/inputs/phone-input/phone-input.component';
import { GlobalService } from '../../../../../core/services/global.service';

export interface BasicDetailsData {
  title: string;
  firstName: string;
  middleName: string;
  lastName: string;
  dateOfBirth: Date | string;
  mobileNumber: string;
  workEmail: string;
  employeeCode: string;
  branchCode: string;
  gender: string;
  nationality: string;
}

@Component({
  selector: 'app-basic-details',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    TranslateModule,
    SelectInputComponent,
    InputTextComponent,
    CustomDatePickerComponent,
    PhoneInputComponent,
  ],
  templateUrl: './basic-details.component.html',
  styleUrls: [
    './basic-details.component.css',
    '../../add-employee-corporate.component.css',
  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class BasicDetailsComponent implements OnInit, OnChanges, OnDestroy {
  private destroy$ = new Subject<void>();
  @Input() initialData: BasicDetailsData | null = null;
  @Input() isEditMode: boolean = false;
  @Output() dataChange = new EventEmitter<BasicDetailsData>();
  @Output() validityChange = new EventEmitter<boolean>();

  @ViewChild('titleSelect') titleSelect!: SelectInputComponent;
  @ViewChild('genderSelect') genderSelect!: SelectInputComponent;
  @ViewChild('nationalitySelect') nationalitySelect!: SelectInputComponent;

  basicDetailsForm: FormGroup;

  titleOptions = [];

  genderOptions = [
    { label: 'Male', value: 'male' },
    { label: 'Female', value: 'female' },
  ];

  nationalityOptions = [
    { label: 'Saudi Arabia', value: 'Saudi Arabia' },
    { label: 'United States', value: 'United States' },
    { label: 'United Kingdom', value: 'United Kingdom' },
    { label: 'Canada', value: 'Canada' },
    { label: 'Australia', value: 'Australia' },
    { label: 'Germany', value: 'Germany' },
    { label: 'France', value: 'France' },
    { label: 'India', value: 'India' },
    { label: 'Pakistan', value: 'Pakistan' },
    { label: 'Egypt', value: 'Egypt' },
  ];

  constructor(private fb: FormBuilder, private globalService: GlobalService) {
    this.basicDetailsForm = this.createForm();
  }
  getTitles() {
    this.globalService.getTitle()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (titles: any) => {
          // Handle different API response structures
          let titlesArray = [];
          if (titles && Array.isArray(titles)) {
            titlesArray = titles;
          } else if (titles && titles.data && Array.isArray(titles.data)) {
            titlesArray = titles.data;
          } else {
            return;
          }

          this.titleOptions = titlesArray.map((title: any) => ({
            value: title.id,
            label: title.name,
          }));

          // Patch form after options are loaded
          if (this.initialData) {
            this.basicDetailsForm.patchValue(this.initialData);

            // Force form validation and emit changes
            this.basicDetailsForm.markAsTouched();
            this.dataChange.emit(this.basicDetailsForm.value);
            this.validityChange.emit(this.basicDetailsForm.valid);
          }
        },
        error: () => {
          // Set empty options and still try to patch form if data is available
          this.titleOptions = [];
          if (this.initialData) {
            this.basicDetailsForm.patchValue(this.initialData);
            this.basicDetailsForm.markAsTouched();
            this.dataChange.emit(this.basicDetailsForm.value);
            this.validityChange.emit(this.basicDetailsForm.valid);
          }
        }
      });
  }

  ngOnInit(): void {
    this.getTitles();

    this.basicDetailsForm.valueChanges
      .pipe(takeUntil(this.destroy$))
      .subscribe((value) => {
        this.dataChange.emit(value);
        this.validityChange.emit(this.basicDetailsForm.valid);
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['initialData'] && this.initialData) {
      if (this.titleOptions.length > 0) {
        this.basicDetailsForm.patchValue(this.initialData);
        this.basicDetailsForm.markAsTouched();
        this.dataChange.emit(this.basicDetailsForm.value);
        this.validityChange.emit(this.basicDetailsForm.valid);
      }
    }
  }

  private createForm(): FormGroup {
    return this.fb.group({
      title: ['', Validators.required],
      firstName: ['', [Validators.required, Validators.minLength(2)]],
      middleName: [''],
      lastName: ['', [Validators.required, Validators.minLength(2)]],
      dateOfBirth: [new Date(1999, 0, 1), Validators.required],
      mobileNumber: ['', [Validators.required, this.saudiPhoneValidator]],
      workEmail: ['', [Validators.required, Validators.email]],
      employeeCode: ['', Validators.required],
      branchCode: ['', Validators.required],
      gender: ['', Validators.required],
      nationality: ['', Validators.required],
    });
  }

  getFormData(): BasicDetailsData {
    return this.basicDetailsForm.value;
  }

  isFormValid(): boolean {
    return this.basicDetailsForm.valid;
  }

  // Public method to force form patching (can be called from parent)
  public patchFormWithData(data: BasicDetailsData): void {
    if (this.titleOptions.length > 0) {
      this.basicDetailsForm.patchValue(data);
      this.basicDetailsForm.markAsTouched();
      this.dataChange.emit(this.basicDetailsForm.value);
      this.validityChange.emit(this.basicDetailsForm.valid);
    } else {
      // Retry after a short delay
      setTimeout(() => {
        if (this.titleOptions.length > 0) {
          this.basicDetailsForm.patchValue(data);
          this.basicDetailsForm.markAsTouched();
          this.dataChange.emit(this.basicDetailsForm.value);
          this.validityChange.emit(this.basicDetailsForm.valid);
        }
      }, 500);
    }
  }

  // Public method to get current form state for debugging
  public getCurrentFormState(): any {
    return {
      formValue: this.basicDetailsForm.value,
      formValid: this.basicDetailsForm.valid,
      formTouched: this.basicDetailsForm.touched,
      formDirty: this.basicDetailsForm.dirty,
      initialData: this.initialData,
      titleOptions: this.titleOptions
    };
  }

  // Public method to mark all fields as touched for validation display
  public markAllFieldsAsTouched(): void {
    this.basicDetailsForm.markAllAsTouched();

    // Manually mark select inputs as touched
    if (this.titleSelect) {
      this.titleSelect.markAsTouched();
    }
    if (this.genderSelect) {
      this.genderSelect.markAsTouched();
    }
    if (this.nationalitySelect) {
      this.nationalitySelect.markAsTouched();
    }
  }

  // Custom validator for Saudi phone number
  private saudiPhoneValidator(control: AbstractControl): ValidationErrors | null {
    if (!control.value) {
      return null; // Don't validate empty values (required validator handles that)
    }

    const phoneValue = control.value.toString().trim();

    // Remove all spaces, dashes, and parentheses for validation
    const cleanedPhone = phoneValue.replace(/[\s\-\(\)]/g, '');

    // Check if it starts with +966
    if (cleanedPhone.startsWith('+966')) {
      // Extract the number after +966
      const numberAfterCode = cleanedPhone.substring(4);

      // Must be exactly 9 digits starting with 5
      if (!/^5[0-9]{8}$/.test(numberAfterCode)) {
        return { saudiPhoneInvalid: true };
      }
    } else if (cleanedPhone.startsWith('966')) {
      // Also handle case without the + sign
      const numberAfterCode = cleanedPhone.substring(3);

      // Must be exactly 9 digits starting with 5
      if (!/^5[0-9]{8}$/.test(numberAfterCode)) {
        return { saudiPhoneInvalid: true };
      }
    } else if (cleanedPhone.startsWith('05')) {
      // Handle local Saudi format starting with 05 (which means 5 after country code)
      if (!/^05[0-9]{8}$/.test(cleanedPhone)) {
        return { saudiPhoneInvalid: true };
      }
    } else {
      // For other country codes, just validate it's a valid phone format
      if (!/^[\+]?[0-9]{10,15}$/.test(cleanedPhone)) {
        return { phoneInvalid: true };
      }
    }

    return null;
  }
}
