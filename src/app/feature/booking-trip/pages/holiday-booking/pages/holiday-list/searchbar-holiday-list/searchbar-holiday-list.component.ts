import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { map, startWith } from 'rxjs';
import { CustomDatePickerComponent } from 'src/app/shared/components/inputs/custom-date-picker/custom-date-picker.component';
import {
  SelectInputComponent,
  SelectOption,
} from 'src/app/shared/components/inputs/select-input/select-input.component';
import {
  DropdownTreavelersSelectComponent,
  TravelersValue,
} from 'src/app/feature/booking-trip/shared/business/dropdown-treavelers-select/dropdown-treavelers-select.component';
import { BookingStateService } from '../../../../flight-bookings/services/state/booking.state';
import {
  HolidaySearchFacade,
  HolidaySearchStore,
} from '../../../services';
import {
  formatDateForSearchBar,
  mapHolidayBookingFor,
  toISODateString,
} from '../../../utils/holiday-search.utils';

@Component({
  selector: 'app-searchbar-holiday-list',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    TranslateModule,
    CustomDatePickerComponent,
    SelectInputComponent,
    DropdownTreavelersSelectComponent,
  ],
  templateUrl: './searchbar-holiday-list.component.html',
  styleUrl: './searchbar-holiday-list.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SearchbarHolidayListComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly searchFacade = inject(HolidaySearchFacade);
  private readonly searchStore = inject(HolidaySearchStore);
  private readonly bookingState = inject(BookingStateService);

  /** Past dates are disabled in the date pickers (today remains selectable). */
  readonly todayDate = signal((() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return today;
  })());

  readonly holidaySearchForm = this.fb.group({
    from: ['', Validators.required],
    to: ['', Validators.required],
    checkInDate: [null as Date | string | null, Validators.required],
    checkOutDate: [null as Date | string | null, Validators.required],
    roomAndGuest: [
      {
        rooms: 1,
        adults: 2,
        children: 0,
        infants: 0,
      } as TravelersValue,
    ],
  });

  readonly checkOutMinDate = toSignal(
    this.holidaySearchForm.controls.checkInDate.valueChanges.pipe(
      startWith(this.holidaySearchForm.controls.checkInDate.value),
      map((checkIn) => {
        const today = this.todayDate();
        if (!checkIn) return today;
        const date = checkIn instanceof Date ? checkIn : new Date(checkIn);
        if (Number.isNaN(date.getTime())) return today;
        const normalized = new Date(date);
        normalized.setHours(0, 0, 0, 0);
        return normalized > today ? normalized : today;
      }),
    ),
    { initialValue: this.todayDate() },
  );

  readonly fromCityOptions = computed<SelectOption[]>(() =>
    this.searchFacade.citiesFrom().map((city) => ({
      value: city.id.toString(),
      label: city.name,
    })),
  );

  readonly toCityOptions = computed<SelectOption[]>(() =>
    this.searchFacade.citiesTo().map((city) => ({
      value: city.id.toString(),
      label: city.name,
    })),
  );

  readonly travelersDisplay = computed(() => {
    const travelers = this.holidaySearchForm.get('roomAndGuest')?.value as TravelersValue;
    if (!travelers) return '';
    const parts: string[] = [];
    if (travelers.rooms > 0) {
      parts.push(`${travelers.rooms} ${travelers.rooms === 1 ? 'Room' : 'Rooms'}`);
    }
    if (travelers.adults > 0) {
      parts.push(`${travelers.adults} ${travelers.adults === 1 ? 'Adult' : 'Adults'}`);
    }
    if (travelers.children > 0) {
      parts.push(`${travelers.children} Children`);
    }
    return parts.join(', ');
  });

  constructor() {
    effect(() => {
      const state = this.searchStore.state();
      this.holidaySearchForm.patchValue(
        {
          from: state.fromCityId != null ? String(state.fromCityId) : '',
          to: state.toCityId != null ? String(state.toCityId) : '',
          checkInDate: state.checkInDate,
          checkOutDate: state.checkOutDate,
          roomAndGuest: {
            rooms: state.rooms,
            adults: state.adults,
            children: state.children,
            infants: 0,
          },
        },
        { emitEvent: false },
      );
    });
  }

  ngOnInit(): void {
    if (!this.searchFacade.citiesFrom().length || !this.searchFacade.citiesTo().length) {
      this.searchFacade.loadCities();
    }
  }

  onSubmit(): void {
    if (this.holidaySearchForm.invalid) return;

    const formValue = this.holidaySearchForm.getRawValue();
    const fromCity = this.searchFacade
      .citiesFrom()
      .find((city) => city.id.toString() === String(formValue.from));
    const toCity = this.searchFacade
      .citiesTo()
      .find((city) => city.id.toString() === String(formValue.to));
    if (!fromCity || !toCity) return;

    const travelers = formValue.roomAndGuest as TravelersValue;
    this.searchStore.updateState({
      fromCityId: fromCity.id,
      toCityId: toCity.id,
      fromCity: fromCity.name,
      toCity: toCity.name,
      fromCountry: fromCity.country,
      toCountry: toCity.country,
      checkInDate: toISODateString(formValue.checkInDate),
      checkOutDate: toISODateString(formValue.checkOutDate),
      rooms: travelers?.rooms || 1,
      adults: travelers?.adults || 1,
      children: travelers?.children || 0,
      bookingFor: mapHolidayBookingFor(this.bookingState.bookingType()),
      page: 1,
    });
  }

  getLocationDetail(controlName: 'from' | 'to'): string {
    const value = this.holidaySearchForm.get(controlName)?.value;
    if (!value) return '';
    const cities =
      controlName === 'from' ? this.searchFacade.citiesFrom() : this.searchFacade.citiesTo();
    const city = cities.find((item) => item.id.toString() === String(value));
    return city?.label || city?.country || '';
  }

  getFormattedDate(controlName: string): string {
    return formatDateForSearchBar(this.holidaySearchForm.get(controlName)?.value);
  }
}
