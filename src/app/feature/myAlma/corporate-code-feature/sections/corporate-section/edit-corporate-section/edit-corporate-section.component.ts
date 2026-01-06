import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule,
  FormsModule,
} from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { Router, ActivatedRoute } from '@angular/router';
import { InputTextComponent } from '../../../../../../shared/components/inputs/input-text/input-text.component';
import { SelectInputComponent } from '../../../../../../shared/components/inputs/select-input/select-input.component';
import { CustomBtnComponent } from '../../../../../../shared/components/button/custom-btn/custom-btn.component';
import { CustomDatePickerComponent } from '../../../../../../shared/components/inputs/custom-date-picker/custom-date-picker.component';
import { PageHeadComponent } from '../../../../../../shared/components/page-head/page-head.component';
import { TextareaInputComponent } from '../../../../../../shared/components/inputs/textarea-input/textarea-input.component';
import { SnackbarService } from '../../../../../../shared/components/snackbar/snackbar.service';
import { CorporateCodeService } from '../../../services/corporate-code.service';
import { CorporateService } from '../../../../../corporate/corporate.service';
import {
  CorporateCode,
  CodeCategory,
  CodeProvider,
} from '../../../models/corporate-code.interface';
import { forkJoin } from 'rxjs';

@Component({
  selector: 'app-edit-corporate-section',
  imports: [
    CommonModule,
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
  templateUrl: './edit-corporate-section.component.html',
  styleUrl: './edit-corporate-section.component.css',
})
export class EditCorporateSectionComponent implements OnInit {
  corporateForm: FormGroup;
  newPromotionalText: string = '';
  promotionalTexts: string[] = [];

  // API data
  corporateCode: CorporateCode | null = null;
  codeCategories: CodeCategory[] = [];
  codeProviders: CodeProvider[] = [];
  isLoading = false;
  error: string | null = null;

  // Dropdown options
  corporateOptions: { value: string; label: string }[] = [];

  categoryOptions: { value: string; label: string }[] = [];

  providerOptions: { value: string; label: string }[] = [];

  travelTypeOptions = [
    { value: 'Business', label: 'Business' },
    { value: 'Personal', label: 'Personal' },
    { value: 'Lta', label: 'LTA' },
    { value: 'Guest', label: 'Guest' },
  ];

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private route: ActivatedRoute,
    private translate: TranslateService,
    private snackService: SnackbarService,
    private corporateCodeService: CorporateCodeService,
    private corporateService: CorporateService
  ) {
    this.corporateForm = this.fb.group({
      corporate: ['', [Validators.required]],
      code_category_id: ['', [Validators.required]],
      corporateCode: ['', [Validators.required]],
      validFrom: ['', [Validators.required]],
      expiresOn: ['', [Validators.required]],
      provider: ['', [Validators.required]],
      ppc: ['', [Validators.required]],
      travelType: ['', [Validators.required]],
      osiRemark: ['', [Validators.required]],
      promotional_text: [[]],
      isDeactivated: [false],
    });
  }

  ngOnInit() {
    // Load all dropdown data first, then load corporate data
    this.loadAllDropdownData();
  }

  loadCorporateData() {
    const id = this.route.snapshot.params['id'];
    if (id) {
      this.isLoading = true;
      this.error = null;

      this.corporateCodeService
        .getCorporateCodeById(parseInt(id, 10))
        .subscribe({
          next: (response) => {
            if (response.success) {
              this.corporateCode = response.data;
              this.populateForm();
            }
            this.isLoading = false;
          },
          error: (error) => {
            console.error('Error loading corporate code:', error);
            this.error = 'Failed to load corporate code';
            this.isLoading = false;
          },
        });
    }
  }

  loadCodeCategories() {
    this.corporateCodeService.getCodeCategories().subscribe({
      next: (response) => {
        if (response.success) {
          this.codeCategories = response.data.data;
          // Populate category options for airline field
          this.categoryOptions = this.codeCategories.map((category) => ({
            value: category.id.toString(),
            label: category.name,
          }));
        }
      },
      error: (error) => {
        console.error('Error loading code categories:', error);
      },
    });
  }

  loadCodeProviders() {
    this.corporateCodeService.getCodeProviders().subscribe({
      next: (response) => {
        if (response.success) {
          this.codeProviders = response.data.data;
          // Populate provider options from providers
          this.providerOptions = this.codeProviders.map((provider) => ({
            value: provider.id.toString(),
            label: provider.name,
          }));
        }
      },
      error: (error) => {
        console.error('Error loading code providers:', error);
      },
    });
  }

  loadAllDropdownData() {
    forkJoin({
      corporates: this.corporateService.getAllCorporates(),
      categories: this.corporateCodeService.getCodeCategories(),
      providers: this.corporateCodeService.getCodeProviders(),
    }).subscribe({
      next: (results: any) => {
        // Load corporates
        if (results.corporates?.data) {
          this.corporateOptions = results.corporates.data.map((corporate: any) => ({
            value: corporate.user_id.toString(),
            label: corporate.name,
          }));
        }

        // Load categories
        if (results.categories?.success && results.categories.data?.data) {
          this.codeCategories = results.categories.data.data;
          this.categoryOptions = this.codeCategories.map((category: any) => ({
            value: category.id.toString(),
            label: category.name,
          }));
        }

        // Load providers
        if (results.providers?.success && results.providers.data?.data) {
          this.codeProviders = results.providers.data.data;
          this.providerOptions = this.codeProviders.map((provider: any) => ({
            value: provider.id.toString(),
            label: provider.name,
          }));
        }

        // Now load corporate data after dropdowns are ready
        this.loadCorporateData();
      },
      error: (error) => {
        console.error('Error loading dropdown data:', error);
        // Still try to load corporate data even if dropdowns fail
        this.loadCorporateData();
      },
    });
  }

  populateForm() {
    if (this.corporateCode) {
      this.corporateForm.patchValue({
        corporate: this.corporateCode.corporate?.user_id?.toString() || this.corporateCode.corporate_id.toString(),
        code_category_id: this.corporateCode.code_category_id?.toString(),
        corporateCode: this.corporateCode.code,
        validFrom: this.corporateCode.validity_start_date
          ? new Date(this.corporateCode.validity_start_date)
              .toISOString()
              .split('T')[0]
          : '',
        expiresOn: this.corporateCode.validity_end_date
          ? new Date(this.corporateCode.validity_end_date)
              .toISOString()
              .split('T')[0]
          : '',
        provider: this.corporateCode.code_provider_id?.toString(),
        ppc: this.corporateCode.code_name,
        travelType: this.corporateCode.travel_type || '',
        osiRemark: this.corporateCode.description,
        promotional_text: (this.corporateCode as any).promotional_text || [],
        isDeactivated: !this.corporateCode.is_active,
      });

      // Populate promotional texts array for display
      this.promotionalTexts = (this.corporateCode as any).promotional_text || [];
    }
  }

  markFormGroupTouched() {
    Object.keys(this.corporateForm.controls).forEach((key) => {
      const control = this.corporateForm.get(key);
      control?.markAsTouched();
    });
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.corporateForm.get(fieldName);
    return !!(field && field.invalid && field.touched);
  }

  getFieldError(fieldName: string): string {
    const field = this.corporateForm.get(fieldName);
    if (field && field.errors && field.touched) {
      switch (fieldName) {
        case 'corporate':
          return this.translate.instant('CORPORATE_IS_REQUIRED');
        case 'airlineName':
          return this.translate.instant('AIRLINE_NAME_IS_REQUIRED');
        case 'corporateCode':
          return this.translate.instant('CORPORATE_CODE_IS_REQUIRED');
        case 'validFrom':
          return this.translate.instant('VALID_FROM_IS_REQUIRED');
        case 'expiresOn':
          return this.translate.instant('EXPIRES_ON_IS_REQUIRED');
        case 'provider':
          return this.translate.instant('PROVIDER_IS_REQUIRED');
        case 'ppc':
          return this.translate.instant('PPC_IS_REQUIRED');
        case 'travelType':
          return this.translate.instant('TRAVEL_TYPE_IS_REQUIRED');
        case 'osiRemark':
          return this.translate.instant('OSI_REMARK_IS_REQUIRED');
        default:
          return this.translate.instant('FIELD_IS_REQUIRED');
      }
    }
    return '';
  }

  onSave() {
    this.markFormGroupTouched();

    if (this.corporateForm.valid && this.corporateCode) {
      const formData = this.corporateForm.value;
      const updateData = {
        corporate_id: this.corporateCode.corporate_id, // Keep original corporate_id
        code_category_id: parseInt(formData.code_category_id),
        code_provider_id: parseInt(formData.provider),
        code: formData.corporateCode,
        code_name: formData.ppc,
        description: formData.osiRemark,
        travel_type: formData.travelType || null,
        promotional_text: formData.promotional_text || [],
        is_active: !formData.isDeactivated,
        validity_start_date: formData.validFrom || null,
        validity_end_date: formData.expiresOn || null,
      };

      this.corporateCodeService
        .updateCorporateCode(this.corporateCode.id, updateData)
        .subscribe({
          next: (response) => {
            if (response.success) {
              this.snackService.success(
                this.translate.instant('CORPORATE_UPDATED_SUCCESSFULLY')
              );
              this.router.navigate(['/alma/corporate-code/corporate']);
            }
          },
          error: (error) => {
            console.error('Error updating corporate code:', error);
            this.snackService.error(
              this.translate.instant('FAILED_TO_UPDATE_CORPORATE_CODE')
            );
          },
        });
    } else {
      this.snackService.error(
        this.translate.instant('PLEASE_FILL_IN_ALL_REQUIRED_FIELDS')
      );
    }
  }

  onCancel() {
    this.router.navigate(['/alma/corporate-code/corporate']);
  }

  addPromotionalText() {
    if (this.newPromotionalText.trim()) {
      this.promotionalTexts.push(this.newPromotionalText.trim());
      this.newPromotionalText = '';

      // Sync with form control
      this.corporateForm.patchValue({
        promotional_text: this.promotionalTexts
      });
    }
  }

  removePromotionalText(index: number) {
    this.promotionalTexts.splice(index, 1);

    // Sync with form control
    this.corporateForm.patchValue({
      promotional_text: this.promotionalTexts
    });
  }
}
