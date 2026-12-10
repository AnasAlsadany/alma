import { Component, DestroyRef, inject, output, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { InputTextComponent } from 'src/app/shared/components/inputs/input-text/input-text.component';
import {
  SelectInputComponent,
  SelectOption,
} from 'src/app/shared/components/inputs/select-input/select-input.component';
import { PhoneInputComponent } from 'src/app/shared/components/inputs/phone-input/phone-input.component';
import { CabSearchStore } from '../../../services';
import type { CabDriverDetails } from '../../../services/state/cab-search.store';

@Component({
  selector: 'app-cab-driver-details',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    TranslateModule,
    InputTextComponent,
    SelectInputComponent,
    PhoneInputComponent,
  ],
  templateUrl: './cab-driver-details.component.html',
  styleUrl: './cab-driver-details.component.css',
})
export class CabDriverDetailsComponent {
  private readonly fb = inject(FormBuilder);
  private readonly translate = inject(TranslateService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly cabSearchStore = inject(CabSearchStore);

  readonly formInteraction = output<void>();

  readonly titleOptions: SelectOption[];
  readonly licenseIssuedByOptions: SelectOption[];
  readonly driverForm: FormGroup;

  private readonly validationAttempted = signal(false);

  constructor() {
    this.titleOptions = [
      { value: 'mr', label: this.translate.instant('HOTEL_BOOKING.TRAVELER_FORM.MR') },
      { value: 'mrs', label: this.translate.instant('HOTEL_BOOKING.TRAVELER_FORM.MRS') },
      { value: 'ms', label: this.translate.instant('HOTEL_BOOKING.TRAVELER_FORM.MS') },
      { value: 'dr', label: this.translate.instant('HOTEL_BOOKING.TRAVELER_FORM.DR') },
    ];

    this.licenseIssuedByOptions = [
      { value: 'riyadh', label: this.translate.instant('CAB_BOOKING.LOCATIONS_LIST.RIYADH') },
      { value: 'jeddah', label: this.translate.instant('CAB_BOOKING.LOCATIONS_LIST.JEDDAH') },
      { value: 'dammam', label: this.translate.instant('CAB_BOOKING.LOCATIONS_LIST.DAMMAM') },
      { value: 'makkah', label: this.translate.instant('CAB_BOOKING.LOCATIONS_LIST.MAKKAH') },
      { value: 'medina', label: this.translate.instant('CAB_BOOKING.LOCATIONS_LIST.MEDINA') },
      { value: 'khobar', label: this.translate.instant('CAB_BOOKING.LOCATIONS_LIST.KHOBAR') },
      { value: 'taif', label: this.translate.instant('CAB_BOOKING.LOCATIONS_LIST.TAIF') },
      { value: 'abha', label: this.translate.instant('CAB_BOOKING.LOCATIONS_LIST.ABHA') },
    ];

    this.driverForm = this.fb.group({
      firstName: ['', Validators.required],
      middleName: ['', Validators.required],
      lastName: ['', Validators.required],
      workEmail: ['', [Validators.required, Validators.email]],
      mobileNumber: ['', Validators.required],
      licenseIssuedBy: ['', Validators.required],
      title: ['', Validators.required],
    });

    this.syncFromStore();

    this.driverForm.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((value) => {
      this.cabSearchStore.setDriverDetails(value as CabDriverDetails);
      this.formInteraction.emit();
    });
  }

  validateAndTouch(): boolean {
    this.driverForm.markAllAsTouched();
    this.validationAttempted.set(true);
    return this.driverForm.valid;
  }

  shouldShowError(controlName: string): boolean {
    const control = this.driverForm.get(controlName);
    if (!control) return false;
    return control.invalid && (control.touched || this.validationAttempted());
  }

  getFieldError(controlName: string): string {
    const control = this.driverForm.get(controlName);
    if (!control || !this.shouldShowError(controlName)) return '';

    if (control.errors?.['email']) {
      return this.translate.instant('INVALID_EMAIL');
    }
    if (control.errors?.['required']) {
      return this.translate.instant('FIELD_REQUIRED');
    }
    return this.translate.instant('FIELD_REQUIRED');
  }

  getFormData(): CabDriverDetails {
    return this.driverForm.getRawValue() as CabDriverDetails;
  }

  private syncFromStore(): void {
    const saved = this.cabSearchStore.driverDetails();
    if (saved) {
      this.driverForm.patchValue(saved, { emitEvent: false });
    }
  }
}
