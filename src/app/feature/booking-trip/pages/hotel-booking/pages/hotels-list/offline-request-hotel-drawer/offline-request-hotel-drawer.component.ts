import { Component, input, output, signal, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { DrawerComponent } from 'src/app/feature/booking-trip/shared/ui/drawer/drawer.component';
import { InputTextComponent } from 'src/app/shared/components/inputs/input-text/input-text.component';
import { SelectInputComponent, SelectOption } from 'src/app/shared/components/inputs/select-input/select-input.component';
import { CustomDatePickerComponent } from 'src/app/shared/components/inputs/custom-date-picker/custom-date-picker.component';
import { TextareaInputComponent } from 'src/app/shared/components/inputs/textarea-input/textarea-input.component';
import { RadioInputComponent, RadioOption } from 'src/app/shared/components/inputs/radio-input/radio-input.component';
import { CustomBtnComponent } from 'src/app/shared/components/button/custom-btn/custom-btn.component';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-offline-request-hotel-drawer',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    DrawerComponent,
    InputTextComponent,
    SelectInputComponent,
    CustomDatePickerComponent,
    TextareaInputComponent,
    RadioInputComponent,
    CustomBtnComponent,
    TranslateModule
  ],
  templateUrl: './offline-request-hotel-drawer.component.html',
  styleUrl: './offline-request-hotel-drawer.component.css'
})
export class OfflineRequestHotelDrawerComponent {
  visible = input.required<boolean>();
  visibleChange = output<boolean>();

  internalVisible = signal<boolean>(false);
  offlineRequestForm: FormGroup;

  serviceTypeOptions: RadioOption[] = [
    { value: 'hotel', label: 'OFFLINE_REQUEST.HOTEL' },
    { value: 'car-transfer', label: 'OFFLINE_REQUEST.CAR_TRANSFER' }
  ];

  reasonOptions: SelectOption[] = [
    { value: 'no-availability', label: 'OFFLINE_REQUEST.REASON_NO_AVAILABILITY' },
    { value: 'price-issue', label: 'OFFLINE_REQUEST.REASON_PRICE_ISSUE' },
    { value: 'special-request', label: 'OFFLINE_REQUEST.REASON_SPECIAL_REQUEST' },
    { value: 'other', label: 'OFFLINE_REQUEST.REASON_OTHER' }
  ];

  travelerOptions: SelectOption[] = [
    { value: 'traveler1', label: 'OFFLINE_REQUEST.TRAVELER_1' },
    { value: 'traveler2', label: 'OFFLINE_REQUEST.TRAVELER_2' },
    { value: 'traveler3', label: 'OFFLINE_REQUEST.TRAVELER_3' }
  ];

  constructor(private fb: FormBuilder) {
    this.offlineRequestForm = this.fb.group({
      serviceType: ['hotel', Validators.required],
      reason: ['', Validators.required],
      originDestination: ['', Validators.required],
      departureDate: ['', Validators.required],
      returnDate: ['', Validators.required],
      travelerName: ['', Validators.required],
      description: ['', Validators.required]
    });

    effect(() => {
      const newValue = this.visible();
      this.internalVisible.set(newValue);
    });

    effect(() => {
      const internalValue = this.internalVisible();
      if (internalValue !== this.visible()) {
        this.visibleChange.emit(internalValue);
      }
    });
  }

  onDrawerVisibleChange(value: boolean): void {
    this.internalVisible.set(value);
    this.visibleChange.emit(value);
  }

  onCancel(): void {
    this.offlineRequestForm.reset({
      serviceType: 'hotel'
    });
    this.onDrawerVisibleChange(false);
  }

  onSubmit(): void {
    if (this.offlineRequestForm.valid) {
      console.log('Offline Request Submitted:', this.offlineRequestForm.value);
      // Handle form submission here
      this.onDrawerVisibleChange(false);
    } else {
      // Mark all fields as touched to show validation errors
      Object.keys(this.offlineRequestForm.controls).forEach(key => {
        this.offlineRequestForm.get(key)?.markAsTouched();
      });
    }
  }
}
