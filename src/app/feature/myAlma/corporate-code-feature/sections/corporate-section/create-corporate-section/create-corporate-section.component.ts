import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormsModule,
  ReactiveFormsModule,
  FormBuilder,
  FormGroup,
  Validators,
} from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { Router } from '@angular/router';
import { SnackbarService } from '../../../../../../shared/components/snackbar';
import { InputTextComponent } from '../../../../../../shared/components/inputs/input-text/input-text.component';
import { SelectInputComponent } from '../../../../../../shared/components/inputs/select-input/select-input.component';
import { CustomDatePickerComponent } from '../../../../../../shared/components/inputs/custom-date-picker/custom-date-picker.component';
import { CustomBtnComponent } from '../../../../../../shared/components/button/custom-btn/custom-btn.component';
import { PageHeadComponent } from '../../../../../../shared/components/page-head/page-head.component';
import { TextareaInputComponent } from '../../../../../../shared/components/inputs/textarea-input/textarea-input.component';
import { CorporateService } from '../../../../../corporate/corporate.service';
import { CorporateCodeService } from '../../../services/corporate-code.service';
import { forkJoin } from 'rxjs';

@Component({
  selector: 'app-create-corporate-section',
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    TranslateModule,
    InputTextComponent,
    SelectInputComponent,
    CustomDatePickerComponent,
    CustomBtnComponent,
    PageHeadComponent,
    TextareaInputComponent,
  ],
  templateUrl: './create-corporate-section.component.html',
  styleUrl: './create-corporate-section.component.css',
})
export class CreateCorporateSectionComponent implements OnInit {
  corporateForm: FormGroup;
  promotionalTexts: string[] = [];
  newPromotionalText: string = '';

  // Options for dropdowns
  corporateOptions: { value: any; label: any }[] = [
    { value: '', label: 'Select Corporate' },
  ];

  airlineOptions = [];

  providerOptions = [];

  travelTypeOptions = [
    { value: 'Business', label: 'Business' },
    { value: 'Personal', label: 'Personal' },
    { value: 'Lta', label: 'LTA' },
    { value: 'Guest', label: 'Guest' },
  ];

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private snackbarService: SnackbarService,
    private translate: TranslateService,
    private corporateService: CorporateService,
    private corporateCodeService: CorporateCodeService
  ) {
    this.corporateForm = this.fb.group(
      {
        corporate: ['', Validators.required],
        airlineName: ['', Validators.required],
        corporateCode: ['', Validators.required],
        validFrom: ['', Validators.required],
        expiresOn: ['', Validators.required],
        provider: ['', Validators.required],
        ppc: ['', Validators.required],
        travelType: ['', Validators.required],
        osiRemark: ['', Validators.required],
        promotional_text: [[]],
        isDeactivated: [false],
      },
      { validators: this.dateRangeValidator }
    );
  }

  dateRangeValidator(form: FormGroup) {
    const validFrom = form.get('validFrom')?.value;
    const expiresOn = form.get('expiresOn')?.value;

    if (validFrom && expiresOn) {
      const startDate = new Date(validFrom);
      const endDate = new Date(expiresOn);

      if (endDate < startDate) {
        return { dateRange: true };
      }
    }

    return null;
  }

  ngOnInit() {
    forkJoin({
      corporates: this.corporateService.getAllCorporates(),
      categories: this.corporateCodeService.getCodeCategories(1, 100),
      providers: this.corporateCodeService.getCodeProviders(1, 100),
    }).subscribe({
      next: (results: any) => {
        // Corporates
        if (results.corporates?.data) {
          this.corporateOptions = results.corporates.data.map(
            (corporate: any) => ({
              value: corporate.user_id,
              label: corporate.name,
            })
          );
        }

        // Airline options come from categories
        if (results.categories?.success && results.categories.data?.data) {
          this.airlineOptions = results.categories.data.data.map(
            (cat: any) => ({
              value: cat.id,
              label: cat.name,
            })
          );
        }

        // Provider options
        if (results.providers?.success && results.providers.data?.data) {
          this.providerOptions = results.providers.data.data.map(
            (prov: any) => ({
              value: prov.id,
              label: prov.name,
            })
          );
        }
      },
      error: () => {
        const errorMessage = this.translate.instant('FAILED_TO_LOAD_DROPDOWNS');
        this.snackbarService.error(errorMessage);
      },
    });
  }

  onSave() {
    this.markFormGroupTouched();

    if (this.corporateForm.valid) {
      const formData = this.corporateForm.value;

      const corporateId = formData.corporate || null;

      if (!corporateId) {
        const errorMessage = this.translate.instant('PLEASE_SELECT_CORPORATE');
        this.snackbarService.error(errorMessage);
        return;
      }

      const createData = {
        corporate_id: corporateId,
        // Airline comes from categories endpoint
        code_category_id: formData.airlineName,
        // Provider comes from providers endpoint
        code_provider_id: formData.provider,
        code: formData.corporateCode,
        code_name: formData.ppc,
        description: formData.osiRemark,
        travel_type: formData.travelType || null,
        promotional_text: formData.promotional_text || [],
        is_active: !formData.isDeactivated,
        validity_start_date: formData.validFrom,
        validity_end_date: formData.expiresOn,
      };

      this.corporateCodeService.createCorporateCode(createData).subscribe({
        next: () => {
          const successMessage = this.translate.instant(
            'CORPORATE_CREATED_SUCCESSFULLY'
          );
          this.snackbarService.success(successMessage);
          this.router.navigate(['/alma/corporate-code']);
        },
        error: (err: any) => {
          const msg =
            err?.error?.message ||
            this.translate.instant('FAILED_TO_CREATE_CORPORATE_CODE');
          this.snackbarService.error(msg);
        },
      });
    } else {
      const errorMessage = this.translate.instant(
        'PLEASE_FILL_IN_ALL_REQUIRED_FIELDS'
      );
      this.snackbarService.error(errorMessage);
    }
  }

  onCancel() {
    this.router.navigate(['/alma/corporate-code']);
  }

  markFormGroupTouched() {
    Object.keys(this.corporateForm.controls).forEach((key) => {
      const control = this.corporateForm.get(key);
      control?.markAsTouched();
    });
  }

  isFieldInvalid(fieldName: string): boolean {
    const control = this.corporateForm.get(fieldName);
    const formErrors = this.corporateForm.errors;

    // Check for date range validation error
    if (
      formErrors &&
      formErrors['dateRange'] &&
      (fieldName === 'expiresOn' || fieldName === 'validFrom')
    ) {
      return true;
    }

    return !!(control && control.invalid && (control.dirty || control.touched));
  }

  getFieldError(fieldName: string): string {
    const control = this.corporateForm.get(fieldName);
    const formErrors = this.corporateForm.errors;

    // Check for date range validation error
    if (
      formErrors &&
      formErrors['dateRange'] &&
      (fieldName === 'expiresOn' || fieldName === 'validFrom')
    ) {
      return this.translate.instant('EXPIRES_ON_MUST_BE_AFTER_VALID_FROM');
    }

    if (control && control.errors && (control.dirty || control.touched)) {
      if (control.errors['required']) {
        let translationKey = '';
        switch (fieldName) {
          case 'corporate':
            translationKey = 'CORPORATE_IS_REQUIRED';
            break;
          case 'airlineName':
            translationKey = 'AIRLINE_NAME_IS_REQUIRED';
            break;
          case 'corporateCode':
            translationKey = 'CORPORATE_CODE_IS_REQUIRED';
            break;
          case 'validFrom':
            translationKey = 'VALID_FROM_IS_REQUIRED';
            break;
          case 'expiresOn':
            translationKey = 'EXPIRES_ON_IS_REQUIRED';
            break;
          case 'provider':
            translationKey = 'PROVIDER_IS_REQUIRED';
            break;
          case 'ppc':
            translationKey = 'PPC_IS_REQUIRED';
            break;
          case 'travelType':
            translationKey = 'TRAVEL_TYPE_IS_REQUIRED';
            break;
          case 'osiRemark':
            translationKey = 'OSI_REMARK_IS_REQUIRED';
            break;
          default:
            return `${fieldName} is required`;
        }
        const translatedMessage = this.translate.instant(translationKey);

        return translatedMessage;
      }
      if (control.errors['email']) {
        const translatedMessage = this.translate.instant(
          'PLEASE_ENTER_VALID_EMAIL'
        );
        return translatedMessage;
      }
      if (control.errors['minlength']) {
        return `${fieldName} must be at least ${control.errors['minlength'].requiredLength} characters`;
      }
      if (control.errors['maxlength']) {
        return `${fieldName} must not exceed ${control.errors['maxlength'].requiredLength} characters`;
      }
    }
    return '';
  }

  addPromotionalText() {
    if (this.newPromotionalText.trim()) {
      this.promotionalTexts.push(this.newPromotionalText.trim());
      this.newPromotionalText = '';

      // Sync with form control
      this.corporateForm.patchValue({
        promotional_text: this.promotionalTexts,
      });
    }
  }

  removePromotionalText(index: number) {
    this.promotionalTexts.splice(index, 1);

    // Sync with form control
    this.corporateForm.patchValue({
      promotional_text: this.promotionalTexts,
    });
  }
}
