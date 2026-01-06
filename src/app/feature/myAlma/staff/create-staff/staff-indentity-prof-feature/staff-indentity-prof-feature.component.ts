import { Component, Input, Output, EventEmitter, OnInit, OnChanges, SimpleChanges } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { InputTextComponent } from '../../../../../shared/components/inputs/input-text/input-text.component';
import { CustomDatePickerComponent } from '../../../../../shared/components/inputs/custom-date-picker/custom-date-picker.component';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

export interface StaffIdentityProof {
  identityType: 'passport' | 'national_id' | 'iqama';
  isSaudiNational: boolean;
  identityName: string;
  passportNumber: string;
  passportExpiryDate: Date | string;
  passportIssueDate: Date | string;
  nationalIdName: string;
  nationalIdNumber: string;
  nationalIdExpiryDate: Date | string;
  nationalIdIssueDate: Date | string;
  iqamaName: string;
  iqamaNumber: string;
  iqamaExpiryDate: Date | string;
  iqamaIssueDate: Date | string;
}

@Component({
  selector: 'app-staff-indentity-prof-feature',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    InputTextComponent,
    CustomDatePickerComponent,
    TranslateModule
  ],
  templateUrl: './staff-indentity-prof-feature.component.html',
  styleUrls: ['./staff-indentity-prof-feature.component.css' , '../create-staff.component.css']
})
export class StaffIdentityProofFeatureComponent implements OnInit, OnChanges {
  @Input() initialData: Partial<StaffIdentityProof> = {};
  @Input() nationality: string = '';
  @Output() dataChange = new EventEmitter<StaffIdentityProof>();
  @Output() formValid = new EventEmitter<boolean>();

  identityForm: FormGroup;

  constructor(private fb: FormBuilder, private translate: TranslateService) {
    this.identityForm = this.createForm();
  }

  ngOnInit(): void {
    this.updateIdentityTypes();
    this.updateFormWithInitialData();

    // Set initial validators based on nationality
    this.updateValidators(this.nationality === 'Saudi Arabia');

    // Subscribe to form changes
    this.identityForm.valueChanges.subscribe(() => {
      this.emitData();
    });

    // Subscribe to Saudi national toggle changes
    this.identityForm.get('isSaudiNational')?.valueChanges.subscribe((isSaudi) => {
      this.updateValidators(isSaudi);
    });

    // Initial emit
    this.emitData();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['initialData'] && !changes['initialData'].firstChange) {
      this.updateFormWithInitialData();
    }
    if (changes['nationality'] && !changes['nationality'].firstChange) {
      this.updateIdentityTypes();
      this.updateValidators(this.nationality === 'Saudi Arabia');
    }
  }

  private updateFormWithInitialData(): void {
    // Set default values, including default dates if not provided
    const formData = { ...this.initialData };

    // Set default dates for passport
    if (!formData.passportExpiryDate) {
      formData.passportExpiryDate = new Date(2030, 0, 1);
    }
    if (!formData.passportIssueDate) {
      formData.passportIssueDate = new Date(2020, 0, 1);
    }

    // Set default values for national ID
    if (!formData.nationalIdName) {
      formData.nationalIdName = '';
    }
    if (!formData.nationalIdExpiryDate) {
      formData.nationalIdExpiryDate = new Date(2030, 0, 1);
    }
    if (!formData.nationalIdIssueDate) {
      formData.nationalIdIssueDate = new Date(2020, 0, 1);
    }

    // Set default values for Iqama
    if (!formData.iqamaName) {
      formData.iqamaName = '';
    }
    if (!formData.iqamaExpiryDate) {
      formData.iqamaExpiryDate = new Date(2030, 0, 1);
    }
    if (!formData.iqamaIssueDate) {
      formData.iqamaIssueDate = new Date(2020, 0, 1);
    }

    this.identityForm.patchValue(formData);

    // Update validators based on nationality
    this.updateValidators(this.nationality === 'Saudi Arabia');
  }

  private createForm(): FormGroup {
    return this.fb.group({
      identityType: ['passport'], // Will be set automatically based on nationality
      isSaudiNational: [true, Validators.required],
      identityName: ['', [
        Validators.required,
        Validators.minLength(2),
        Validators.maxLength(100),
        Validators.pattern(/^[a-zA-Z\s\u0600-\u06FF]+$/)
      ]],
      // Passport fields (always shown)
      passportNumber: ['', [
        Validators.required,
        Validators.pattern(/^[A-Za-z0-9]{1,10}$/),
        Validators.maxLength(10)
      ]],
      passportExpiryDate: [new Date(2030, 0, 1), [
        Validators.required,
        this.dateNotInPastValidator
      ]],
      passportIssueDate: [new Date(2020, 0, 1), [
        Validators.required,
        this.dateNotInFutureValidator
      ]],
      // National ID fields (Saudi nationals)
      nationalIdName: ['', [
        Validators.minLength(2),
        Validators.maxLength(100),
        Validators.pattern(/^[a-zA-Z\s\u0600-\u06FF]+$/)
      ]],
      nationalIdNumber: ['', [
        Validators.pattern(/^1[0-9]{9}$/)
      ]],
      nationalIdExpiryDate: [new Date(2030, 0, 1), [
        this.dateNotInPastValidator
      ]],
      nationalIdIssueDate: [new Date(2020, 0, 1), [
        this.dateNotInFutureValidator
      ]],
      // Iqama fields (non-Saudi nationals)
      iqamaName: ['', [
        Validators.minLength(2),
        Validators.maxLength(100),
        Validators.pattern(/^[a-zA-Z\s\u0600-\u06FF]+$/)
      ]],
      iqamaNumber: ['', [
        Validators.pattern(/^2[0-9]{9}$/)
      ]],
      iqamaExpiryDate: [new Date(2030, 0, 1), [
        this.dateNotInPastValidator
      ]],
      iqamaIssueDate: [new Date(2020, 0, 1), [
        this.dateNotInFutureValidator
      ]]
    });
  }

  private emitData(): void {
    const formData = this.identityForm.value;
    this.dataChange.emit(formData);
    this.formValid.emit(this.identityForm.valid);
  }


  private updateValidators(isSaudi: boolean): void {
    const nationalIdName = this.identityForm.get('nationalIdName');
    const nationalIdNumber = this.identityForm.get('nationalIdNumber');
    const nationalIdExpiryDate = this.identityForm.get('nationalIdExpiryDate');
    const nationalIdIssueDate = this.identityForm.get('nationalIdIssueDate');
    const iqamaName = this.identityForm.get('iqamaName');
    const iqamaNumber = this.identityForm.get('iqamaNumber');
    const iqamaExpiryDate = this.identityForm.get('iqamaExpiryDate');
    const iqamaIssueDate = this.identityForm.get('iqamaIssueDate');

    if (isSaudi) {
      // Saudi national - make National ID fields required
      nationalIdName?.setValidators([Validators.required, Validators.minLength(2), Validators.maxLength(100), Validators.pattern(/^[a-zA-Z\s\u0600-\u06FF]+$/)]);
      nationalIdNumber?.setValidators([Validators.required, Validators.pattern(/^1[0-9]{9}$/)]);
      nationalIdExpiryDate?.setValidators([Validators.required, this.dateNotInPastValidator]);
      nationalIdIssueDate?.setValidators([Validators.required, this.dateNotInFutureValidator]);

      // Clear Iqama fields and remove validators
      iqamaName?.setValidators([]);
      iqamaNumber?.setValidators([]);
      iqamaExpiryDate?.setValidators([]);
      iqamaIssueDate?.setValidators([]);
      this.identityForm.patchValue({
        iqamaName: '',
        iqamaNumber: '',
        iqamaExpiryDate: new Date(2030, 0, 1),
        iqamaIssueDate: new Date(2020, 0, 1)
      });
    } else {
      // Non-Saudi - make Iqama fields required
      iqamaName?.setValidators([Validators.required, Validators.minLength(2), Validators.maxLength(100), Validators.pattern(/^[a-zA-Z\s\u0600-\u06FF]+$/)]);
      iqamaNumber?.setValidators([Validators.required, Validators.pattern(/^2[0-9]{9}$/)]);
      iqamaExpiryDate?.setValidators([Validators.required, this.dateNotInPastValidator]);
      iqamaIssueDate?.setValidators([Validators.required, this.dateNotInFutureValidator]);

      // Clear National ID fields and remove validators
      nationalIdName?.setValidators([]);
      nationalIdNumber?.setValidators([]);
      nationalIdExpiryDate?.setValidators([]);
      nationalIdIssueDate?.setValidators([]);
      this.identityForm.patchValue({
        nationalIdName: '',
        nationalIdNumber: '',
        nationalIdExpiryDate: new Date(2030, 0, 1),
        nationalIdIssueDate: new Date(2020, 0, 1)
      });
    }

    // Update validation for all affected fields
    [nationalIdName, nationalIdNumber, nationalIdExpiryDate, nationalIdIssueDate, iqamaName, iqamaNumber, iqamaExpiryDate, iqamaIssueDate]
      .forEach(control => control?.updateValueAndValidity());
  }

  private updateIdentityTypes(): void {
    // Automatically set identity type based on nationality
    if (this.nationality === 'Saudi Arabia') {
      // For Saudi nationals, automatically set to national_id
      this.identityForm.patchValue({
        identityType: 'national_id'
      });
    } else if (this.nationality && this.nationality !== '') {
      // For non-Saudi nationals, automatically set to iqama
      this.identityForm.patchValue({
        identityType: 'iqama'
      });
    }
  }

  // Custom validators
  private dateNotInPastValidator(control: any) {
    if (control.value) {
      const selectedDate = new Date(control.value);
      const today = new Date();
      today.setHours(0, 0, 0, 0); // Start of today

      if (selectedDate < today) {
        return { dateInPast: true };
      }
    }
    return null;
  }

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

  getFieldError(fieldName: string): string {
    const field = this.identityForm.get(fieldName);
    if (field?.errors && field.touched) {
      if (field.errors['required']) {
        return this.translate.instant('STAFF.VALIDATION.REQUIRED');
      }
      if (field.errors['minlength']) {
        return this.translate.instant('STAFF.VALIDATION.MIN_LENGTH', {
          min: field.errors['minlength'].requiredLength
        });
      }
      if (field.errors['maxlength']) {
        if (fieldName === 'passportNumber') {
          return this.translate.instant('STAFF.VALIDATION.PASSPORT_NUMBER_INVALID');
        }
        return this.translate.instant('STAFF.VALIDATION.MAX_LENGTH', {
          max: field.errors['maxlength'].requiredLength
        });
      }
      if (field.errors['pattern']) {
        if (fieldName === 'identityName') {
          return this.translate.instant('STAFF.VALIDATION.NAME_INVALID');
        }
        if (fieldName === 'passportNumber') {
          return this.translate.instant('STAFF.VALIDATION.PASSPORT_NUMBER_INVALID');
        }
        if (fieldName === 'nationalIdNumber') {
          return this.translate.instant('STAFF.VALIDATION.NATIONAL_ID_INVALID');
        }
        if (fieldName === 'nationalIdName') {
          return this.translate.instant('STAFF.VALIDATION.NAME_INVALID');
        }
        if (fieldName === 'iqamaNumber') {
          return this.translate.instant('STAFF.VALIDATION.IQAMA_INVALID');
        }
        if (fieldName === 'iqamaName') {
          return this.translate.instant('STAFF.VALIDATION.NAME_INVALID');
        }
        return this.translate.instant('STAFF.VALIDATION.REQUIRED');
      }
      if (field.errors['dateInPast']) {
        return this.translate.instant('STAFF.VALIDATION.DATE_PAST');
      }
      if (field.errors['dateInFuture']) {
        return this.translate.instant('STAFF.VALIDATION.DATE_FUTURE');
      }
    }
    return '';
  }

  private getFieldLabel(fieldName: string): string {
    const labels: { [key: string]: string } = {
      identityName: 'Name',
      passportNumber: 'Passport number',
      nationalIdNumber: 'National ID number',
      expiryDate: 'Expiry date',
      issueDate: 'Issue date'
    };
    return labels[fieldName] || fieldName;
  }

  get isSaudiNational(): boolean {
    return this.identityForm.get('isSaudiNational')?.value === true;
  }


  markAllFieldsAsTouched(): void {
    this.identityForm.markAllAsTouched();
  }
}
