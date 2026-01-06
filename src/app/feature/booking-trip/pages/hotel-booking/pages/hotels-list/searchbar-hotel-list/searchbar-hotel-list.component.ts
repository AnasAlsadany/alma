import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { CustomDatePickerComponent } from 'src/app/shared/components/inputs/custom-date-picker/custom-date-picker.component';
import { SelectInputComponent, SelectOption } from 'src/app/shared/components/inputs/select-input/select-input.component';
import { CustomBtnComponent } from 'src/app/shared/components/button/custom-btn/custom-btn.component';

@Component({
  selector: 'app-searchbar-hotel-list',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    TranslateModule,
    CustomDatePickerComponent,
    SelectInputComponent,
  ],
  templateUrl: './searchbar-hotel-list.component.html',
  styleUrl: './searchbar-hotel-list.component.css'
})
export class SearchbarHotelListComponent implements OnInit {
  private readonly _fb = inject(FormBuilder);
  private readonly _router = inject(Router);
  private readonly _route = inject(ActivatedRoute);

  hotelSearchForm = this._fb.group({
    location: ['Jeddah'],
    checkInDate: ['2025-06-22'],
    checkOutDate: [''],
    roomAndGuest: ['1 Room, 2 Adult, 1 Children'],
  });

  locationOptions: SelectOption[] = [
    { value: 'Dubai', label: 'Dubai' },
    { value: 'Riyadh', label: 'Riyadh' },
    { value: 'Jeddah', label: 'Jeddah' },
    { value: 'Cairo', label: 'Cairo' },
    { value: 'Abu Dhabi', label: 'Abu Dhabi' }
  ];

  roomAndGuestOptions: SelectOption[] = [
    { value: '1 Room, 2 Adult, 1 Children', label: '1 Room, 2 Adult, 1 Children' },
    { value: '1 Room, 1 Adult', label: '1 Room, 1 Adult' },
    { value: '2 Rooms, 4 Adults', label: '2 Rooms, 4 Adults' }
  ];

  ngOnInit(): void {
    this._route.queryParams.subscribe(params => {
      const updates: any = {};
      if (params['location']) updates.location = params['location'].replace(/-/g, ' ');
      if (params['checkInDate']) updates.checkInDate = params['checkInDate'];
      if (params['checkOutDate']) updates.checkOutDate = params['checkOutDate'];
      if (params['roomAndGuest']) updates.roomAndGuest = params['roomAndGuest'].replace(/-/g, ' ');
      
      this.hotelSearchForm.patchValue(updates);
    });
  }

  onSubmit(): void {
    if (this.hotelSearchForm.invalid) return;

    const formValue = this.hotelSearchForm.value;
    const replaceSpaces = (val: any) => val ? String(val).replace(/\s+/g, '-') : '';

    const queryParams = {
      location: replaceSpaces(formValue.location),
      checkInDate: formValue.checkInDate || '',
      checkOutDate: formValue.checkOutDate || '',
      roomAndGuest: replaceSpaces(formValue.roomAndGuest),
    };

    this._router.navigate([], {
      relativeTo: this._route,
      queryParams,
      queryParamsHandling: 'merge'
    });
  }

  getFormattedDate(controlName: string): string {
    const val = this.hotelSearchForm.get(controlName)?.value;
    if (!val) return 'Select';
    const date = new Date(val);
    if (isNaN(date.getTime())) return 'Select';
    
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    
    return `${days[date.getDay()]}, ${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
  }
}
