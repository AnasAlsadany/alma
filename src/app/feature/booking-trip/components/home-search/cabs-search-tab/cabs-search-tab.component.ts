import { Component, inject, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import {
  FormBuilder,
  FormGroup,
  FormGroupDirective,
  ReactiveFormsModule,
} from '@angular/forms';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { CustomDatePickerComponent } from 'src/app/shared/components/inputs/custom-date-picker/custom-date-picker.component';
import { SelectInputComponent, SelectOption } from 'src/app/shared/components/inputs/select-input/select-input.component';
import { RadioInputComponent } from 'src/app/shared/components/inputs/radio-input/radio-input.component';
import { CustomBtnComponent } from 'src/app/shared/components/button/custom-btn/custom-btn.component';

@Component({
  selector: 'app-cabs-search-tab',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    CustomDatePickerComponent,
    SelectInputComponent,
    RadioInputComponent,
    CustomBtnComponent,
    TranslateModule
  ],
  templateUrl: './cabs-search-tab.component.html',
  styleUrl: './cabs-search-tab.component.css'
})
export class CabsSearchTabComponent implements OnInit {
  private readonly _fb = inject(FormBuilder);
  private readonly parentForm = inject(FormGroupDirective);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  cabSearchForm = this._fb.group({
    serviceType: ['rental'],
    pickUpLocation: ['Riyadh'],
    dropOffLocation: ['Wadi Laban'],
    departureDate: ['2025-06-22'],
    returnDate: [''],
    pickUpTime: [''],
    dropOffTime: [''],
    bookingFor: ['Ahmed Raisi'],
  });

  serviceTypeOptions = [
    { value: 'rental', label: 'HOME_SEARCH.CABS.RENTAL' },
    { value: 'transfer', label: 'HOME_SEARCH.CABS.TRANSFER' }
  ];

  locationOptions: SelectOption[] = [
    { value: 'Riyadh', label: 'Riyadh' },
    { value: 'Wadi Laban', label: 'Wadi Laban' },
    { value: 'Jeddah', label: 'Jeddah' },
    { value: 'Dubai', label: 'Dubai' },
    { value: 'Cairo', label: 'Cairo' }
  ];

  locationDetails: Record<string, string> = {
    'Riyadh': 'Riyadh',
    'Wadi Laban': 'Wadi Laban',
    'Jeddah': 'Jeddah',
    'Dubai': 'Dubai',
    'Cairo': 'Cairo'
  };

  locationSecondaryDetails: Record<string, string> = {
    'Riyadh': 'Saudi Arabia',
    'Wadi Laban': 'Riyadh Saudi Arabia',
    'Jeddah': 'Saudi Arabia',
    'Dubai': 'United Arab Emirates',
    'Cairo': 'Egypt'
  };

  timeOptions: SelectOption[] = [
    { value: '08:00', label: '08:00 AM' },
    { value: '09:00', label: '09:00 AM' },
    { value: '10:00', label: '10:00 AM' },
    { value: '11:00', label: '11:00 AM' },
    { value: '12:00', label: '12:00 PM' },
    { value: '13:00', label: '01:00 PM' },
    { value: '14:00', label: '02:00 PM' },
    { value: '15:00', label: '03:00 PM' },
    { value: '16:00', label: '04:00 PM' },
    { value: '17:00', label: '05:00 PM' },
    { value: '18:00', label: '06:00 PM' }
  ];

  bookingForOptions: SelectOption[] = [
    { value: 'Ahmed Raisi', label: 'Ahmed Raisi' },
    { value: 'Mohammed Ali', label: 'Mohammed Ali' },
    { value: 'Fatima Noor', label: 'Fatima Noor' },
    { value: 'Guest', label: 'Guest' }
  ];

  bookingForDetails: Record<string, string> = {
    'Ahmed Raisi': 'Ahmed Raisi',
    'Mohammed Ali': 'Mohammed Ali',
    'Fatima Noor': 'Fatima Noor',
    'Guest': 'Guest'
  };

  bookingForSecondaryDetails: Record<string, string> = {
    'Ahmed Raisi': 'ahmedraisi@badael.co',
    'Mohammed Ali': 'mohammed.ali@badael.co',
    'Fatima Noor': 'fatima.noor@badael.co',
    'Guest': 'guest@example.com'
  };

  ngOnInit(): void {
    try {
      this.parentForm.form.addControl('cabSearch', this.cabSearchForm);
    } catch (e) {
      // ignore if parentForm not available
    }

    // Watch for service type changes and clear rental-specific fields when switching to transfer
    this.cabSearchForm.get('serviceType')?.valueChanges.subscribe((serviceType) => {
      if (serviceType === 'transfer') {
        this.cabSearchForm.patchValue({
          returnDate: '',
          dropOffTime: ''
        }, { emitEvent: false });
      }
    });
  }

  /**
   * Get account type prefix from current URL
   */
  private getAccountPrefix(): string {
    const url = this.router.url;
    if (url.includes('/corporate')) return 'corporate';
    if (url.includes('/staff')) return 'staff';
    if (url.includes('/alma')) return 'alma';
    return '';
  }

  onSubmit(): void {
    if (this.cabSearchForm.invalid) {
      this.cabSearchForm.markAllAsTouched();
      return;
    }

    const formValue = this.cabSearchForm.value;

    // Helper function to replace spaces with dashes
    const replaceSpaces = (value: string | null | undefined): string => {
      if (!value) return '';
      return String(value).replace(/\s+/g, '-');
    };

    // Build query parameters with spaces replaced by dashes
    const queryParams: any = {
      serviceType: formValue.serviceType || '',
      pickUpLocation: replaceSpaces(formValue.pickUpLocation),
      dropOffLocation: replaceSpaces(formValue.dropOffLocation),
      departureDate: formValue.departureDate || '',
      pickUpTime: formValue.pickUpTime || '',
      bookingFor: replaceSpaces(formValue.bookingFor),
    };

    // Add rental-specific params only if rental is selected
    if (formValue.serviceType === 'rental') {
      if (formValue.returnDate) queryParams.returnDate = formValue.returnDate;
      if (formValue.dropOffTime) queryParams.dropOffTime = formValue.dropOffTime;
    }

    // Navigate to cab list with query params using dynamic route
    const prefix = this.getAccountPrefix();
    const route = prefix ? `/${prefix}/booking-trip/cabs/list` : '/booking-trip/cabs/list';
    this.router.navigate([route], {
      queryParams
    }).catch((err: any) => console.error('Navigation failed', err));
  }

  swapLocations(): void {
    const pickUp = this.cabSearchForm.get('pickUpLocation')?.value;
    const dropOff = this.cabSearchForm.get('dropOffLocation')?.value;
    this.cabSearchForm.patchValue({ pickUpLocation: dropOff, dropOffLocation: pickUp });
  }

  getLocationDetail(controlName: 'pickUpLocation' | 'dropOffLocation'): string {
    const val = this.cabSearchForm.get(controlName)?.value;
    if (!val) return '';
    return this.locationDetails[val] || '';
  }

  getLocationSecondaryDetail(controlName: 'pickUpLocation' | 'dropOffLocation'): string {
    const val = this.cabSearchForm.get(controlName)?.value;
    if (!val) return '';
    return this.locationSecondaryDetails[val] || '';
  }

  getDropOffLocationDisplay(): string {
    if (!this.isRental()) {
      return 'Same as pickup';
    }
    const val = this.cabSearchForm.get('dropOffLocation')?.value;
    if (!val) return '';
    return this.locationDetails[val] || '';
  }

  getPickUpTimeDetail(): string {
    const val = this.cabSearchForm.get('pickUpTime')?.value;
    if (!val) return '';
    return val;
  }

  getDropOffTimeDetail(): string {
    const val = this.cabSearchForm.get('dropOffTime')?.value;
    if (!val) return '';
    return val;
  }

  isRental(): boolean {
    return this.cabSearchForm.get('serviceType')?.value === 'rental';
  }

  getBookingForDetail(): string {
    const val = this.cabSearchForm.get('bookingFor')?.value;
    if (!val) return '';
    return this.bookingForDetails[val] || '';
  }

  getBookingForSecondaryDetail(): string {
    const val = this.cabSearchForm.get('bookingFor')?.value;
    if (!val) return '';
    return this.bookingForSecondaryDetails[val] || '';
  }

  getDateSubtext(controlName: string): string {
    const dateValue = this.cabSearchForm.get(controlName)?.value;
    if (!dateValue) return '';
    const date = new Date(dateValue);
    if (isNaN(date.getTime())) return '';
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    return days[date.getDay()];
  }

  getFormattedDate(controlName: string): string {
    const dateValue = this.cabSearchForm.get(controlName)?.value;
    if (!dateValue) return '';
    const date = new Date(dateValue);
    if (isNaN(date.getTime())) return '';
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const day = date.getDate();
    const month = months[date.getMonth()];
    const year = date.getFullYear().toString().slice(-2);
    return `${day} ${month}'${year}`;
  }
}
