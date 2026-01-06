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

interface ESimServiceFeeRange {
  range: string;
  amount: string;
  currency: 'SAR' | '%';
}

@Component({
  selector: 'app-esim-service-fee',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    TranslateModule,
    PageHeadComponent,
    CustomBtnComponent,
    SelectInputComponent,
    InputTextComponent
  ],
  templateUrl: './esim-service-fee.component.html',
  styleUrl: './esim-service-fee.component.css'
})
export class ESimServiceFeeComponent implements OnInit {
  esimServiceFeeForm: FormGroup;
  isEditMode: boolean = false;
  editData: any = null;

  // Display options
  displayOptions = [
    { value: 'booking_flow', label: 'THROUGHOUT_BOOKING_FLOW' },
    { value: 'reports_only', label: 'ONLY_IN_REPORTS' }
  ];

  // eSim-specific dropdown options
  categoryOptions = [
    { value: 'domestic', label: 'DOMESTIC' },
    { value: 'international', label: 'INTERNATIONAL' }
  ];

  modeOptions = [
    { value: 'booking', label: 'BOOKING' },
    { value: 'cancellation', label: 'CANCELLATION' },
    { value: 'modification', label: 'MODIFICATION' }
  ];

  coverageTypeOptions = [
    { value: 'local', label: 'LOCAL' },
    { value: 'regional', label: 'REGIONAL' },
    { value: 'global', label: 'GLOBAL' }
  ];

  dataTypeOptions = [
    { value: 'data_only', label: 'DATA_ONLY' },
    { value: 'voice_data', label: 'VOICE_DATA' },
    { value: 'unlimited', label: 'UNLIMITED' }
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

  constructor(
    private fb: FormBuilder,
    private translateService: TranslateService,
    private snackbarService: SnackbarService,
    private route: ActivatedRoute,
    private router: Router,
    private serviceFeeService: ServiceFeeFeatureService
  ) {
    this.esimServiceFeeForm = this.createForm();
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
        this.loadESimServiceFeeData();
      }
    });
  }

  loadServiceFeeById(id: string) {
    this.serviceFeeService.getServiceFeeById(id).subscribe((fee: ServiceFee) => {
      this.editData = fee;
      this.loadESimServiceFeeData();
    }, error => {
      console.error('Error loading service fee:', error);
      this.snackbarService.error('Error loading service fee data');
    });
  }

  createForm(): FormGroup {
    return this.fb.group({
      displayServiceFee: ['booking_flow', Validators.required],

      // eSim basic details
      category: ['', Validators.required],
      mode: ['', Validators.required],
      coverageType: ['', Validators.required],
      dataType: ['', Validators.required],
      country: [''],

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

  loadESimServiceFeeData() {
    if (this.isEditMode && this.editData) {
      // Load existing eSim service fee data for editing
      this.esimServiceFeeForm.patchValue({
        displayServiceFee: this.editData.displayServiceFee || 'booking_flow',
        category: this.editData.category || 'domestic',
        mode: this.editData.mode || 'booking',
        coverageType: this.editData.coverageType || 'local',
        dataType: this.editData.dataType || 'data_only',
        country: this.editData.country || '',
        serviceFeeAmount: this.editData.serviceFeeAmount || '0',
        serviceFeeCurrency: this.editData.serviceFeeCurrency || 'SAR',
        bookingFeeAmount: this.editData.bookingFeeAmount || '20',
        bookingFeeCurrency: this.editData.bookingFeeCurrency || 'SAR',
        cancellationFeeAmount: this.editData.cancellationFeeAmount || '0',
        cancellationFeeCurrency: this.editData.cancellationFeeCurrency || 'SAR'
      });
    } else {
      // Load default eSim service fee data
      this.esimServiceFeeForm.patchValue({
        displayServiceFee: 'booking_flow',
        category: 'domestic',
        mode: 'booking',
        coverageType: 'local',
        dataType: 'data_only',
        serviceFeeAmount: '0',
        bookingFeeAmount: '20',
        cancellationFeeAmount: '0'
      });
    }
  }

  // Method to set edit mode and data
  setEditMode(editData: any) {
    this.isEditMode = true;
    this.editData = editData;
    this.loadESimServiceFeeData();
  }

  // Method to set create mode
  setCreateMode() {
    this.isEditMode = false;
    this.editData = null;
    this.loadESimServiceFeeData();
  }

  get serviceFeeRanges(): FormArray {
    return this.esimServiceFeeForm.get('serviceFeeRanges') as FormArray;
  }

  get exceptions(): FormArray {
    const exceptions = this.esimServiceFeeForm.get('exceptions') as FormArray;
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
      coverageType: ['', Validators.required],
      dataType: ['', Validators.required],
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
    this.esimServiceFeeForm.patchValue({ feeType: type });

    if (type === 'range' && this.serviceFeeRanges.length === 0) {
      this.addServiceFeeRange();
    }
  }

  toggleCurrencyType(field: string, type: 'SAR' | '%') {
    this.esimServiceFeeForm.patchValue({ [field]: type });
  }

  onSave() {
    if (this.esimServiceFeeForm.valid) {
      const formData = this.esimServiceFeeForm.value;

      if (this.isEditMode && this.editData) {
        this.serviceFeeService.updateServiceFee(this.editData.id, formData).subscribe({
          next: (updatedFee) => {
            this.snackbarService.success(
              this.translateService.instant('ESIM_SERVICE_FEE_UPDATED_SUCCESSFULLY')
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
              this.translateService.instant('ESIM_SERVICE_FEE_CREATED_SUCCESSFULLY')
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
    const field = this.esimServiceFeeForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  getFieldError(fieldName: string): string {
    const field = this.esimServiceFeeForm.get(fieldName);
    if (field && field.errors) {
      if (field.errors['required']) {
        return this.translateService.instant('FIELD_IS_REQUIRED');
      }
    }
    return '';
  }

  markFormGroupTouched() {
    Object.keys(this.esimServiceFeeForm.controls).forEach(key => {
      const control = this.esimServiceFeeForm.get(key);
      control?.markAsTouched();
    });
  }
}
