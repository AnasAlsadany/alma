import { Component, DestroyRef, EventEmitter, inject, Input, OnInit, Output, ChangeDetectionStrategy, ChangeDetectorRef, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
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
export class EditPassportComponent implements OnInit {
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
  private readonly destroyRef = inject(DestroyRef);
  private readonly fb = inject(FormBuilder);
  private readonly globalService = inject(GlobalService);
  private readonly profileService = inject(ProfileService);
  private readonly snackService = inject(SnackbarService);
  private readonly translationService = inject(TranslationService);
  private readonly cdr = inject(ChangeDetectorRef);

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
  saudiPhoneValidator(control: AbstractControl): ValidationErrors | null {
    if (!control.value) {
      return null;
    }
    const phoneNumber = control.value.toString().trim();
    const countryCode = this.passportForm?.get('countryCode')?.value;
    if (countryCode === '+966') {
      const saudiPattern = /^5[0-9]{8}$/;
      if (!saudiPattern.test(phoneNumber)) {
        return { saudiPhoneInvalid: true };
      }
      return null;
    }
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
    this.globalService.getCountries().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (data: any) => {
        this.countryOptions.set(data.map((country: any) => ({
          value: country.id,
          label: country.name,
        })));
        this.cdr.markForCheck();
      },
    });
    this.globalService.getTitle().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (data: any) => {
        this.titleOptions.set(data.map((title: any) => ({
          value: title.id,
          label: title.name,
        })));
        if (this.passportForm) {
          let titleId = '';
          if (this.passportDetails?.title) {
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
          if (!titleId && this.titleOptions().length > 0) {
            titleId = String(this.titleOptions()[0].value);
          }
          this.passportForm.patchValue({ title: titleId });
        }
        this.cdr.markForCheck();
      },
    });
    this.initializeForm();
    const hasExistingData = this.passportDetails && (
      this.passportDetails.firstName ||
      this.passportDetails.passport_name ||
      this.passportDetails.passport_number ||
      this.passportDetails.national_name ||
      this.passportDetails.national_number ||
      this.passportDetails.iqama_name ||
      this.passportDetails.iqama_number
    );
    if (hasExistingData && !this.isMember) {
      this.disableBasicDetailsFields();
    }
    const initialDocumentType =
      this.passportForm.get('documentType')?.value || 'passport';
    this.updateValidatorsForDocumentType(initialDocumentType);
    const initialNationality =
      this.passportForm.get('nationality')?.value || '';
    this.updateValidatorsForNationality(initialNationality);
    this.passportForm.get('countryCode')?.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      this.passportForm.get('mobileNumber')?.updateValueAndValidity();
    });
    this.passportForm
      .get('nationality')
      ?.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((nationality) => {
        this.updateValidatorsForNationality(nationality);
      });
  }
  isEditMode(): boolean {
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
    const date = new Date(dateString);
    return isNaN(date.getTime()) ? null : date;
  }
  initializeForm() {
    let titleId = '';
    if (this.passportDetails?.title) {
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
    const documentType = this.passportForm.get('documentType')?.value || 'passport';
    const nationality = this.passportForm.getRawValue().nationality || this.passportForm.get('nationality')?.value || '';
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
    this.updateValidatorsForDocumentType(documentType);
    this.updateValidatorsForNationality(nationality);
    this.passportForm.updateValueAndValidity();
    if (this.passportForm.valid) {
      const formData = this.passportForm.getRawValue();
      if (this.isMember) {
        const isSaudi =
          formData.nationality === 'Saudi Arabia' ||
          formData.nationality === 'Saudi';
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
        this.sendRelation.emit(formData.relationship);
        const passportData = {
          title: this.gettitleName(formData.title),
          firstName: formData.firstName,
          middleName: formData.middleName,
          lastName: formData.lastName,
          gender: formData.gender,
          relationship: formData.relationship,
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
          identity: formData.identity || '',
          identity_name: formData.identity_name || '',
          passport_name: formData.passport_name || '',
          passport_number: formData.passport_number || '',
          passport_expiry_date: formData.passport_expiry_date || '',
          passport_country_id: formData.passport_country_id || null,
          issue_date: formData.issue_date || '',
          national_name: isSaudi ? formData.national_name || '' : '',
          national_number: isSaudi ? formData.national_number || '' : '',
          national_expiry_date: isSaudi
            ? formData.national_expiry_date || ''
            : '',
          national_issue_date: isSaudi
            ? formData.national_issue_date || ''
            : '',
          iqama_name: !isSaudi ? formData.iqama_name || '' : '',
          iqama_number: !isSaudi ? formData.iqama_number || '' : '',
          iqama_expiry_date: !isSaudi ? formData.iqama_expiry_date || '' : '',
          iqama_issue_date: !isSaudi ? formData.iqama_issue_date || '' : '',
          iqama_country_id: !isSaudi ? formData.iqama_country_id || null : null,
          is_emergency_contact: formData.is_emergency_contact || false,
          notes: formData.notes || '',
          saudi_national: isSaudi,
        };
        this.dataToParent.emit(passportData);
        return;
      }
      const profileData = {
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
      this.profileService.updateStaffProfile(profileData).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
        next: (data: any) => {
          this.snackService.success(this.translationService.instant('IDENTITY_DETAILS_UPDATED_SUCCESS'));
          this.dataUpdated.emit();
          this.cancelEdit.emit();
        },
        error: (error) => {
          this.snackService.error(
            this.translationService.instant('PROFILE_UPDATE_ERROR')
          );
        },
      });
    } else {
      this.passportForm.markAllAsTouched();
      const errors = this.getFormErrors();
      if (errors.length > 0) {
        this.snackService.error(errors[0]);
        console.error('Form validation errors:', errors);
      } else {
        this.snackService.error(
          this.translationService.instant('PLEASE_FILL_IN_ALL_REQUIRED_FIELDS')
        );
      }
      this.cdr.markForCheck();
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
  updateValidatorsForDocumentType(documentType: string) {
    const requiredFields = this.getRequiredFieldsForDocumentType(documentType);
    Object.keys(this.passportForm.controls).forEach((key) => {
      const control = this.passportForm.get(key);
      if (control) {
        control.clearValidators();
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
    const nationalIdFields = [
      'national_name',
      'national_number',
      'national_expiry_date',
      'national_issue_date',
    ];
    const iqamaFields = [
      'iqama_name',
      'iqama_number',
      'iqama_expiry_date',
      'iqama_issue_date',
    ];
    nationalIdFields.forEach((fieldName) => {
      const control = this.passportForm.get(fieldName);
      if (control) {
        control.clearValidators();
        if (isSaudi) {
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
          if (fieldName === 'national_number') {
            control.setValidators([Validators.pattern(/^1[0-9]{9}$/)]);
          }
        }
        control.updateValueAndValidity();
      }
    });
    iqamaFields.forEach((fieldName) => {
      const control = this.passportForm.get(fieldName);
      if (control) {
        control.clearValidators();
        if (!isSaudi) {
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
    const requiredFields = this.getRequiredFieldsForDocumentType(documentType);
    Object.keys(form.controls).forEach((key) => {
      if (!requiredFields.includes(key)) {
        return;
      }
      const control = form.get(key);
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
