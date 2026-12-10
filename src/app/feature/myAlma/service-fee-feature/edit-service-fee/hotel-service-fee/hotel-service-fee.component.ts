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
  selector: 'app-hotel-service-fee',
  imports: [
    ReactiveFormsModule,
    TranslateModule,
    PageHeadComponent,
    CustomBtnComponent,
    SelectInputComponent,
    InputTextComponent
  ],
  templateUrl: './hotel-service-fee.component.html',
  styleUrl: './hotel-service-fee.component.css'
})
export class HotelServiceFeeComponent implements OnInit {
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

  roomCategoryOptions = [
    { value: 'standard', label: 'STANDARD' },
    { value: 'deluxe', label: 'DELUXE' },
    { value: 'premium', label: 'PREMIUM' },
    { value: 'suite', label: 'SUITE' }
  ];

  appliedOnOptions = [
    { value: 'per_room_night', label: 'PER_ROOM_NIGHT' },
    { value: 'per_booking', label: 'PER_BOOKING' },
    { value: 'per_person', label: 'PER_PERSON' }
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

  citiesOptions = [
    { value: 'all', label: 'ALL_CITIES' },
    { value: 'riyadh', label: 'RIYADH' },
    { value: 'jeddah', label: 'JEDDAH' },
    { value: 'dammam', label: 'DAMMAM' },
    { value: 'dubai', label: 'DUBAI' },
    { value: 'abu_dhabi', label: 'ABU_DHABI' }
  ];

  private readonly destroyRef = inject(DestroyRef);
  private readonly fb = inject(FormBuilder);
  private readonly translateService = inject(TranslateService);
  private readonly snackbarService = inject(SnackbarService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly serviceFeeService = inject(ServiceFeeFeatureService);

  hotelServiceFeeForm: FormGroup = this.createForm();

  ngOnInit() {
    this.route.params.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(params => {
      const serviceType = params['serviceType'];
      const id = params['id'];

      if (id) {
        this.isEditMode = true;
        this.loadServiceFeeById(id);
      } else {
        this.isEditMode = false;
        this.loadHotelServiceFeeData();
      }
    });
  }

  loadServiceFeeById(id: string) {
    this.serviceFeeService.getServiceFeeById(id).pipe(takeUntilDestroyed(this.destroyRef)).subscribe((fee: ServiceFee) => {
      this.editData = fee;
      this.loadHotelServiceFeeData();
    }, error => {
      console.error('Error loading service fee:', error);
      this.snackbarService.error('Error loading service fee data');
    });
  }

  createForm(): FormGroup {
    return this.fb.group({
      displayServiceFee: ['booking_flow', Validators.required],

      category: ['', Validators.required],
      cities: ['', Validators.required],
      appliedOn: ['', Validators.required],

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

  loadHotelServiceFeeData() {
    if (this.isEditMode && this.editData) {
      this.hotelServiceFeeForm.patchValue({
        displayServiceFee: this.editData.displayServiceFee || 'booking_flow',
        category: this.editData.category || 'domestic',
        cities: this.editData.cities || 'all',
        appliedOn: this.editData.appliedOn || 'per_room_night',
        serviceFeeAmount: this.editData.serviceFeeAmount || '0',
        serviceFeeCurrency: this.editData.serviceFeeCurrency || 'SAR',
        bookingFeeAmount: this.editData.bookingFeeAmount || '20',
        bookingFeeCurrency: this.editData.bookingFeeCurrency || 'SAR',
        cancellationFeeAmount: this.editData.cancellationFeeAmount || '0',
        cancellationFeeCurrency: this.editData.cancellationFeeCurrency || 'SAR'
      });
    } else {
      this.hotelServiceFeeForm.patchValue({
        displayServiceFee: 'booking_flow',
        category: 'domestic',
        cities: 'all',
        appliedOn: 'per_room_night',
        serviceFeeAmount: '0',
        serviceFeeCurrency: 'SAR',
        bookingFeeAmount: '20',
        bookingFeeCurrency: 'SAR',
        cancellationFeeAmount: '0',
        cancellationFeeCurrency: 'SAR'
      });
    }
  }

  setEditMode(editData: any) {
    this.isEditMode = true;
    this.editData = editData;
    this.loadHotelServiceFeeData();
  }

  setCreateMode() {
    this.isEditMode = false;
    this.editData = null;
    this.loadHotelServiceFeeData();
  }

  get serviceFeeRanges(): FormArray {
    return this.hotelServiceFeeForm.get('serviceFeeRanges') as FormArray;
  }

  get exceptions(): FormArray {
    const exceptions = this.hotelServiceFeeForm.get('exceptions') as FormArray;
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
      cities: ['', Validators.required],
      appliedOn: ['', Validators.required],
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
    this.hotelServiceFeeForm.patchValue({ feeType: type });

    if (type === 'range' && this.serviceFeeRanges.length === 0) {
      this.addServiceFeeRange();
    }
  }

  toggleCurrencyType(field: string, type: 'SAR' | '%') {
    this.hotelServiceFeeForm.patchValue({ [field]: type });
  }

  onSave() {
    if (this.hotelServiceFeeForm.valid) {
      const formData = this.hotelServiceFeeForm.value;

      if (this.isEditMode && this.editData) {
        this.serviceFeeService.updateServiceFee(this.editData.id, formData).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
          next: (updatedFee) => {
            this.snackbarService.success(
              this.translateService.instant('HOTEL_SERVICE_FEE_UPDATED_SUCCESSFULLY')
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
              this.translateService.instant('HOTEL_SERVICE_FEE_CREATED_SUCCESSFULLY')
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
    const field = this.hotelServiceFeeForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  getFieldError(fieldName: string): string {
    const field = this.hotelServiceFeeForm.get(fieldName);
    if (field && field.errors) {
      if (field.errors['required']) {
        return this.translateService.instant('FIELD_IS_REQUIRED');
      }
    }
    return '';
  }

  markFormGroupTouched() {
    Object.keys(this.hotelServiceFeeForm.controls).forEach(key => {
      const control = this.hotelServiceFeeForm.get(key);
      control?.markAsTouched();
    });
  }
}
