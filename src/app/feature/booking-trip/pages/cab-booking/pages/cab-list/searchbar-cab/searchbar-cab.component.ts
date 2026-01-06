import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { CustomDatePickerComponent } from 'src/app/shared/components/inputs/custom-date-picker/custom-date-picker.component';
import { SelectInputComponent, SelectOption } from 'src/app/shared/components/inputs/select-input/select-input.component';

@Component({
  selector: 'app-searchbar-cab',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    TranslateModule,
    CustomDatePickerComponent,
    SelectInputComponent,
  ],
  templateUrl: './searchbar-cab.component.html',
  styleUrl: './searchbar-cab.component.css'
})
export class SearchbarCabComponent implements OnInit {
  private readonly _fb = inject(FormBuilder);
  private readonly _router = inject(Router);
  private readonly _route = inject(ActivatedRoute);
  private readonly _translate = inject(TranslateService);

  cabSearchForm = this._fb.group({
    type: ['Rental'],
    pickUpLocation: ['King Khalid Intl Airport'],
    dropOffLocation: ['Same as pickup'],
    pickUpDate: ['2025-06-22'],
    dropOffDate: [''],
    pickUpTime: ['12:30'],
    dropOffTime: ['14:30'],
  });

  get typeOptions(): SelectOption[] {
    return [
      { value: 'Rental', label: this._translate.instant('CAB_BOOKING.RENTAL') },
      { value: 'Transfer', label: this._translate.instant('CAB_BOOKING.TRANSFER') }
    ];
  }

  locationOptions: SelectOption[] = [
    { value: 'Same as pickup', label: this._translate.instant('CAB_BOOKING.SME_AS_PICKUP') },
    { value: 'King Khalid Intl Airport', label: 'King Khalid Intl Airport' },
    { value: 'Riyadh', label: 'Riyadh' },
    { value: 'Jeddah', label: 'Jeddah' },
    { value: 'Dubai', label: 'Dubai' },
    { value: 'Cairo', label: 'Cairo' }
  ];

  timeOptions: SelectOption[] = [
    { value: '08:00', label: '08:00' },
    { value: '09:00', label: '09:00' },
    { value: '10:00', label: '10:00' },
    { value: '11:00', label: '11:00' },
    { value: '12:00', label: '12:00' },
    { value: '12:30', label: '12:30' },
    { value: '13:00', label: '13:00' },
    { value: '14:00', label: '14:00' },
    { value: '14:30', label: '14:30' },
    { value: '15:00', label: '15:00' },
    { value: '16:00', label: '16:00' },
    { value: '17:00', label: '17:00' },
    { value: '18:00', label: '18:00' }
  ];

  ngOnInit(): void {
    this._route.queryParams.subscribe(params => {
      const updates: any = {};
      if (params['serviceType']) updates.type = params['serviceType'] === 'rental' ? 'Rental' : 'Transfer';
      if (params['pickUpLocation']) updates.pickUpLocation = params['pickUpLocation'].replace(/-/g, ' ');
      if (params['dropOffLocation']) updates.dropOffLocation = params['dropOffLocation'].replace(/-/g, ' ');
      if (params['departureDate']) updates.pickUpDate = params['departureDate'];
      if (params['returnDate']) updates.dropOffDate = params['returnDate'];
      if (params['pickUpTime']) updates.pickUpTime = params['pickUpTime'];
      if (params['dropOffTime']) updates.dropOffTime = params['dropOffTime'];
      
      this.cabSearchForm.patchValue(updates);
    });
  }

  onSubmit(): void {
    if (this.cabSearchForm.invalid) return;

    const formValue = this.cabSearchForm.value;
    const replaceSpaces = (val: any) => val ? String(val).replace(/\s+/g, '-') : '';

    const queryParams: any = {
      serviceType: formValue.type?.toLowerCase() || '',
      pickUpLocation: replaceSpaces(formValue.pickUpLocation),
      dropOffLocation: replaceSpaces(formValue.dropOffLocation),
      departureDate: formValue.pickUpDate || '',
      pickUpTime: formValue.pickUpTime || '',
      dropOffTime: formValue.dropOffTime || '',
    };

    if (formValue.dropOffDate) {
      queryParams.returnDate = formValue.dropOffDate;
    }

    this._router.navigate([], {
      relativeTo: this._route,
      queryParams,
      queryParamsHandling: 'merge'
    });
  }

  swapLocations(): void {
    const pickUp = this.cabSearchForm.get('pickUpLocation')?.value;
    const dropOff = this.cabSearchForm.get('dropOffLocation')?.value;
    
    // If drop off is "Same as pickup", set it to the current pick up location
    if (dropOff === 'Same as pickup') {
      this.cabSearchForm.patchValue({ 
        dropOffLocation: pickUp 
      });
    } else {
      // Swap the values
      this.cabSearchForm.patchValue({ 
        pickUpLocation: dropOff, 
        dropOffLocation: pickUp 
      });
    }
  }

  getFormattedDate(controlName: string): string {
    const val = this.cabSearchForm.get(controlName)?.value;
    if (!val) return this._translate.instant('CAB_BOOKING.SELECT_DATE');
    const date = new Date(val);
    if (isNaN(date.getTime())) return this._translate.instant('CAB_BOOKING.SELECT_DATE');
    
    return date.toLocaleDateString(this._translate.currentLang || 'en', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  }

  getTimeDisplay(controlName: string): string {
    const val = this.cabSearchForm.get(controlName)?.value;
    return val || '';
  }
}
