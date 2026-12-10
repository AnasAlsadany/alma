import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule,
  FormsModule,
} from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { Router, ActivatedRoute } from '@angular/router';
import { forkJoin } from 'rxjs';
import { InputTextComponent } from '../../../../../../shared/components/inputs/input-text/input-text.component';
import { SelectInputComponent } from '../../../../../../shared/components/inputs/select-input/select-input.component';
import { CustomBtnComponent } from '../../../../../../shared/components/button/custom-btn/custom-btn.component';
import { CustomDatePickerComponent } from '../../../../../../shared/components/inputs/custom-date-picker/custom-date-picker.component';
import { PageHeadComponent } from '../../../../../../shared/components/page-head/page-head.component';
import { TextareaInputComponent } from '../../../../../../shared/components/inputs/textarea-input/textarea-input.component';
import { SnackbarService } from '../../../../../../shared/components/snackbar/snackbar.service';
import { CorporateCodeService } from '../../../services/corporate-code.service';
import {
  CorporateCode,
  CodeCategory,
  CodeProvider,
} from '../../../models/corporate-code.interface';
import { CorporateService } from '../../../../../corporate/corporate.service';

@Component({
  selector: 'app-edit-tmc',
  imports: [
    ReactiveFormsModule,
    FormsModule,
    TranslateModule,
    InputTextComponent,
    SelectInputComponent,
    CustomBtnComponent,
    CustomDatePickerComponent,
    PageHeadComponent,
    TextareaInputComponent,
  ],
  templateUrl: './edit-tmc.component.html',
  styleUrl: './edit-tmc.component.css',
})
export class EditTmcComponent implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly translate = inject(TranslateService);
  private readonly snackService = inject(SnackbarService);
  private readonly corporateCodeService = inject(CorporateCodeService);
  private readonly corporateService = inject(CorporateService);

  tmcForm: FormGroup = this.fb.group({
    code_category_id: ['', [Validators.required]],
    code_provider_id: ['', [Validators.required]],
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

  newPromotionalText = '';
  promotionalTexts: string[] = [];

  corporateCode: CorporateCode | null = null;
  codeCategories: CodeCategory[] = [];
  codeProviders: CodeProvider[] = [];
  isLoading = false;
  error: string | null = null;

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
    this.loadAllDropdownData();
  }

  loadAllDropdownData() {
    forkJoin({
      categories: this.corporateCodeService.getCodeCategories(),
      providers: this.corporateCodeService.getCodeProviders(),
      corporates: this.corporateService.getAllCorporates(),
    })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (responses) => {
          if (responses.categories.success) {
            this.codeCategories = responses.categories.data.data;
            this.categoryOptions = this.codeCategories.map((category) => ({
              value: category.id,
              label: category.name,
            }));
          }

          if (responses.providers.success) {
            this.codeProviders = responses.providers.data.data;
            this.providerOptions = this.codeProviders.map((provider) => ({
              value: provider.id,
              label: provider.name,
            }));
          }

          this.corporateOptions = responses.corporates.data.map(
            (corporate: any) => ({
              value: corporate.user_id,
              label: corporate.name,
            })
          );

          this.loadTmcData();
        },
        error: (error) => {
          console.error('Error loading dropdown data:', error);
          this.loadTmcData();
        },
      });
  }

  loadTmcData() {
    const id = this.route.snapshot.params['id'];
    if (id) {
      this.isLoading = true;
      this.error = null;

      this.corporateCodeService
        .getTmcCodeById(parseInt(id, 10))
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
          next: (response) => {
            if (response.success) {
              this.corporateCode = response.data;
              this.populateForm();
            }
            this.isLoading = false;
          },
          error: (error) => {
            console.error('Error loading TMC code:', error);
            this.error = this.translate.instant(
              'TMC.ERROR_FAILED_TO_LOAD_TMC_DATA'
            );
            this.isLoading = false;
          },
        });
    }
  }

  populateForm() {
    if (this.corporateCode) {
      this.tmcForm.patchValue({
        code_category_id: this.corporateCode.code_category_id,
        code_provider_id: this.corporateCode.code_provider_id,
        code: this.corporateCode.code,
        code_name: this.corporateCode.code_name,
        description: this.corporateCode.description || '',
        is_active: this.corporateCode.is_active,
        priority: this.corporateCode.priority || 1,
        commission_rate: this.corporateCode.commission_rate || 0,
        discount_rate: this.corporateCode.discount_rate || 0,
        validity_start_date: this.corporateCode.validity_start_date
          ? new Date(this.corporateCode.validity_start_date)
              .toISOString()
              .split('T')[0]
          : '',
        validity_end_date: this.corporateCode.validity_end_date
          ? new Date(this.corporateCode.validity_end_date)
              .toISOString()
              .split('T')[0]
          : '',
        ppc: (this.corporateCode as any).ppc || '',
        travel_type: (this.corporateCode as any).travel_type || '',
        promotional_text: (this.corporateCode as any).promotional_text || [],
        excluded_corporate_ids: this.getExcludedCorporateUserIds(),
      });

      this.promotionalTexts =
        (this.corporateCode as any).promotional_text || [];
    }
  }

  getExcludedCorporateUserIds(): number[] {
    if (
      this.corporateCode &&
      (this.corporateCode as any).excluded_corporate_users
    ) {
      return (this.corporateCode as any).excluded_corporate_users.map(
        (user: any) => user.id
      );
    }
    return [];
  }

  markFormGroupTouched() {
    Object.keys(this.tmcForm.controls).forEach((key) => {
      const control = this.tmcForm.get(key);
      control?.markAsTouched();
    });
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.tmcForm.get(fieldName);
    return !!(field && field.invalid && field.touched);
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

    const field = this.tmcForm.get(fieldName);
    if (field && field.errors && field.touched) {
      if (field.errors['required']) {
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
      if (field.errors['maxlength']) {
        const maxLength = field.errors['maxlength'].requiredLength;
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
      if (field.errors['min']) {
        return this.translate.instant('MIN_VALUE_ERROR');
      }
      if (field.errors['max']) {
        return this.translate.instant('MAX_VALUE_ERROR');
      }
    }
    return '';
  }

  onSave() {
    this.markFormGroupTouched();

    if (this.tmcForm.valid && this.corporateCode) {
      const formData = this.tmcForm.value;

      const updateData = {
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
        .updateTmcCode(this.corporateCode.id, updateData)
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
          next: (response) => {
            if (response.success) {
              this.snackService.success(
                this.translate.instant('TMC_UPDATED_SUCCESSFULLY')
              );
              this.router.navigate(['alma/corporate-code/tmc']);
            }
          },
          error: (error) => {
            console.error('❌ Error updating TMC code:', error);

            if (error.error && error.error.message) {
              this.snackService.error(error.error.message);
            } else if (error.error && error.error.errors) {
              const firstError = Object.values(error.error.errors)[0];
              if (Array.isArray(firstError) && firstError.length > 0) {
                this.snackService.error(firstError[0] as string);
              } else {
                this.snackService.error(
                  this.translate.instant('TMC.ERROR_FAILED_TO_UPDATE_TMC')
                );
              }
            } else {
              this.snackService.error(
                this.translate.instant('TMC.ERROR_FAILED_TO_UPDATE_TMC')
              );
            }
          },
        });
    } else {
      this.snackService.error(
        this.translate.instant('PLEASE_FILL_IN_ALL_REQUIRED_FIELDS')
      );
    }
  }

  onCancel() {
    this.router.navigate(['alma/corporate-code/tmc']);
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
