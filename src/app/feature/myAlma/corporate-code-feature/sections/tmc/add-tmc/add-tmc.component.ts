import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  FormsModule,
  ReactiveFormsModule,
  FormBuilder,
  FormGroup,
  Validators,
} from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { InputTextComponent } from '../../../../../../shared/components/inputs/input-text/input-text.component';
import { SelectInputComponent } from '../../../../../../shared/components/inputs/select-input/select-input.component';
import { CustomDatePickerComponent } from '../../../../../../shared/components/inputs/custom-date-picker/custom-date-picker.component';
import { CustomBtnComponent } from '../../../../../../shared/components/button/custom-btn/custom-btn.component';
import { PageHeadComponent } from '../../../../../../shared/components/page-head/page-head.component';
import { TextareaInputComponent } from '../../../../../../shared/components/inputs/textarea-input/textarea-input.component';
import { Router } from '@angular/router';
import { SnackbarService } from '../../../../../../shared/components/snackbar';
import { CorporateService } from '../../../../../corporate/corporate.service';
import { CorporateCodeService } from '../../../services/corporate-code.service';

@Component({
  selector: 'app-add-tmc',
  imports: [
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
  templateUrl: './add-tmc.component.html',
  styleUrl: './add-tmc.component.css',
})
export class AddTmcComponent implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly snackbarService = inject(SnackbarService);
  private readonly corporateService = inject(CorporateService);
  private readonly corporateCodeService = inject(CorporateCodeService);
  private readonly translate = inject(TranslateService);

  tmcForm: FormGroup = this.fb.group({
    code_category_id: ['', Validators.required],
    code_provider_id: ['', Validators.required],
    code: ['', [Validators.required, Validators.maxLength(20)]],
    code_name: ['', [Validators.required, Validators.maxLength(255)]],
    description: [''],
    is_active: [true],
    priority: [1],
    commission_rate: [0, [Validators.min(0), Validators.max(100)]],
    discount_rate: [0, [Validators.min(0), Validators.max(100)]],
    validity_start_date: [''],
    validity_end_date: [''],
    ppc: [''],
    travel_type: [''],
    promotional_text: [[]],
    excluded_corporate_ids: [[]],
  });

  promotionalTexts: string[] = [];
  newPromotionalText = '';

  categoryOptions: { value: any; label: any }[] = [];
  providerOptions: { value: any; label: any }[] = [];
  travelTypeOptions = [
    { value: 'Business', label: 'Business' },
    { value: 'Guest', label: 'Guest' },
    { value: 'Personal', label: 'Personal' },
    { value: 'Lta', label: 'LTA' },
  ];

  corporateOptions: { value: any; label: any }[] = [];

  ngOnInit() {
    this.corporateCodeService
      .getCodeCategories()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((response) => {
        if (response.success && response.data.data) {
          this.categoryOptions = response.data.data.map((category: any) => ({
            value: category.id,
            label: category.name,
          }));
        }
      });

    this.corporateCodeService
      .getCodeProviders()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((response) => {
        if (response.success && response.data.data) {
          this.providerOptions = response.data.data.map((provider: any) => ({
            value: provider.id,
            label: provider.name,
          }));
        }
      });

    this.corporateService
      .getAllCorporates()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((corporates) => {
        this.corporateOptions = corporates.data.map((corporate: any) => ({
          value: corporate.user_id,
          label: corporate.name,
        }));
      });
  }

  onSave() {
    this.markFormGroupTouched();

    if (this.tmcForm.valid) {
      const formData = this.tmcForm.value;

      const createData = {
        code_category_id: parseInt(formData.code_category_id),
        code_provider_id: parseInt(formData.code_provider_id),
        code: formData.code,
        code_name: formData.code_name,
        description: formData.description || null,
        is_active: formData.is_active,
        priority: parseInt(formData.priority) || 1,
        commission_rate: parseFloat(formData.commission_rate) || 0,
        discount_rate: parseFloat(formData.discount_rate) || 0,
        validity_start_date: formData.validity_start_date || null,
        validity_end_date: formData.validity_end_date || null,
        ppc: formData.ppc || null,
        travel_type: formData.travel_type || null,
        promotional_text: formData.promotional_text || [],
        excluded_corporate_ids: formData.excluded_corporate_ids || [],
      };

      this.corporateCodeService
        .createTmcCode(createData)
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
          next: () => {
            this.snackbarService.success('TMC code created successfully');
            this.router.navigate(['alma/corporate-code/tmc']);
          },
          error: (error) => {
            console.error('❌ Error creating TMC code:', error);
            this.snackbarService.error('Failed to create TMC code');
          },
        });
    } else {
      const errorMessage = this.translate.instant(
        'PLEASE_FILL_IN_ALL_REQUIRED_FIELDS'
      );
      this.snackbarService.error(errorMessage);
    }
  }

  markFormGroupTouched() {
    Object.keys(this.tmcForm.controls).forEach((key) => {
      const control = this.tmcForm.get(key);
      control?.markAsTouched();
    });
  }

  isFieldInvalid(fieldName: string): boolean {
    const control = this.tmcForm.get(fieldName);
    return !!(control && control.invalid && (control.dirty || control.touched));
  }

  getFieldError(fieldName: string): string {
    const formErrors = this.tmcForm.errors;

    if (
      formErrors &&
      formErrors['dateRange'] &&
      (fieldName === 'validity_start_date' || fieldName === 'validity_end_date')
    ) {
      return this.translate.instant('EXPIRES_ON_MUST_BE_AFTER_VALID_FROM');
    }

    const control = this.tmcForm.get(fieldName);
    if (control && control.errors && (control.dirty || control.touched)) {
      if (control.errors['required']) {
        switch (fieldName) {
          case 'code_category_id':
            return this.translate.instant('AIRLINE_NAME_IS_REQUIRED');
          case 'code':
            return this.translate.instant('CORPORATE_CODE_IS_REQUIRED');
          case 'validity_start_date':
            return this.translate.instant('VALID_FROM_IS_REQUIRED');
          case 'validity_end_date':
            return this.translate.instant('EXPIRES_ON_IS_REQUIRED');
          case 'code_provider_id':
            return this.translate.instant('PROVIDER_IS_REQUIRED');
          case 'code_name':
            return this.translate.instant('PPC_IS_REQUIRED');
          case 'travel_type':
            return this.translate.instant('TRAVEL_TYPE_IS_REQUIRED');
          case 'excluded_corporate_ids':
            return this.translate.instant('CORPORATE_IS_REQUIRED');
          case 'description':
            return this.translate.instant('OSI_REMARK_IS_REQUIRED');
          default:
            return this.translate.instant('FIELD_IS_REQUIRED');
        }
      }
      if (control.errors['email']) {
        return this.translate.instant('PLEASE_ENTER_VALID_EMAIL');
      }
      if (control.errors['maxlength']) {
        const maxLength = control.errors['maxlength'].requiredLength;
        if (fieldName === 'code') {
          return this.translate.instant('CORPORATE_CODE_MAX_LENGTH', {
            max: maxLength,
          });
        } else if (fieldName === 'code_name') {
          return this.translate.instant('CODE_NAME_MAX_LENGTH', {
            max: maxLength,
          });
        }
        return this.translate.instant('MAX_LENGTH_ERROR', { max: maxLength });
      }
      if (control.errors['min']) {
        return this.translate.instant('MIN_VALUE_ERROR');
      }
      if (control.errors['max']) {
        return this.translate.instant('MAX_VALUE_ERROR');
      }
    }
    return '';
  }

  onCancel() {
    this.router.navigate(['/alma/corporate-code/tmc']);
  }

  addPromotionalText() {
    if (this.newPromotionalText.trim()) {
      this.promotionalTexts.push(this.newPromotionalText.trim());
      this.newPromotionalText = '';
      this.tmcForm.patchValue({
        promotional_text: this.promotionalTexts,
      });
    }
  }

  removePromotionalText(index: number) {
    this.promotionalTexts.splice(index, 1);
    this.tmcForm.patchValue({
      promotional_text: this.promotionalTexts,
    });
  }
}
