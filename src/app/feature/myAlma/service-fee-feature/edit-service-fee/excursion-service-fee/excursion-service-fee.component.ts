import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ReactiveFormsModule, FormGroup, FormBuilder, FormArray, Validators } from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ActivatedRoute, Router } from '@angular/router';
import { PageHeadComponent } from '../../../../../shared/components/page-head/page-head.component';
import { CustomBtnComponent } from '../../../../../shared/components/button/custom-btn/custom-btn.component';
import { SelectInputComponent } from '../../../../../shared/components/inputs/select-input/select-input.component';
import { InputTextComponent } from '../../../../../shared/components/inputs/input-text/input-text.component';
import { SnackbarService } from '../../../../../shared/components/snackbar/snackbar.service';
import { ServiceFeeFeatureService, ServiceFee } from '../../service-fee-feature.service';

@Component({
  selector: 'app-excursion-service-fee',
  imports: [
    ReactiveFormsModule,
    TranslateModule,
    PageHeadComponent,
    CustomBtnComponent,
    SelectInputComponent,
    InputTextComponent
  ],
  templateUrl: './excursion-service-fee.component.html',
  styleUrl: './excursion-service-fee.component.css'
})
export class ExcursionServiceFeeComponent implements OnInit {
  isEditMode: boolean = false;
  editData: any = null;

  displayOptions = [
    { value: 'booking_flow', label: 'THROUGHOUT_BOOKING_FLOW' },
    { value: 'reports_only', label: 'ONLY_IN_REPORTS' }
  ];

  categoryOptions = [
    { value: 'domestic', label: 'DOMESTIC' },
    { value: 'international', label: 'INTERNATIONAL' }
  ];

  modeOptions = [
    { value: 'booking', label: 'BOOKING' },
    { value: 'cancellation', label: 'CANCELLATION' },
    { value: 'modification', label: 'MODIFICATION' }
  ];

  excursionTypeOptions = [
    { value: 'city_tour', label: 'CITY_TOUR' },
    { value: 'adventure', label: 'ADVENTURE' },
    { value: 'cultural', label: 'CULTURAL' },
    { value: 'nature', label: 'NATURE' },
    { value: 'historical', label: 'HISTORICAL' }
  ];

  durationOptions = [
    { value: 'half_day', label: 'HALF_DAY' },
    { value: 'full_day', label: 'FULL_DAY' },
    { value: 'multi_day', label: 'MULTI_DAY' },
    { value: 'weekend', label: 'WEEKEND' }
  ];

  classOptions = [
    { value: "economy", label: "ECONOMY" },
    { value: "business", label: "BUSINESS" },
    { value: "first", label: "FIRST" }
  ];

  countryOptions = [
    { value: 'saudi_arabia', label: 'SAUDI_ARABIA' },
    { value: 'uae', label: 'UAE' },
    { value: 'kuwait', label: 'KUWAIT' },
    { value: 'qatar', label: 'QATAR' },
    { value: 'bahrain', label: 'BAHRAIN' },
    { value: 'oman', label: 'OMAN' }
  ];

  private readonly destroyRef = inject(DestroyRef);
  private readonly fb = inject(FormBuilder);
  private readonly translateService = inject(TranslateService);
  private readonly snackbarService = inject(SnackbarService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly serviceFeeService = inject(ServiceFeeFeatureService);

  excursionServiceFeeForm: FormGroup = this.createForm();

  ngOnInit() {
    this.route.params.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(params => {
      const serviceType = params['serviceType'];
      const id = params['id'];

      if (id) {
        this.isEditMode = true;
        this.loadServiceFeeById(id);
      } else {
        this.isEditMode = false;
        this.loadExcursionServiceFeeData();
      }
    });
  }

  loadServiceFeeById(id: string) {
    this.serviceFeeService.getServiceFeeById(id).pipe(takeUntilDestroyed(this.destroyRef)).subscribe((fee: ServiceFee) => {
      this.editData = fee;
      this.loadExcursionServiceFeeData();
    }, error => {
      console.error('Error loading service fee:', error);
      this.snackbarService.error('Error loading service fee data');
    });
  }

  createForm(): FormGroup {
    return this.fb.group({
      displayServiceFee: ['booking_flow', Validators.required],

      category: ['', Validators.required],
      mode: ['', Validators.required],
      excursionType: ['', Validators.required],
      duration: ['', Validators.required],
      country: [''],

      feeType: ['flat', Validators.required],
      serviceFeeAmount: ['0', Validators.required],
      serviceFeeCurrency: ['SAR'],
      serviceFeeRanges: this.fb.array([]),

      bookingFeeAmount: ['20', Validators.required],
      bookingFeeCurrency: ['SAR'],

      cancellationFeeAmount: ['0', Validators.required],
      cancellationFeeCurrency: ['SAR'],

      exceptions: this.fb.array([])
    });
  }

  loadExcursionServiceFeeData() {
    if (this.isEditMode && this.editData) {
      this.excursionServiceFeeForm.patchValue({
        displayServiceFee: this.editData.displayServiceFee || 'booking_flow',
        category: this.editData.category || 'domestic',
        mode: this.editData.mode || 'booking',
        excursionType: this.editData.excursionType || 'city_tour',
        duration: this.editData.duration || 'full_day',
        country: this.editData.country || '',
        serviceFeeAmount: this.editData.serviceFeeAmount || '0',
        serviceFeeCurrency: this.editData.serviceFeeCurrency || 'SAR',
        bookingFeeAmount: this.editData.bookingFeeAmount || '20',
        bookingFeeCurrency: this.editData.bookingFeeCurrency || 'SAR',
        cancellationFeeAmount: this.editData.cancellationFeeAmount || '0',
        cancellationFeeCurrency: this.editData.cancellationFeeCurrency || 'SAR'
      });
    } else {
      this.excursionServiceFeeForm.patchValue({
        displayServiceFee: 'booking_flow',
        category: 'domestic',
        mode: 'booking',
        excursionType: 'city_tour',
        duration: 'full_day',
        serviceFeeAmount: '0',
        bookingFeeAmount: '20',
        cancellationFeeAmount: '0'
      });
    }
  }

  setEditMode(editData: any) {
    this.isEditMode = true;
    this.editData = editData;
    this.loadExcursionServiceFeeData();
  }

  setCreateMode() {
    this.isEditMode = false;
    this.editData = null;
    this.loadExcursionServiceFeeData();
  }

  get serviceFeeRanges(): FormArray {
    return this.excursionServiceFeeForm.get('serviceFeeRanges') as FormArray;
  }

  get exceptions(): FormArray {
    const exceptions = this.excursionServiceFeeForm.get('exceptions') as FormArray;
    return exceptions || this.fb.array([]);
  }

  addServiceFeeRange() {
    const rangeGroup = this.fb.group({
      range: ['00-00', Validators.required],
      amount: ['0', Validators.required],
      currency: ['SAR', Validators.required]
    });
    this.serviceFeeRanges.push(rangeGroup);
  }

  removeServiceFeeRange(index: number) {
    this.serviceFeeRanges.removeAt(index);
  }

  addException() {
    const exceptionGroup = this.fb.group({
      category: ['', Validators.required],
      mode: ['', Validators.required],
      excursionType: ['', Validators.required],
      duration: ['', Validators.required],
      country: [''],
      serviceFeeAmount: ['0', Validators.required],
      serviceFeeCurrency: ['SAR'],
      bookingFeeAmount: ['0', Validators.required],
      bookingFeeCurrency: ['SAR'],
      cancellationFeeAmount: ['0', Validators.required],
      cancellationFeeCurrency: ['SAR']
    });
    this.exceptions.push(exceptionGroup);
  }

  removeException(index: number) {
    this.exceptions.removeAt(index);
  }

  toggleFeeType(type: 'flat' | 'range') {
    this.excursionServiceFeeForm.patchValue({ feeType: type });

    if (type === 'range' && this.serviceFeeRanges.length === 0) {
      this.addServiceFeeRange();
    }
  }

  toggleCurrencyType(field: string, type: 'SAR' | '%') {
    this.excursionServiceFeeForm.patchValue({ [field]: type });
  }

  onSave() {
    if (this.excursionServiceFeeForm.valid) {
      const formData = this.excursionServiceFeeForm.value;

      if (this.isEditMode && this.editData) {
        this.serviceFeeService.updateServiceFee(this.editData.id, formData).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
          next: (updatedFee) => {
            this.snackbarService.success(
              this.translateService.instant('EXCURSION_SERVICE_FEE_UPDATED_SUCCESSFULLY')
            );
            this.router.navigate(['/alma/service-fee']);
          },
          error: (error) => {
            console.error('Error updating service fee:', error);
            this.snackbarService.error('Error updating service fee');
          }
        });
      } else {
        this.serviceFeeService.createServiceFee(formData).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
          next: (newFee) => {
            this.snackbarService.success(
              this.translateService.instant('EXCURSION_SERVICE_FEE_CREATED_SUCCESSFULLY')
            );
            this.router.navigate(['/alma/service-fee']);
          },
          error: (error) => {
            console.error('Error creating service fee:', error);
            this.snackbarService.error('Error creating service fee');
          }
        });
      }
    } else {
      this.markFormGroupTouched();
      this.snackbarService.error(
        this.translateService.instant('PLEASE_FILL_IN_ALL_REQUIRED_FIELDS')
      );
    }
  }

  onCancel() {
    this.router.navigate(['/alma/service-fee']);
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.excursionServiceFeeForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  getFieldError(fieldName: string): string {
    const field = this.excursionServiceFeeForm.get(fieldName);
    if (field && field.errors) {
      if (field.errors['required']) {
        return this.translateService.instant('FIELD_IS_REQUIRED');
      }
    }
    return '';
  }

  markFormGroupTouched() {
    Object.keys(this.excursionServiceFeeForm.controls).forEach(key => {
      const control = this.excursionServiceFeeForm.get(key);
      control?.markAsTouched();
    });
  }
}
