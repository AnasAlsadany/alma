import { GlobalService } from './../../../../../core/services/global.service';
import { Component, Input, Output, EventEmitter, OnInit, OnChanges, SimpleChanges } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, AbstractControl, ValidationErrors } from '@angular/forms';
import { InputTextComponent } from '../../../../../shared/components/inputs/input-text/input-text.component';
import { SelectInputComponent } from '../../../../../shared/components/inputs/select-input/select-input.component';
import { PhoneInputComponent } from '../../../../../shared/components/inputs/phone-input/phone-input.component';
import { CustomDatePickerComponent } from '../../../../../shared/components/inputs/custom-date-picker/custom-date-picker.component';
import { TextareaInputComponent } from '../../../../../shared/components/inputs/textarea-input/textarea-input.component';
import { CommonModule } from '@angular/common';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

export interface StaffBasicDetails {
  user_id: string;
  profilePhoto: string;
  profilePhotoFile?: File; // Store the file temporarily
  title: string;
  firstName: string;
  middleName: string;
  lastName: string;
  gender: string;
  nationality: string;
  dateOfBirth: Date | string;
  mobileNumber: string;
  workEmail: string;
  employeeCode: string;
  branchCode: string;
  remark: string;
}

@Component({
  selector: 'app-staff-basic-details-feature',
  imports: [
    ReactiveFormsModule,
    InputTextComponent,
    SelectInputComponent,
    PhoneInputComponent,
    CustomDatePickerComponent,
    TextareaInputComponent,
    CommonModule,
    TranslateModule
  ],
  templateUrl: './staff-basic-details-feature.component.html',
  styleUrls: ['./staff-basic-details-feature.component.css', '../create-staff.component.css']
})
export class StaffBasicDetailsFeatureComponent implements OnInit, OnChanges {
  @Input() initialData: Partial<StaffBasicDetails> = {};
  @Output() dataChange = new EventEmitter<StaffBasicDetails>();
  @Output() formValid = new EventEmitter<boolean>();

  basicDetailsForm: FormGroup;

  // Sample data for dropdowns
  titles: any = [];


  genders = [
    { value: 'male', label: 'Male' },
    { value: 'female', label: 'Female' },
  ];

  nationalityOptions = [
    { value: 'Saudi Arabia', label: 'Saudi Arabia' },
    { value: 'United States', label: 'United States' },
    { value: 'United Kingdom', label: 'United Kingdom' },
    { value: 'Canada', label: 'Canada' },
    { value: 'Australia', label: 'Australia' },
    { value: 'Germany', label: 'Germany' },
    { value: 'France', label: 'France' },
    { value: 'India', label: 'India' },
    { value: 'Pakistan', label: 'Pakistan' },
    { value: 'Egypt', label: 'Egypt' },
    { value: 'Jordan', label: 'Jordan' },
    { value: 'Lebanon', label: 'Lebanon' },
    { value: 'Syria', label: 'Syria' },
    { value: 'Other', label: 'Other' }
  ];

  constructor(private fb: FormBuilder, private translate: TranslateService, private GlobalService: GlobalService) {
    this.basicDetailsForm = this.createForm();
  }

  ngOnInit(): void {
    this.GlobalService.getTitle().subscribe({
      next: (titles: any) => {
        let titlesData = [];
        if (titles && titles.data) {
          titlesData = titles.data;
        } else if (Array.isArray(titles)) {
          titlesData = titles;
        }

        this.titles = titlesData.map((title: any) => ({
          value: title.id,
          label: title.name,
        }));
      },
      error: (error) => {
        this.titles = [];
      }
    });
    this.updateFormWithInitialData();

    // Subscribe to form changes
    this.basicDetailsForm.valueChanges.subscribe(() => {
      this.emitData();
    });

    // Initial emit
    this.emitData();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['initialData'] && !changes['initialData'].firstChange) {
      this.updateFormWithInitialData();
    }
  }

  private updateFormWithInitialData(): void {
    // Set default values, including default date if not provided
    const formData = { ...this.initialData };
    if (!formData.dateOfBirth) {
      formData.dateOfBirth = new Date(1999, 0, 1);
    }

    // If editing existing staff and they have a profile photo, don't require new upload
    if (this.initialData.profilePhoto && this.initialData.profilePhoto !== 'assets/FakeImage/images.png') {
      // Remove required validation for existing staff with photo
      this.basicDetailsForm.get('profilePhoto')?.clearValidators();
      this.basicDetailsForm.get('profilePhotoFile')?.clearValidators();
    }

    this.basicDetailsForm.patchValue(formData);
  }

  private createForm(): FormGroup {
    return this.fb.group({
      profilePhoto: ['', Validators.required],
      profilePhotoFile: [null, Validators.required], // Add profilePhotoFile control
      title: ['', Validators.required],
      firstName: ['', [
        Validators.required,
        Validators.minLength(2),
        Validators.maxLength(50),
        Validators.pattern(/^[a-zA-Z\s\u0600-\u06FF]+$/)
      ]],
      middleName: ['', [
        Validators.required,
        Validators.maxLength(50),
        Validators.pattern(/^[a-zA-Z\s\u0600-\u06FF]*$/)
      ]],
      lastName: ['', [
        Validators.required,
        Validators.minLength(2),
        Validators.maxLength(50),
        Validators.pattern(/^[a-zA-Z\s\u0600-\u06FF]+$/)
      ]],
      gender: ['', Validators.required],
      nationality: ['', Validators.required],
      dateOfBirth: [new Date(1999, 0, 1), [
        Validators.required,
        this.dateNotInFutureValidator
      ]],
      mobileNumber: ['', [
        Validators.required,
        this.saudiPhoneValidator
      ]],
      workEmail: ['', [
        Validators.required,
        Validators.email,
        Validators.maxLength(100)
      ]],
      employeeCode: ['', [
        Validators.required,
        Validators.minLength(3),
        Validators.maxLength(20),
        Validators.pattern(/^[A-Z0-9]+$/)
      ]],
      branchCode: ['', [
        Validators.required,
        Validators.minLength(2),
        Validators.maxLength(10),
        Validators.pattern(/^[A-Z0-9]+$/)
      ]],
      remark: ['', [Validators.required, Validators.maxLength(500)]]
    });
  }

  private emitData(): void {
    const formData = this.basicDetailsForm.value;

    // Include the profilePhotoFile if it exists
    if (this.basicDetailsForm.get('profilePhotoFile')?.value) {
      formData.profilePhotoFile = this.basicDetailsForm.get('profilePhotoFile')?.value;
      formData.profilePhoto = this.basicDetailsForm.get('profilePhoto')?.value;
    }

    this.dataChange.emit(formData);
    this.formValid.emit(this.basicDetailsForm.valid);
  }

  onProfilePhotoChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      const file = input.files[0];

      // Validate file type
      const allowedTypes = ['image/png', 'image/jpeg', 'image/jpg'];
      if (!allowedTypes.includes(file.type)) {
        this.basicDetailsForm.get('profilePhoto')?.setErrors({ fileType: true });
        return;
      }

      // Validate file size (12MB limit)
      const maxSize = 12 * 1024 * 1024; // 12MB in bytes
      if (file.size > maxSize) {
        this.basicDetailsForm.get('profilePhoto')?.setErrors({ fileSize: true });
        return;
      }

      // Clear any previous errors
      this.basicDetailsForm.get('profilePhoto')?.setErrors(null);

      // Store the file temporarily - it will be uploaded after staff creation
      this.basicDetailsForm.patchValue({
        profilePhoto: file.name,
        profilePhotoFile: file
      });

      this.emitData();
    }
  }

  // Custom validator for date not in future
  private dateNotInFutureValidator(control: any) {
    if (control.value) {
      const selectedDate = new Date(control.value);
      const today = new Date();
      today.setHours(23, 59, 59, 999); // End of today

      if (selectedDate > today) {
        return { dateInFuture: true };
      }
    }
    return null;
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

  getFieldError(fieldName: string): string {
    const field = this.basicDetailsForm.get(fieldName);
    if (field?.errors && field.touched) {
      if (field.errors['required']) {
        return this.translate.instant('STAFF.VALIDATION.REQUIRED');
      }
      if (field.errors['email']) {
        return this.translate.instant('STAFF.VALIDATION.EMAIL_INVALID');
      }
      if (field.errors['minlength']) {
        return this.translate.instant('STAFF.VALIDATION.MIN_LENGTH', {
          min: field.errors['minlength'].requiredLength
        });
      }
      if (field.errors['maxlength']) {
        return this.translate.instant('STAFF.VALIDATION.MAX_LENGTH', {
          max: field.errors['maxlength'].requiredLength
        });
      }
      if (field.errors['pattern']) {
        if (fieldName === 'firstName' || fieldName === 'lastName' || fieldName === 'middleName') {
          return this.translate.instant('STAFF.VALIDATION.NAME_INVALID');
        }
        if (fieldName === 'mobileNumber') {
          return this.translate.instant('STAFF.VALIDATION.PHONE_INVALID');
        }
        if (fieldName === 'employeeCode') {
          return this.translate.instant('STAFF.VALIDATION.EMPLOYEE_CODE_INVALID');
        }
        if (fieldName === 'branchCode') {
          return this.translate.instant('STAFF.VALIDATION.BRANCH_CODE_INVALID');
        }
        return this.translate.instant('STAFF.VALIDATION.REQUIRED');
      }
      if (field.errors['saudiPhoneInvalid']) {
        return this.translate.instant('STAFF.VALIDATION.SAUDI_PHONE_INVALID');
      }
      if (field.errors['phoneInvalid']) {
        return this.translate.instant('STAFF.VALIDATION.PHONE_INVALID');
      }
      if (field.errors['dateInFuture']) {
        return this.translate.instant('STAFF.VALIDATION.DATE_FUTURE');
      }
      if (field.errors['fileType']) {
        return this.translate.instant('STAFF.VALIDATION.FILE_TYPE');
      }
      if (field.errors['fileSize']) {
        return this.translate.instant('STAFF.VALIDATION.FILE_SIZE', { maxSize: 12 });
      }
    }
    return '';
  }

  markAllFieldsAsTouched(): void {
    this.basicDetailsForm.markAllAsTouched();
  }

  getDefaultProfileImage(): string {
    // Return a default profile image path
    return '/assets/FakeImage/images.png';
  }

  /**
   * Get the profile image URL, ensuring it has the full domain if it's a relative path
   */
  getProfileImageUrl(): string {
    const profilePhoto = this.basicDetailsForm.get('profilePhoto')?.value;
    const profilePhotoFile = this.basicDetailsForm.get('profilePhotoFile')?.value;

    // If there's a new file selected, use object URL (handled separately in template)
    if (profilePhotoFile) {
      return '';
    }

    if (!profilePhoto || profilePhoto === this.getDefaultProfileImage()) {
      return this.getDefaultProfileImage();
    }

    // If the URL doesn't start with http:// or https://, it's a relative path
    // Prepend the domain
    if (!profilePhoto.startsWith('http://') && !profilePhoto.startsWith('https://')) {
      return `https://new.codetech-sa-dev.com//storage/${profilePhoto}`;
    }

    return profilePhoto;
  }

  onImageError(event: any): void {
    // Set the default image when the original image fails to load
    event.target.src = this.getDefaultProfileImage();
  }

}
