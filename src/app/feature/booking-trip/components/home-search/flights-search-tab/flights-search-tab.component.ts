import { Component, inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import {
  FormArray,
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
import { CheckboxInputComponent } from 'src/app/shared/components/inputs/checkbox-input/checkbox-input.component';
import { AppShowIfDirective } from "../../../directives/app-show-if.directive";

@Component({
  selector: 'app-flights-search-tab',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    CustomDatePickerComponent,
    SelectInputComponent,
    RadioInputComponent,
    CustomBtnComponent,
    CheckboxInputComponent,
    TranslateModule,
    AppShowIfDirective
  ],
  templateUrl: './flights-search-tab.component.html',
  styleUrl: './flights-search-tab.component.css'
})
export class FlightsSearchTabComponent implements OnInit {
  private readonly _fb = inject(FormBuilder);
  private readonly parentForm = inject(FormGroupDirective);
  private readonly router = inject(Router);

  flightSearchForm = this._fb.group({
    tripType: ['oneway'],
    from: ['Jeddah'],
    to: ['Dubai'],
    departureDate: ['2025-06-22'],
    returnDate: [''],
    travelClass: ['Economy'],
    bookingFor: ['Ahmed Raisi'],
    addHotel: [false],
    addCar: [false],
    segments: this._fb.array([]),
  });

  tripTypeOptions = [
    { value: 'oneway', label: 'HOME_SEARCH.TRIP.ONE_WAY' },
    { value: 'round', label: 'HOME_SEARCH.TRIP.ROUND_TRIP' },
    { value: 'multi', label: 'HOME_SEARCH.TRIP.MULTI_CITY' }
  ];

  classOptions = [
    { value: 'Economy', label: 'Economy' },
    { value: 'Business', label: 'Business' },
    { value: 'First', label: 'First' }
  ];

  airportOptions: SelectOption[] = [
    { value: 'Jeddah', label: 'Jeddah' },
    { value: 'Dubai', label: 'Dubai' },
    { value: 'Riyadh', label: 'RUH — King Khalid Intl (Riyadh, SA)' },
    { value: 'Dammam', label: 'DMM — King Fahd Intl (Dammam, SA)' },
    { value: 'Cairo', label: 'CAI — Cairo Intl (Cairo, EG)' }
  ];

  airportDetails: Record<string, string> = {
    Jeddah: 'JED, King Abdulaziz Intl Saudi Ar...',
    Dubai: 'DXB, Dubai International United Ar..',
    Riyadh: 'RUH, King Khalid Intl Saudi Arabia',
    Dammam: 'DMM, King Fahd Intl Saudi Arabia',
    Cairo: 'CAI, Cairo Intl Egypt'
  };

  bookingForOptions: SelectOption[] = [
    { value: 'Ahmed Raisi', label: 'Ahmed Raisi' },
    { value: 'Mohammed Ali', label: 'Mohammed Ali' },
    { value: 'Fatima Noor', label: 'Fatima Noor' },
    { value: 'Guest', label: 'Guest' }
  ];

  ngOnInit(): void {
    this.initializeSegments();
    this.flightSearchForm.get('tripType')?.valueChanges.subscribe((tripType) => {
      if (tripType === 'multi') {
        this.resetSegmentsForMultiCity();
      }
    });

    try {
      this.parentForm.form.addControl('flightSearch', this.flightSearchForm);
    } catch (e) {
      // ignore if parentForm not available
    }
  }

  get segments(): FormArray {
    return this.flightSearchForm.get('segments') as FormArray;
  }

  getSegmentGroup(index: number): FormGroup {
    return this.segments.at(index) as FormGroup;
  }

  private createSegment(from = '', to = '', departureDate = '') {
    return this._fb.group({
      from: [from],
      to: [to],
      departureDate: [departureDate],
    });
  }

  private initializeSegments(): void {
    if (this.segments.length === 0) {
      this.segments.push(this.createSegment('', '', ''));
    }
  }

  private resetSegmentsForMultiCity(): void {
    while (this.segments.length > 0) {
      this.segments.removeAt(0);
    }
    this.segments.push(this.createSegment('', '', ''));
  }

  addCity(): void {
    this.segments.push(this.createSegment('', '', ''));
  }

  removeCity(index: number): void {
    if (index >= 0 && index < this.segments.length) {
      this.segments.removeAt(index);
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
    console.log('Flight search values:', this.flightSearchForm.value);
    const prefix = this.getAccountPrefix();
    const route = prefix ? `/${prefix}/booking-trip/flights/list` : '/booking-trip/flights/list';
    this.router.navigate([route]).catch((err: any) => console.error('Navigation failed', err));
  }

  swapFromTo(): void {
    const from = this.flightSearchForm.get('from')?.value;
    const to = this.flightSearchForm.get('to')?.value;
    this.flightSearchForm.patchValue({ from: to, to: from });
  }

  getAirportDetail(controlName: 'from' | 'to'): string {
    const val = this.flightSearchForm.get(controlName)?.value;
    if (!val) return '';
    return this.airportDetails[val] || '';
  }

  getSegmentAirportDetail(index: number, controlName: 'from' | 'to'): string {
    const segment = this.segments.at(index);
    if (!segment) return '';
    const val = segment.get(controlName)?.value;
    if (!val) return '';
    return this.airportDetails[val] || '';
  }

  getDateSubtext(controlName: string): string {
    const dateValue = this.flightSearchForm.get(controlName)?.value;
    if (!dateValue) return '';
    const date = new Date(dateValue);
    if (isNaN(date.getTime())) return '';
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    return days[date.getDay()];
  }

  getFormattedDate(controlName: string): string {
    const dateValue = this.flightSearchForm.get(controlName)?.value;
    if (!dateValue) return '';
    const date = new Date(dateValue);
    if (isNaN(date.getTime())) return '';
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const day = date.getDate();
    const month = months[date.getMonth()];
    const year = date.getFullYear().toString().slice(-2);
    return `${day} ${month}'${year}`;
  }

  getSegmentDateSubtext(index: number, controlName: string): string {
    const segment = this.segments.at(index);
    if (!segment) return '';
    const dateValue = segment.get(controlName)?.value;
    if (!dateValue) return '';
    const date = new Date(dateValue);
    if (isNaN(date.getTime())) return '';
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    return days[date.getDay()];
  }

  getSegmentFormattedDate(index: number, controlName: string): string {
    const segment = this.segments.at(index);
    if (!segment) return '';
    const dateValue = segment.get(controlName)?.value;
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
