import { Component, inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';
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
import { CustomBtnComponent } from 'src/app/shared/components/button/custom-btn/custom-btn.component';
import { CheckboxInputComponent } from 'src/app/shared/components/inputs/checkbox-input/checkbox-input.component';
import { AppShowIfDirective } from "../../../directives/app-show-if.directive";

@Component({
  selector: 'app-hotels-search-tab',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    CustomDatePickerComponent,
    SelectInputComponent,
    CustomBtnComponent,
    CheckboxInputComponent,
    TranslateModule,
    AppShowIfDirective
  ],
  templateUrl: './hotels-search-tab.component.html',
  styleUrl: './hotels-search-tab.component.css'
})
export class HotelsSearchTabComponent implements OnInit {
  private readonly _fb = inject(FormBuilder);
  private readonly parentForm = inject(FormGroupDirective);
  private readonly router = inject(Router);

  hotelSearchForm = this._fb.group({
    location: ['Dubai'],
    checkInDate: ['2025-06-22'],
    checkOutDate: [''],
    roomAndGuest: ['1 Guest'],
    bookingFor: ['Ahmed Raisi'],
    addFlight: [false],
    addCar: [false],
  });

  locationOptions: SelectOption[] = [
    { value: 'Dubai', label: 'Dubai' },
    { value: 'Riyadh', label: 'Riyadh' },
    { value: 'Jeddah', label: 'Jeddah' },
    { value: 'Cairo', label: 'Cairo' },
    { value: 'Abu Dhabi', label: 'Abu Dhabi' }
  ];

  locationDetails: Record<string, string> = {
    'Dubai': 'United Arab Emirates',
    'Riyadh': 'Saudi Arabia',
    'Jeddah': 'Saudi Arabia',
    'Cairo': 'Egypt',
    'Abu Dhabi': 'United Arab Emirates'
  };

  roomAndGuestOptions: SelectOption[] = [
    { value: '1 Guest', label: '1 Guest' },
    { value: '2 Guests', label: '2 Guests' },
    { value: '3 Guests', label: '3 Guests' },
    { value: '4 Guests', label: '4 Guests' }
  ];

  roomAndGuestDetails: Record<string, string> = {
    '1 Guest': '1 Room',
    '2 Guests': '1 Room',
    '3 Guests': '2 Rooms',
    '4 Guests': '2 Rooms'
  };

  bookingForOptions: SelectOption[] = [
    { value: 'Ahmed Raisi', label: 'Ahmed Raisi' },
    { value: 'Mohammed Ali', label: 'Mohammed Ali' },
    { value: 'Fatima Noor', label: 'Fatima Noor' },
    { value: 'Guest', label: 'Guest' }
  ];

  bookingForDetails: Record<string, string> = {
    'Ahmed Raisi': 'ahmedraisi@badael.co',
    'Mohammed Ali': 'mohammed.ali@badael.co',
    'Fatima Noor': 'fatima.noor@badael.co',
    'Guest': 'guest@example.com'
  };

  ngOnInit(): void {
    try {
      this.parentForm.form.addControl('hotelSearch', this.hotelSearchForm);
    } catch (e) {
      // ignore if parentForm not available
    }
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
    if (this.hotelSearchForm.invalid) {
      this.hotelSearchForm.markAllAsTouched();
      return;
    }

    const formValue = this.hotelSearchForm.value;

    // Helper function to replace spaces with dashes
    const replaceSpaces = (value: string | null | undefined): string => {
      if (!value) return '';
      return String(value).replace(/\s+/g, '-');
    };

    // Build query parameters with spaces replaced by dashes
    const queryParams: any = {
      location: replaceSpaces(formValue.location),
      checkInDate: formValue.checkInDate || '',
      checkOutDate: formValue.checkOutDate || '',
      roomAndGuest: replaceSpaces(formValue.roomAndGuest),
      bookingFor: replaceSpaces(formValue.bookingFor),
    };

    // Add optional params only if they have values
    if (formValue.addFlight) queryParams.addFlight = formValue.addFlight;
    if (formValue.addCar) queryParams.addCar = formValue.addCar;

    // Navigate to hotel list with query params using dynamic route
    const prefix = this.getAccountPrefix();
    const route = prefix ? `/${prefix}/booking-trip/hotels/list` : '/booking-trip/hotels/list';
    this.router.navigate([route], {
      queryParams
    }).catch((err: any) => console.error('Navigation failed', err));
  }

  getLocationDetail(): string {
    const val = this.hotelSearchForm.get('location')?.value;
    if (!val) return '';
    return this.locationDetails[val] || '';
  }

  getRoomAndGuestDetail(): string {
    const val = this.hotelSearchForm.get('roomAndGuest')?.value;
    if (!val) return '';
    return this.roomAndGuestDetails[val] || '';
  }

  getBookingForDetail(): string {
    const val = this.hotelSearchForm.get('bookingFor')?.value;
    if (!val) return '';
    return this.bookingForDetails[val] || '';
  }

  getDateSubtext(controlName: string): string {
    const dateValue = this.hotelSearchForm.get(controlName)?.value;
    if (!dateValue) return '';
    const date = new Date(dateValue);
    if (isNaN(date.getTime())) return '';
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    return days[date.getDay()];
  }

  getFormattedDate(controlName: string): string {
    const dateValue = this.hotelSearchForm.get(controlName)?.value;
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
