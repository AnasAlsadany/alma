import { Component, EventEmitter, Input, OnInit, Output, ChangeDetectionStrategy, ChangeDetectorRef, OnDestroy, signal } from '@angular/core';
import {
  ReactiveFormsModule,
  FormBuilder,
  FormGroup,
  Validators,
  AbstractControl,
  ValidationErrors,
} from '@angular/forms';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { TranslationService } from '../../../../../core/services/lang.service';
import { InputTextComponent } from '../../../../../shared/components/inputs/input-text/input-text.component';
import {
  SelectInputComponent,
  SelectOption,
} from '../../../../../shared/components/inputs/select-input/select-input.component';
import { CustomDatePickerComponent } from '../../../../../shared/components/inputs/custom-date-picker/custom-date-picker.component';
import { GlobalService } from '../../../../../core/services/global.service';
import { ProfileService } from '../../../profile.service';
import { SnackbarService } from '../../../../../shared/components/snackbar/snackbar.service';
import { Subject, takeUntil } from 'rxjs';
import { Passport } from '../../interfaces/profile.interface';

@Component({
  selector: 'app-edit-passport',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    CommonModule,
    TranslateModule,
    InputTextComponent,
    SelectInputComponent,
    CustomDatePickerComponent,
  ],
  templateUrl: './edit-passport.component.html',
  styleUrl: './edit-passport.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EditPassportComponent implements OnInit, OnDestroy {
  @Input() passportDetails?: any;
  @Input() isMember: boolean = false;
  @Input() title: string = '';
  @Input() basicDetails?: any;
  @Input() relationIn?: string;
  @Output() dataToParent = new EventEmitter<any>();
  @Output() sendRelation = new EventEmitter<string>();
  @Output() cancelEdit = new EventEmitter<void>();
  @Output() dataUpdated = new EventEmitter<void>();

  passportForm!: FormGroup;
  selectedDocumentType = signal<string>('passport');
  originalDetails: Passport = {
    firstName: '',
    middleName: '',
    lastName: '',
    gender: '',
    passportNumber: '',
    issuingCountry: '',
    dateOfIssue: '',
    dateOfExpiration: '',
    dateOfBirth: '',
    nationality: '',
    countryOfResidence: '',
    emailAddress: '',
    countryCode: '+966',
    mobileNumber: '',
    confirmation: false,
  };

  // Options for custom selectors
  titleOptions = signal<SelectOption[]>([]);
  genderOptions: SelectOption[] = [
    { value: '', label: 'Select' },
    { value: 'Male', label: 'Male' },
    { value: 'Female', label: 'Female' },
  ];
  relationshipOptions: SelectOption[] = [
    { value: '', label: 'Select' },
    { value: 'father', label: 'Father' },
    { value: 'mother', label: 'Mother' },
    { value: 'brother', label: 'Brother' },
    { value: 'sister', label: 'Sister' },
    { value: 'son', label: 'Son' },
    { value: 'daughter', label: 'Daughter' },
    { value: 'wife', label: 'Wife' },
    { value: 'husband', label: 'Husband' },
  ];

  countryOptions = signal<SelectOption[]>([]);
  private destroy$ = new Subject<void>();

  nationalityOptions: SelectOption[] = [
    { value: '', label: 'Select' },
    { value: 'Saudi Arabia', label: 'Saudi Arabia' },
    { value: 'UAE', label: 'UAE' },
    { value: 'USA', label: 'USA' },
    { value: 'UK', label: 'UK' },
    { value: 'Canada', label: 'Canada' },
    { value: 'Egypt', label: 'Egypt' },
    { value: 'Jordan', label: 'Jordan' },
    { value: 'Lebanon', label: 'Lebanon' },
  ];

  countryCodeOptions: SelectOption[] = [
    { value: '+966', label: '+966' },
    { value: '+1', label: '+1' },
    { value: '+44', label: '+44' },
    { value: '+971', label: '+971' },
  ];

  documentTypeOptions: SelectOption[] = [
    { value: 'passport', label: 'Passport' },
    { value: 'national_id', label: 'National ID' },
    { value: 'iqama', label: 'Iqama' },
  ];

  constructor(
    private fb: FormBuilder,
    private globalService: GlobalService,
    private profileService: ProfileService,
    private snackService: SnackbarService,
    private translationService: TranslationService,
    private cdr: ChangeDetectorRef
  ) { }

  saudiPhoneValidator(control: AbstractControl): ValidationErrors | null {
    if (!control.value) {
      return null;
    }

    const phoneNumber = control.value.toString().trim();

    // Get the country code from the form
    const countryCode = this.passportForm?.get('countryCode')?.value;

    // If country code is +966, validate for exactly 9 digits starting with 5
    if (countryCode === '+966') {
      const saudiPattern = /^5[0-9]{8}$/; // Exactly 9 digits starting with 5
      if (!saudiPattern.test(phoneNumber)) {
        return { saudiPhoneInvalid: true };
      }
      return null;
    }

    // For other country codes, check general format (10-15 digits)
    const generalPattern = /^[0-9]{10,15}$/;
    if (!generalPattern.test(phoneNumber)) {
      return { phoneInvalid: true };
    }

    return null;
  }

  ngOnInit() {
    this.originalDetails = {
      ...this.originalDetails,
      ...this.passportDetails,
      countryCode: this.passportDetails?.countryCode || '+966',
    };

    this.globalService.getCountries().pipe(takeUntil(this.destroy$)).subscribe({
      next: (data: any) => {
        this.countryOptions.set(data.map((country: any) => ({
          value: country.id,
          label: country.name,
        })));
        this.cdr.markForCheck();
      },
    });
    this.globalService.getTitle().pipe(takeUntil(this.destroy$)).subscribe({
      next: (data: any) => {
        this.titleOptions.set(data.map((title: any) => ({
          value: title.id,
          label: title.name,
        })));
        // Update the form with the correct title ID after options are loaded
        if (this.passportForm) {
          let titleId = '';
          if (this.passportDetails?.title) {
            // Check if title is already an ID (number) or a name (string)
            if (typeof this.passportDetails.title === 'number') {
              titleId = String(this.passportDetails.title);
            } else if (
              typeof this.passportDetails.title === 'string' &&
              this.passportDetails.title.trim() !== ''
            ) {
              titleId = String(
                this.titleOptions().find(
                  (option) => option.label === this.passportDetails?.title
                )?.value || ''
              );
            }
          }

          // If no title ID found, use first available title as default
          if (!titleId && this.titleOptions().length > 0) {
            titleId = String(this.titleOptions()[0].value);
          }

          this.passportForm.patchValue({ title: titleId });
        }
        this.cdr.markForCheck();
      },
    });

    // Set initial values for identity fields
    if (this.passportDetails) {
      this.selectedDocumentType.set(this.passportDetails.identity || 'passport');
    }

    this.initializeForm();

    // Disable basic details fields if editing existing passport/identity data
    // Check if we have existing data (not a new entry)
    const hasExistingData = this.passportDetails && (
      this.passportDetails.firstName ||
      this.passportDetails.passport_name ||
      this.passportDetails.passport_number ||
      this.passportDetails.national_name ||
      this.passportDetails.national_number ||
      this.passportDetails.iqama_name ||
      this.passportDetails.iqama_number
    );

    // Only disable basic details if there's existing data AND it's NOT a family member
    // Family members should be able to edit all basic details except nationality
    if (hasExistingData && !this.isMember) {
      this.disableBasicDetailsFields();
    }

    // Set initial validators based on document type
    const initialDocumentType =
      this.passportForm.get('documentType')?.value || 'passport';
    this.updateValidatorsForDocumentType(initialDocumentType);

    // Set initial validators based on nationality
    const initialNationality =
      this.passportForm.get('nationality')?.value || '';
    this.updateValidatorsForNationality(initialNationality);

    // Re-validate mobile number when country code changes
    this.passportForm.get('countryCode')?.valueChanges.pipe(takeUntil(this.destroy$)).subscribe(() => {
      this.passportForm.get('mobileNumber')?.updateValueAndValidity();
    });

    // Update validators when nationality changes
    this.passportForm
      .get('nationality')
      ?.valueChanges.pipe(takeUntil(this.destroy$)).subscribe((nationality) => {
        this.updateValidatorsForNationality(nationality);
      });
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  /**
   * Check if we're in edit mode (has existing data) vs create mode (new entry)
   */
  isEditMode(): boolean {
    // Check if there's existing data indicating this is an edit, not a create
    return !!(
      this.passportDetails?.id ||
      (this.passportDetails?.firstName && this.passportDetails?.lastName) ||
      this.passportDetails?.passport_number ||
      this.passportDetails?.national_number ||
      this.passportDetails?.iqama_number
    );
  }

  gettitleName(id: string): string {
    return this.titleOptions().find((title) => title.value === id)?.label || '';
  }
  getCountryName(id: string): string {
    return (
      this.countryOptions().find((country) => country.value === id)?.label || ''
    );
  }
  formatDate(date: string | Date): string {
    if (!date) return '';

    const d = new Date(date);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');

    return `${dd}/${mm}/${yyyy}`;
  }

  parseDate(dateString: string): Date | null {
    if (!dateString) return null;

    // Handle different date formats
    const date = new Date(dateString);
    return isNaN(date.getTime()) ? null : date;
  }
  // Convert DD/MM/YYYY to YYYY-MM-DD for date inputs
  convertToDateInput(dateStr: string): string {
    if (!dateStr) return '';
    const parts = dateStr.split('/');
    if (parts.length === 3) {
      return `${parts[2].padStart(2, '0')}-${parts[1].padStart(
        2,
        '0'
      )}-${parts[0].padStart(2, '0')}`;
    }
    return dateStr;
  }

  // Convert YYYY-MM-DD to DD/MM/YYYY for storage
  convertFromDateInput(dateStr: string): string {
    if (!dateStr) return '';
    const parts = dateStr.split('/');
    if (parts.length === 3) {
      return `${parts[2].padStart(2, '0')}/${parts[1].padStart(
        2,
        '0'
      )}/${parts[0].padStart(2, '0')}`;
    }
    return dateStr;
  }

  initializeForm() {
    // Find the correct title ID from the title name, or use default if empty
    let titleId = '';
    if (this.passportDetails?.title) {
      // Check if title is already an ID (number) or a name (string)
      if (typeof this.passportDetails.title === 'number') {
        titleId = String(this.passportDetails.title);
      } else if (
        typeof this.passportDetails.title === 'string' &&
        this.passportDetails.title.trim() !== ''
      ) {
        const options = this.titleOptions();
        titleId = String(
          options.find(
            (option: SelectOption) => option.label === this.passportDetails?.title
          )?.value || ''
        );
      }
    }

    // If no title ID found, use first available title as default
    const options = this.titleOptions();
    if (!titleId && options.length > 0) {
      titleId = String(options[0].value);
    }

    this.passportForm = this.fb.group({
      title: [titleId],
      firstName: [
        this.passportDetails?.firstName || '',
        [Validators.required, Validators.minLength(2)],
      ],
      middleName: [this.passportDetails?.middleName || ''],
      lastName: [
        this.passportDetails?.lastName || '',
        [Validators.required, Validators.minLength(2)],
      ],
      gender: [
        this.passportDetails?.gender || '',
        this.isMember ? [Validators.required] : [],
      ],
      relationship: [
        this.relationIn || '',
        this.isMember ? [Validators.required] : [],
      ],
      passportNumber: [
        this.passportDetails?.passportNumber || '',
        [Validators.required],
      ],
      issuingCountry: [
        this.passportDetails?.issuingCountry || '',
        [Validators.required],
      ],
      dateOfIssue: [
        this.parseDate(this.passportDetails?.dateOfIssue || '') || null,
        [Validators.required],
      ],
      dateOfExpiration: [
        this.parseDate(this.passportDetails?.dateOfExpiration || '') || null,
        [Validators.required],
      ],
      dateOfBirth: [
        this.parseDate(this.passportDetails?.dateOfBirth || '') || null,
        [Validators.required],
      ],
      nationality: [
        {
          value: this.passportDetails?.nationality || '',
          // Disable nationality only for family members when editing (has existing data), not when creating
          disabled: this.isMember && this.isEditMode()
        },
        [Validators.required],
      ],
      countryOfResidence: [
        this.passportDetails?.countryOfResidence || '',
        [Validators.required],
      ],
      emailAddress: [
        this.passportDetails?.emailAddress || '',
        [Validators.email],
      ],
      countryCode: [
        this.passportDetails?.countryCode || '+966',
        [Validators.required],
      ],
      mobileNumber: [
        this.passportDetails?.mobileNumber || '',
        [Validators.required, this.saudiPhoneValidator.bind(this)],
      ],
      confirmation: [
        this.passportDetails?.confirmation || false,
        [Validators.requiredTrue],
      ],
      // Identity fields
      documentType: [
        this.passportDetails?.identity || 'passport',
        [Validators.required],
      ],
      passport_name: [
        this.passportDetails?.passport_name || '',
        [Validators.required, Validators.minLength(2)],
      ],
      passport_number: [
        this.passportDetails?.passport_number || '',
        [
          Validators.required,
          Validators.pattern(/^[A-Za-z0-9]{1,10}$/),
          Validators.maxLength(10),
        ],
      ],
      passport_expiry_date: [
        this.parseDate(this.passportDetails?.passport_expiry_date || '') ||
        new Date(2030, 0, 1),
        [Validators.required],
      ],
      issue_date: [
        this.parseDate(this.passportDetails?.issue_date || '') ||
        new Date(2020, 0, 1),
        [Validators.required],
      ],
      national_name: [
        this.passportDetails?.national_name || '',
        [Validators.required, Validators.minLength(2)],
      ],
      national_number: [
        this.passportDetails?.national_number || '',
        [Validators.required, Validators.pattern(/^1[0-9]{9}$/)],
      ],
      national_expiry_date: [
        this.parseDate(this.passportDetails?.national_expiry_date || '') ||
        new Date(2030, 0, 1),
        [Validators.required],
      ],
      national_issue_date: [
        this.parseDate(this.passportDetails?.national_issue_date || '') ||
        new Date(2020, 0, 1),
        [Validators.required],
      ],
      iqama_name: [
        this.passportDetails?.iqama_name || '',
        [Validators.required, Validators.minLength(2)],
      ],
      iqama_number: [
        this.passportDetails?.iqama_number || '',
        [Validators.required, Validators.pattern(/^2[0-9]{9}$/)],
      ],
      iqama_expiry_date: [
        this.parseDate(this.passportDetails?.iqama_expiry_date || '') ||
        new Date(2030, 0, 1),
        [Validators.required],
      ],
      iqama_issue_date: [
        this.parseDate(this.passportDetails?.iqama_issue_date || '') ||
        new Date(2020, 0, 1),
        [Validators.required],
      ],
      saudi_national: [this.passportDetails?.saudi_national ?? true],
    });
  }

  disableBasicDetailsFields() {
    const basicDetailsFields = [
      'title',
      'firstName',
      'middleName',
      'lastName',
      'nationality',
      'dateOfBirth',
      'emailAddress',
      'countryCode',
      'mobileNumber'
    ];

    // Also disable gender if it's a member
    if (this.isMember) {
      basicDetailsFields.push('gender');
    }

    basicDetailsFields.forEach(field => {
      const control = this.passportForm.get(field);
      if (control) {
        control.disable();
      }
    });
  }

  cancelEditAction() {
    this.passportForm.patchValue(this.originalDetails);
    this.cancelEdit.emit();
  }

  onRelationshipChange(event: any) {
    const relationship = event?.value || event;
    this.sendRelation.emit(relationship);
  }

  updatePassportDetails() {
    // Ensure validators are up to date based on current form values
    const documentType = this.passportForm.get('documentType')?.value || 'passport';
    // Use getRawValue() to get disabled field values (nationality is disabled when isMember is true)
    const nationality = this.passportForm.getRawValue().nationality || this.passportForm.get('nationality')?.value || '';

    // Update validators for gender and relationship based on isMember
    const genderControl = this.passportForm.get('gender');
    const relationshipControl = this.passportForm.get('relationship');

    if (genderControl) {
      genderControl.clearValidators();
      if (this.isMember) {
        genderControl.setValidators([Validators.required]);
      }
      genderControl.updateValueAndValidity();
    }

    if (relationshipControl) {
      relationshipControl.clearValidators();
      if (this.isMember) {
        relationshipControl.setValidators([Validators.required]);
      }
      relationshipControl.updateValueAndValidity();
    }

    // Update validators based on current document type
    this.updateValidatorsForDocumentType(documentType);

    // Update validators based on nationality
    this.updateValidatorsForNationality(nationality);

    // Re-validate the form
    this.passportForm.updateValueAndValidity();

    if (this.passportForm.valid) {
      // Use getRawValue() to include disabled fields (like nationality when isMember is true)
      const formData = this.passportForm.getRawValue();

      // If this is a member component, emit data to parent instead of making API call
      if (this.isMember) {
        const isSaudi =
          formData.nationality === 'Saudi Arabia' ||
          formData.nationality === 'Saudi';

        // Emit basic details
        const basicData = {
          completionPercentage: 0,
          firstName: formData.firstName,
          middleName: formData.middleName,
          lastName: formData.lastName,
          gender: formData.gender,
          dateOfBirth: this.formatDate(formData.dateOfBirth),
          title: this.gettitleName(formData.title),
          role: formData.role || '',
        };

        // Emit relationship
        this.sendRelation.emit(formData.relationship);

        // Emit passport/iqama data
        const passportData = {
          // Basic fields
          title: this.gettitleName(formData.title),
          firstName: formData.firstName,
          middleName: formData.middleName,
          lastName: formData.lastName,
          gender: formData.gender,
          relationship: formData.relationship,

          // Passport fields
          passportNumber: formData.passport_number || '',
          issuingCountry: formData.issuingCountry || '',
          dateOfIssue: formData.issue_date || '',
          dateOfExpiration: formData.passport_expiry_date || '',
          dateOfBirth: formData.dateOfBirth || '',
          nationality: formData.nationality || '',
          countryOfResidence: formData.countryOfResidence || '',
          emailAddress: formData.emailAddress || '',
          countryCode: formData.countryCode || '+966',
          mobileNumber: formData.mobileNumber || '',
          confirmation: formData.confirmation || false,

          // API format fields
          identity: formData.identity || '',
          identity_name: formData.identity_name || '',
          passport_name: formData.passport_name || '',
          passport_number: formData.passport_number || '',
          passport_expiry_date: formData.passport_expiry_date || '',
          passport_country_id: formData.passport_country_id || null,
          issue_date: formData.issue_date || '',

          // National ID fields (for Saudi nationals)
          national_name: isSaudi ? formData.national_name || '' : '',
          national_number: isSaudi ? formData.national_number || '' : '',
          national_expiry_date: isSaudi
            ? formData.national_expiry_date || ''
            : '',
          national_issue_date: isSaudi
            ? formData.national_issue_date || ''
            : '',

          // Iqama fields (for non-Saudi nationals)
          iqama_name: !isSaudi ? formData.iqama_name || '' : '',
          iqama_number: !isSaudi ? formData.iqama_number || '' : '',
          iqama_expiry_date: !isSaudi ? formData.iqama_expiry_date || '' : '',
          iqama_issue_date: !isSaudi ? formData.iqama_issue_date || '' : '',
          iqama_country_id: !isSaudi ? formData.iqama_country_id || null : null,

          // Additional fields
          is_emergency_contact: formData.is_emergency_contact || false,
          notes: formData.notes || '',
          saudi_national: isSaudi,
        };



        // Emit the passport data (which will be combined with basic data in the member component)
        this.dataToParent.emit(passportData);
        return;
      }

      // Original API call logic for non-member components
      // Prepare the data for API submission - include ALL fields
      const profileData = {
        // Basic details - use form values (updated by user), fallback to original if not changed
        title_id: formData.title || this.originalDetails.title || '',
        first_name: formData.firstName || this.originalDetails.firstName || '',
        middle_name: formData.middleName || this.originalDetails.middleName || '',
        last_name: formData.lastName || this.originalDetails.lastName || '',
        date_of_birth: formData.dateOfBirth ? this.formatDate(formData.dateOfBirth) : (this.originalDetails.dateOfBirth || ''),
        nationality: formData.nationality || this.originalDetails.nationality || '',
        country_of_residence: formData.countryOfResidence || this.originalDetails.countryOfResidence || '',
        email: formData.emailAddress || this.originalDetails.emailAddress || '',
        country_code: formData.countryCode || this.originalDetails.countryCode || '+966',
        phone_number: formData.mobileNumber || this.originalDetails.mobileNumber || '',

        // Identity fields - update with new values from form
        identity: formData.documentType || this.originalDetails.identity,
        identity_name:
          formData.passport_name || this.originalDetails.passport_name,
        passport_name:
          formData.passport_name || this.originalDetails.passport_name,
        passport_number:
          formData.passport_number || this.originalDetails.passport_number,
        passport_expiry_date:
          formData.passport_expiry_date ||
          this.originalDetails.passport_expiry_date,
        issue_date: formData.issue_date || this.originalDetails.issue_date,
        national_name:
          formData.national_name || this.originalDetails.national_name,
        national_number:
          formData.national_number || this.originalDetails.national_number,
        national_expiry_date:
          formData.national_expiry_date ||
          this.originalDetails.national_expiry_date,
        national_issue_date:
          formData.national_issue_date ||
          this.originalDetails.national_issue_date,
        iqama_name: formData.iqama_name || this.originalDetails.iqama_name,
        iqama_number:
          formData.iqama_number || this.originalDetails.iqama_number,
        iqama_expiry_date:
          formData.iqama_expiry_date || this.originalDetails.iqama_expiry_date,
        iqama_issue_date:
          formData.iqama_issue_date || this.originalDetails.iqama_issue_date,
        saudi_national:
          formData.saudi_national ?? this.originalDetails.saudi_national,
      };

      this.profileService.updateStaffProfile(profileData).pipe(takeUntil(this.destroy$)).subscribe({
        next: (data: any) => {
          this.snackService.success(this.translationService.instant('IDENTITY_DETAILS_UPDATED_SUCCESS'));
          this.dataUpdated.emit(); // Emit event to reload data
          this.cancelEdit.emit();
        },
        error: (error) => {
          this.snackService.error(
            this.translationService.instant('PROFILE_UPDATE_ERROR')
          );
        },
      });
    } else {
      // Mark all fields as touched to show validation errors
      this.passportForm.markAllAsTouched();

      // Get all form errors
      const errors = this.getFormErrors();

      // Show error messages to user
      if (errors.length > 0) {
        // Show first error in snackbar
        this.snackService.error(errors[0]);

        // Also log all errors for debugging
        console.error('Form validation errors:', errors);
      } else {
        // Fallback message if no specific errors found
        this.snackService.error(
          this.translationService.instant('PLEASE_FILL_IN_ALL_REQUIRED_FIELDS')
        );
      }

      // Trigger change detection to update error displays
      this.cdr.markForCheck();

      // Scroll to first error field
      const firstErrorField = Object.keys(this.passportForm.controls).find(
        key => this.passportForm.get(key)?.invalid && this.passportForm.get(key)?.touched
      );
      if (firstErrorField) {
        const element = document.querySelector(`[formControlName="${firstErrorField}"]`);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }
    }
  }

  addMorePassport() {
    // Implement add more passport logic
  }

  onDocumentTypeChange() {
    const docType = this.passportForm.get('documentType')?.value;
    this.selectedDocumentType.set(docType);
    this.updateValidatorsForDocumentType(docType);
    this.cdr.markForCheck();
  }

  updateValidatorsForDocumentType(documentType: string) {
    const requiredFields = this.getRequiredFieldsForDocumentType(documentType);

    // Reset all validators first
    Object.keys(this.passportForm.controls).forEach((key) => {
      const control = this.passportForm.get(key);
      if (control) {
        // Remove all validators
        control.clearValidators();

        // Add back validators based on field type and if it's required for current document type
        if (requiredFields.includes(key)) {
          if (key === 'firstName' || key === 'lastName') {
            control.setValidators([
              Validators.required,
              Validators.minLength(2),
            ]);
          } else if (key === 'emailAddress') {
            control.setValidators([Validators.required, Validators.email]);
          } else if (
            key === 'passport_name' ||
            key === 'national_name' ||
            key === 'iqama_name'
          ) {
            control.setValidators([
              Validators.required,
              Validators.minLength(2),
            ]);
          } else if (key === 'passport_number') {
            control.setValidators([
              Validators.required,
              Validators.pattern(/^[A-Za-z0-9]{1,10}$/),
              Validators.maxLength(10),
            ]);
          } else if (key === 'national_number') {
            control.setValidators([
              Validators.required,
              Validators.pattern(/^1[0-9]{9}$/),
            ]);
          } else if (key === 'iqama_number') {
            control.setValidators([
              Validators.required,
              Validators.pattern(/^2[0-9]{9}$/),
            ]);
          } else if (key === 'mobileNumber') {
            control.setValidators([
              Validators.required,
              this.saudiPhoneValidator.bind(this),
            ]);
          } else if (key === 'confirmation') {
            control.setValidators([Validators.requiredTrue]);
          } else {
            control.setValidators([Validators.required]);
          }
        } else {
          // For non-required fields, add minimal validators
          if (key === 'emailAddress') {
            control.setValidators([Validators.email]);
          } else if (key === 'passport_number') {
            control.setValidators([
              Validators.pattern(/^[A-Za-z0-9]{1,10}$/),
              Validators.maxLength(10),
            ]);
          } else if (key === 'national_number') {
            control.setValidators([Validators.pattern(/^1[0-9]{9}$/)]);
          } else if (key === 'iqama_number') {
            control.setValidators([Validators.pattern(/^2[0-9]{9}$/)]);
          }
        }

        control.updateValueAndValidity();
      }
    });
  }

  updateValidatorsForNationality(nationality: string) {
    const isSaudi = nationality === 'Saudi Arabia' || nationality === 'Saudi';

    // Get National ID fields
    const nationalIdFields = [
      'national_name',
      'national_number',
      'national_expiry_date',
      'national_issue_date',
    ];

    // Get Iqama fields
    const iqamaFields = [
      'iqama_name',
      'iqama_number',
      'iqama_expiry_date',
      'iqama_issue_date',
    ];

    // Update National ID field validators
    nationalIdFields.forEach((fieldName) => {
      const control = this.passportForm.get(fieldName);
      if (control) {
        control.clearValidators();
        if (isSaudi) {
          // Make National ID fields required for Saudi nationals
          if (fieldName === 'national_name') {
            control.setValidators([
              Validators.required,
              Validators.minLength(2),
            ]);
          } else if (fieldName === 'national_number') {
            control.setValidators([
              Validators.required,
              Validators.pattern(/^1[0-9]{9}$/),
            ]);
          } else {
            control.setValidators([Validators.required]);
          }
        } else {
          // Make National ID fields not required for non-Saudi nationals
          if (fieldName === 'national_number') {
            control.setValidators([Validators.pattern(/^1[0-9]{9}$/)]);
          }
        }
        control.updateValueAndValidity();
      }
    });

    // Update Iqama field validators
    iqamaFields.forEach((fieldName) => {
      const control = this.passportForm.get(fieldName);
      if (control) {
        control.clearValidators();
        if (!isSaudi) {
          // Make Iqama fields required for non-Saudi nationals
          if (fieldName === 'iqama_name') {
            control.setValidators([
              Validators.required,
              Validators.minLength(2),
            ]);
          } else if (fieldName === 'iqama_number') {
            control.setValidators([
              Validators.required,
              Validators.pattern(/^2[0-9]{9}$/),
            ]);
          } else {
            control.setValidators([Validators.required]);
          }
        } else {
          // Make Iqama fields not required for Saudi nationals
          if (fieldName === 'iqama_number') {
            control.setValidators([Validators.pattern(/^2[0-9]{9}$/)]);
          }
        }
        control.updateValueAndValidity();
      }
    });
  }

  getRequiredFieldsForDocumentType(documentType: string): string[] {
    const baseFields = [
      'firstName',
      'lastName',
      'dateOfBirth',
      'nationality',
      'countryOfResidence',
      'emailAddress',
      'countryCode',
      'mobileNumber',
      'confirmation',
    ];

    // Only add relationship and gender if it's a member
    if (this.isMember) {
      baseFields.push('relationship', 'gender');
    }

    switch (documentType) {
      case 'passport':
        return [
          ...baseFields,
          'passport_name',
          'passport_number',
          'passport_expiry_date',
          'issue_date',
        ];
      case 'national_id':
        return [
          ...baseFields,
          'national_name',
          'national_number',
          'national_expiry_date',
          'national_issue_date',
        ];
      case 'iqama':
        return [
          ...baseFields,
          'iqama_name',
          'iqama_number',
          'iqama_expiry_date',
          'iqama_issue_date',
        ];
      default:
        return baseFields;
    }
  }

  getFormErrors(): string[] {
    const errors: string[] = [];
    const form = this.passportForm;
    const documentType =
      this.passportForm.get('documentType')?.value || 'passport';

    // Define which fields are required for each document type
    const requiredFields = this.getRequiredFieldsForDocumentType(documentType);

    Object.keys(form.controls).forEach((key) => {
      // Only validate fields that are required for the current document type
      if (!requiredFields.includes(key)) {
        return;
      }

      const control = form.get(key);
      // Check for errors - include both touched and invalid controls (for form submission)
      if (control && control.errors && (control.touched || control.invalid)) {
        if (control.errors['required']) {
          errors.push(
            `${this.getFieldDisplayName(key)} ${this.translationService.instant(
              'IS_REQUIRED'
            )}`
          );
        } else if (control.errors['minlength']) {
          errors.push(
            `${this.getFieldDisplayName(key)} ${this.translationService.instant(
              'MUST_BE_AT_LEAST'
            )} ${control.errors['minlength'].requiredLength
            } ${this.translationService.instant('CHARACTERS')}`
          );
        } else if (control.errors['email']) {
          errors.push(
            `${this.getFieldDisplayName(key)} ${this.translationService.instant(
              'MUST_BE_A_VALID_EMAIL_ADDRESS'
            )}`
          );
        } else if (control.errors['requiredTrue']) {
          errors.push(
            this.translationService.instant(
              'YOU_MUST_CONFIRM_ALL_DETAILS_ARE_CORRECT'
            )
          );
        } else if (control.errors['maxlength']) {
          if (key === 'passport_number') {
            errors.push(
              this.translationService.instant(
                'PASSPORT_NUMBER_MUST_BE_MAXIMUM_10_CHARACTERS'
              )
            );
          } else {
            errors.push(
              `${this.getFieldDisplayName(
                key
              )} ${this.translationService.instant('IS_TOO_LONG')}`
            );
          }
        } else if (control.errors['pattern']) {
          if (key === 'passport_number') {
            errors.push(
              this.translationService.instant(
                'PASSPORT_NUMBER_MUST_CONTAIN_ONLY_LETTERS_AND_NUMBERS_MAX_10_CHARACTERS'
              )
            );
          } else if (key === 'national_number') {
            errors.push(
              this.translationService.instant(
                'NATIONAL_ID_MUST_BE_10_DIGITS_STARTING_WITH_1'
              )
            );
          } else if (key === 'iqama_number') {
            errors.push(
              this.translationService.instant(
                'IQAMA_NUMBER_MUST_BE_10_DIGITS_STARTING_WITH_2'
              )
            );
          } else {
            errors.push(
              `${this.getFieldDisplayName(
                key
              )} ${this.translationService.instant('FORMAT_IS_INVALID')}`
            );
          }
        } else if (control.errors['saudiPhoneInvalid']) {
          errors.push(
            this.translationService.instant(
              'SAUDI_PHONE_NUMBER_MUST_BE_9_DIGITS_STARTING_WITH_5'
            )
          );
        } else if (control.errors['phoneInvalid']) {
          errors.push(
            this.translationService.instant('PHONE_NUMBER_MUST_BE_10_15_DIGITS')
          );
        }
      }
    });

    return errors;
  }

  getFieldDisplayName(key: string): string {
    const displayNames: { [key: string]: string } = {
      title: this.translationService.instant('TITLE'),
      firstName: this.translationService.instant('FIRST_NAME'),
      middleName: this.translationService.instant('MIDDLE_NAME'),
      lastName: this.translationService.instant('LAST_NAME'),
      gender: this.translationService.instant('GENDER'),
      relationship: this.translationService.instant('RELATIONSHIP'),
      passportNumber: this.translationService.instant('PASSPORT_NUMBER'),
      issuingCountry: this.translationService.instant(
        'PASSPORT_ISSUING_COUNTRY'
      ),
      dateOfIssue: this.translationService.instant('DATE_OF_ISSUE'),
      dateOfExpiration: this.translationService.instant('DATE_OF_EXPIRATION'),
      dateOfBirth: this.translationService.instant('DATE_OF_BIRTH'),
      nationality: this.translationService.instant('NATIONALITY'),
      countryOfResidence: this.translationService.instant(
        'COUNTRY_OF_RESIDENCE'
      ),
      emailAddress: this.translationService.instant('EMAIL_ADDRESS'),
      countryCode: this.translationService.instant('COUNTRY_CODE'),
      mobileNumber: this.translationService.instant('MOBILE_NUMBER'),
      confirmation: this.translationService.instant('CONFIRMATION'),
      // Identity fields
      documentType: this.translationService.instant('SELECT_DOCUMENT_TYPE'),
      passport_name: this.translationService.instant('PASSPORT_NAME'),
      passport_number: this.translationService.instant('PASSPORT_NUMBER'),
      passport_expiry_date: this.translationService.instant(
        'PASSPORT_EXPIRY_DATE'
      ),
      issue_date: this.translationService.instant('ISSUE_DATE'),
      national_name: this.translationService.instant('NATIONAL_ID_NAME'),
      national_number: this.translationService.instant('NATIONAL_ID_NUMBER'),
      national_expiry_date: this.translationService.instant(
        'NATIONAL_ID_EXPIRY_DATE'
      ),
      national_issue_date: this.translationService.instant(
        'NATIONAL_ID_ISSUE_DATE'
      ),
      iqama_name: this.translationService.instant('IQAMA_NAME'),
      iqama_number: this.translationService.instant('IQAMA_NUMBER'),
      iqama_expiry_date: this.translationService.instant('IQAMA_EXPIRY_DATE'),
      iqama_issue_date: this.translationService.instant('IQAMA_ISSUE_DATE'),
      saudi_national: this.translationService.instant('SAUDI_NATIONAL'),
    };
    return displayNames[key] || key;
  }

  hasError(fieldName: string): boolean {
    const field = this.passportForm.get(fieldName);
    return !!(field && field.errors && field.touched);
  }

  getErrorMessage(fieldName: string): string {
    const field = this.passportForm.get(fieldName);
    if (field && field.errors && field.touched) {
      if (field.errors['required']) {
        return `${this.getFieldDisplayName(
          fieldName
        )} ${this.translationService.instant('IS_REQUIRED')}`;
      } else if (field.errors['minlength']) {
        return `${this.getFieldDisplayName(fieldName)} must be at least ${field.errors['minlength'].requiredLength
          } ${this.translationService.instant('CHARACTERS')}`;
      } else if (field.errors['email']) {
        return `${this.getFieldDisplayName(
          fieldName
        )} ${this.translationService.instant('MUST_BE_A_VALID_EMAIL_ADDRESS')}`;
      } else if (field.errors['maxlength']) {
        if (fieldName === 'passport_number') {
          return this.translationService.instant(
            'PASSPORT_NUMBER_MUST_BE_MAXIMUM_10_CHARACTERS'
          );
        }
        return `${this.getFieldDisplayName(
          fieldName
        )} ${this.translationService.instant('IS_TOO_LONG')}`;
      } else if (field.errors['pattern']) {
        if (fieldName === 'passport_number') {
          return this.translationService.instant(
            'PASSPORT_NUMBER_MUST_CONTAIN_ONLY_LETTERS_AND_NUMBERS_MAX_10_CHARACTERS'
          );
        } else if (fieldName === 'national_number') {
          return this.translationService.instant(
            'NATIONAL_ID_MUST_BE_10_DIGITS_STARTING_WITH_1'
          );
        } else if (fieldName === 'iqama_number') {
          return this.translationService.instant(
            'IQAMA_NUMBER_MUST_BE_10_DIGITS_STARTING_WITH_2'
          );
        }
        return `${this.getFieldDisplayName(
          fieldName
        )} ${this.translationService.instant('FORMAT_IS_INVALID')}`;
      } else if (field.errors['requiredTrue']) {
        return this.translationService.instant(
          'YOU_MUST_CONFIRM_ALL_DETAILS_ARE_CORRECT'
        );
      } else if (field.errors['saudiPhoneInvalid']) {
        return this.translationService.instant(
          'SAUDI_PHONE_NUMBER_MUST_BE_9_DIGITS_STARTING_WITH_5'
        );
      } else if (field.errors['phoneInvalid']) {
        return this.translationService.instant(
          'PHONE_NUMBER_MUST_BE_10_15_DIGITS'
        );
      }
    }

    return '';
  }
}
