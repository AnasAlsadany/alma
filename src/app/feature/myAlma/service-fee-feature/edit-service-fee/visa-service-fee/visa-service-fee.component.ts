import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormGroup, FormBuilder, FormArray, Validators } from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ActivatedRoute, Router } from '@angular/router';
import { PageHeadComponent } from '../../../../../shared/components/page-head/page-head.component';
import { CustomBtnComponent } from '../../../../../shared/components/button/custom-btn/custom-btn.component';
import { SelectInputComponent } from '../../../../../shared/components/inputs/select-input/select-input.component';
import { InputTextComponent } from '../../../../../shared/components/inputs/input-text/input-text.component';
import { SnackbarService } from '../../../../../shared/components/snackbar/snackbar.service';
import { ServiceFeeFeatureService, ServiceFee } from '../../service-fee-feature.service';

interface VisaServiceFeeRange {
  range: string;
  amount: string;
  currency: 'SAR' | '%';
}

@Component({
  selector: 'app-visa-service-fee',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    TranslateModule,
    PageHeadComponent,
    CustomBtnComponent,
    SelectInputComponent,
    InputTextComponent
  ],
  templateUrl: './visa-service-fee.component.html',
  styleUrl: './visa-service-fee.component.css'
})
export class VisaServiceFeeComponent implements OnInit {
  visaServiceFeeForm: FormGroup;
  isEditMode: boolean = false;
  editData: any = null;

  // Display options
  displayOptions = [
    { value: 'booking_flow', label: 'THROUGHOUT_BOOKING_FLOW' },
    { value: 'reports_only', label: 'ONLY_IN_REPORTS' }
  ];

  // Visa-specific dropdown options
  categoryOptions = [
    { value: 'domestic', label: 'DOMESTIC' },
    { value: 'international', label: 'INTERNATIONAL' }
  ];

  modeOptions = [
    { value: 'booking', label: 'BOOKING' },
    { value: 'cancellation', label: 'CANCELLATION' },
    { value: 'modification', label: 'MODIFICATION' }
  ];

  classOptions = [
    { value: 'economy', label: 'ECONOMY' },
    { value: 'business', label: 'BUSINESS' },
    { value: 'first', label: 'FIRST' }
  ];

  roomCategoryOptions = [
    { value: 'standard', label: 'STANDARD' },
    { value: 'deluxe', label: 'DELUXE' },
    { value: 'premium', label: 'PREMIUM' },
    { value: 'suite', label: 'SUITE' }
  ];

  durationOptions = [
    { value: 'half_day', label: 'HALF_DAY' },
    { value: 'full_day', label: 'FULL_DAY' },
    { value: '3_5_days', label: '3_5_DAYS' },
    { value: '7_plus_days', label: '7_PLUS_DAYS' },
    { value: 'multi_day', label: 'MULTI_DAY' }
  ];

  countryOptions = [
    { value: 'saudi_arabia', label: 'SAUDI_ARABIA' },
    { value: 'uae', label: 'UAE' },
    { value: 'kuwait', label: 'KUWAIT' },
    { value: 'qatar', label: 'QATAR' },
    { value: 'bahrain', label: 'BAHRAIN' },
    { value: 'oman', label: 'OMAN' }
  ];

  constructor(
    private fb: FormBuilder,
    private translateService: TranslateService,
    private snackbarService: SnackbarService,
    private route: ActivatedRoute,
    private router: Router,
    private serviceFeeService: ServiceFeeFeatureService
  ) {
    this.visaServiceFeeForm = this.createForm();
  }

  ngOnInit() {
    this.route.params.subscribe(params => {
      const serviceType = params['serviceType'];
      const id = params['id'];

      if (id) {
        this.isEditMode = true;
        this.loadServiceFeeById(id);
      } else {
        this.isEditMode = false;
        this.loadVisaServiceFeeData();
      }
    });
  }

  loadServiceFeeById(id: string) {
    this.serviceFeeService.getServiceFeeById(id).subscribe((fee: ServiceFee) => {
      this.editData = fee;
      this.loadVisaServiceFeeData();
    }, error => {
      console.error('Error loading service fee:', error);
      this.snackbarService.error('Error loading service fee data');
    });
  }

  createForm(): FormGroup {
    return this.fb.group({
      displayServiceFee: ['booking_flow', Validators.required],

      // Visa basic details
      roomCategory: ['', Validators.required],
      duration: ['', Validators.required],

      // Service fee
      feeType: ['flat', Validators.required],
      serviceFeeAmount: ['0', Validators.required],
      serviceFeeCurrency: ['SAR'],
      serviceFeeRanges: this.fb.array([]),

      // Booking fee
      bookingFeeAmount: ['20', Validators.required],
      bookingFeeCurrency: ['SAR'],

      // Cancellation fee
      cancellationFeeAmount: ['0', Validators.required],
      cancellationFeeCurrency: ['SAR'],

      // Exception rules
      exceptions: this.fb.array([])
    });
  }

  loadVisaServiceFeeData() {
    if (this.isEditMode && this.editData) {
      // Load existing visa service fee data for editing
      this.visaServiceFeeForm.patchValue({
        displayServiceFee: this.editData.displayServiceFee || 'booking_flow',
        roomCategory: this.editData.roomCategory || 'standard',
        duration: this.editData.duration || 'full_day',
        serviceFeeAmount: this.editData.serviceFeeAmount || '0',
        serviceFeeCurrency: this.editData.serviceFeeCurrency || 'SAR',
        bookingFeeAmount: this.editData.bookingFeeAmount || '20',
        bookingFeeCurrency: this.editData.bookingFeeCurrency || 'SAR',
        cancellationFeeAmount: this.editData.cancellationFeeAmount || '0',
        cancellationFeeCurrency: this.editData.cancellationFeeCurrency || 'SAR'
      });
    } else {
      // Load default visa service fee data
      this.visaServiceFeeForm.patchValue({
        displayServiceFee: 'booking_flow',
        roomCategory: 'standard',
        duration: 'full_day',
        serviceFeeAmount: '0',
        serviceFeeCurrency: 'SAR',
        bookingFeeAmount: '20',
        bookingFeeCurrency: 'SAR',
        cancellationFeeAmount: '0',
        cancellationFeeCurrency: 'SAR'
      });
    }
  }

  // Method to set edit mode and data
  setEditMode(editData: any) {
    this.isEditMode = true;
    this.editData = editData;
    this.loadVisaServiceFeeData();
  }

  // Method to set create mode
  setCreateMode() {
    this.isEditMode = false;
    this.editData = null;
    this.loadVisaServiceFeeData();
  }

  get serviceFeeRanges(): FormArray {
    return this.visaServiceFeeForm.get('serviceFeeRanges') as FormArray;
  }

  get exceptions(): FormArray {
    const exceptions = this.visaServiceFeeForm.get('exceptions') as FormArray;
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
      roomCategory: ['', Validators.required],
      duration: ['', Validators.required],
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
    this.visaServiceFeeForm.patchValue({ feeType: type });

    if (type === 'range' && this.serviceFeeRanges.length === 0) {
      this.addServiceFeeRange();
    }
  }

  toggleCurrencyType(field: string, type: 'SAR' | '%') {
    this.visaServiceFeeForm.patchValue({ [field]: type });
  }

  onSave() {
    if (this.visaServiceFeeForm.valid) {
      const formData = this.visaServiceFeeForm.value;

      if (this.isEditMode && this.editData) {
        this.serviceFeeService.updateServiceFee(this.editData.id, formData).subscribe({
          next: (updatedFee) => {
            this.snackbarService.success(
              this.translateService.instant('VISA_SERVICE_FEE_UPDATED_SUCCESSFULLY')
            );
            this.router.navigate(['/alma/service-fee']);
          },
          error: (error) => {
            console.error('Error updating service fee:', error);
            this.snackbarService.error('Error updating service fee');
          }
        });
      } else {
        this.serviceFeeService.createServiceFee(formData).subscribe({
          next: (newFee) => {
            this.snackbarService.success(
              this.translateService.instant('VISA_SERVICE_FEE_CREATED_SUCCESSFULLY')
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
    const field = this.visaServiceFeeForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  getFieldError(fieldName: string): string {
    const field = this.visaServiceFeeForm.get(fieldName);
    if (field && field.errors) {
      if (field.errors['required']) {
        return this.translateService.instant('FIELD_IS_REQUIRED');
      }
    }
    return '';
  }

  markFormGroupTouched() {
    Object.keys(this.visaServiceFeeForm.controls).forEach(key => {
      const control = this.visaServiceFeeForm.get(key);
      control?.markAsTouched();
    });
  }
}
