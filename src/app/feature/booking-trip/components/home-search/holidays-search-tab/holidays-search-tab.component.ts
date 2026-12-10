import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  OnInit,
  signal,
  ViewChild,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import {
  FormBuilder,
  FormGroupDirective,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { map, startWith, take } from 'rxjs';
import { ToastrService } from 'ngx-toastr';

import { CustomDatePickerComponent } from 'src/app/shared/components/inputs/custom-date-picker/custom-date-picker.component';
import {
  SelectInputComponent,
  SelectOption,
} from 'src/app/shared/components/inputs/select-input/select-input.component';
import { CustomBtnComponent } from 'src/app/shared/components/button/custom-btn/custom-btn.component';
import {
  DropdownTreavelersSelectComponent,
  TravelersValue,
} from 'src/app/feature/booking-trip/shared/business/dropdown-treavelers-select/dropdown-treavelers-select.component';
import { RoutingUtil } from '../../../utils/routing.util';
import { BookingStateService } from '../../../pages/flight-bookings/services/state/booking.state';
import { subscribeClearBookingForOnCorporateChange } from '../../../utils/helpers/clear-booking-for-on-corporate-change.util';
import {
  HolidayFiltersStore,
  HolidaySearchFacade,
  HolidaySearchStore,
} from '../../../pages/holiday-booking/services';
import { Traveler } from '../../../pages/hotel-booking/services/models/hotel-search.models';
import {
  formatDateShort,
  getDayName,
  mapHolidayBookingFor,
  normalizeTravelerIds,
  toISODateString,
} from '../../../pages/holiday-booking/utils/holiday-search.utils';

const IGNORE_CLICK_SELECTORS =
  '.custom-dropdown,.option-item,.search-input,.custom-select-display,.custom-calendar,.date-picker-input,.calendar-header,.calendar-body';

@Component({
  selector: 'app-holidays-search-tab',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    CustomDatePickerComponent,
    SelectInputComponent,
    CustomBtnComponent,
    TranslateModule,
    DropdownTreavelersSelectComponent,
  ],
  templateUrl: './holidays-search-tab.component.html',
  styleUrl: './holidays-search-tab.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HolidaysSearchTabComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly parentForm = inject(FormGroupDirective);
  private readonly destroyRef = inject(DestroyRef);
  private readonly router = inject(Router);
  private readonly searchFacade = inject(HolidaySearchFacade);
  private readonly searchStore = inject(HolidaySearchStore);
  private readonly filtersStore = inject(HolidayFiltersStore);
  private readonly routingUtil = inject(RoutingUtil);
  private readonly bookingState = inject(BookingStateService);
  private readonly toastr = inject(ToastrService);
  private readonly translate = inject(TranslateService);

  @ViewChild('fromSelect') fromSelect!: SelectInputComponent;
  @ViewChild('toSelect') toSelect!: SelectInputComponent;
  @ViewChild('checkInDatePicker') checkInDatePicker!: CustomDatePickerComponent;
  @ViewChild('checkOutDatePicker') checkOutDatePicker!: CustomDatePickerComponent;
  @ViewChild('bookingForSelect') bookingForSelect!: SelectInputComponent;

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
        adults: 1,
        children: 0,
        infants: 0,
      } as TravelersValue,
      Validators.required,
    ],
    bookingFor: [[] as (string | number)[], Validators.required],
  });

  /** Check-out cannot be before check-in (or today when check-in is empty). */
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

  readonly citiesFrom = this.searchFacade.citiesFrom;
  readonly citiesTo = this.searchFacade.citiesTo;
  readonly allTravelers = this.searchFacade.travelers;
  readonly travelers = computed(() =>
    this.allTravelers().filter((traveler) => traveler.canBook),
  );

  readonly fromCityOptions = computed<SelectOption[]>(() =>
    this.citiesFrom().map((city) => ({
      value: city.id.toString(),
      label: city.name,
    })),
  );

  readonly toCityOptions = computed<SelectOption[]>(() =>
    this.citiesTo().map((city) => ({
      value: city.id.toString(),
      label: city.name,
    })),
  );

  readonly bookingForOptions = computed<SelectOption[]>(() =>
    this.travelers().map((traveler) => ({
      value: traveler.id.toString(),
      label: traveler.name,
    })),
  );

  ngOnInit(): void {
    this.searchFacade.loadInitialData();
    this.registerFormWithParent();
    subscribeClearBookingForOnCorporateChange(
      this.bookingState,
      this.destroyRef,
      () => this.holidaySearchForm.get('bookingFor'),
    );
    this.searchStore.setPage(1);
    this.filtersStore.resetFilters();
  }

  onSubmit(): void {
    this.holidaySearchForm.markAllAsTouched();
    if (this.holidaySearchForm.invalid) {
      this.showError('FILL_REQUIRED_FIELDS');
      return;
    }

    const formValue = this.holidaySearchForm.getRawValue();
    const fromCity = this.citiesFrom().find(
      (city) => city.id.toString() === String(formValue.from),
    );
    const toCity = this.citiesTo().find(
      (city) => city.id.toString() === String(formValue.to),
    );

    if (!fromCity || !toCity) {
      this.showError('INVALID_LOCATION');
      return;
    }

    const bookingForIds = normalizeTravelerIds(formValue.bookingFor);
    const selectedTravelers = bookingForIds.length
      ? this.travelers().filter((traveler) =>
          bookingForIds.some((id) => String(id) === String(traveler.id)),
        )
      : [];

    const invalidTraveler = selectedTravelers.find((traveler) => !traveler.canBook);
    if (invalidTraveler) {
      this.handleIncompleteProfile(invalidTraveler);
      return;
    }

    const checkInStr = toISODateString(formValue.checkInDate);
    const checkOutStr = toISODateString(formValue.checkOutDate);
    if (!checkInStr || !checkOutStr || !this.validateDates(checkInStr, checkOutStr)) {
      return;
    }

    const travelers = formValue.roomAndGuest as TravelersValue;
    const travelerIds = bookingForIds.map((id) =>
      typeof id === 'number' ? id : Number(id),
    );

    this.searchStore.updateState({
      fromCityId: fromCity.id,
      toCityId: toCity.id,
      fromCity: fromCity.name,
      toCity: toCity.name,
      fromCountry: fromCity.country,
      toCountry: toCity.country,
      checkInDate: checkInStr,
      checkOutDate: checkOutStr,
      rooms: travelers?.rooms || 1,
      adults: travelers?.adults || 1,
      children: travelers?.children || 0,
      travelerIds,
      bookingFor: mapHolidayBookingFor(this.bookingState.bookingType()),
      page: 1,
      perPage: 15,
    });

    if (!this.searchStore.hasValidSearch()) {
      this.showError('INVALID_SEARCH');
      return;
    }

    this.routingUtil
      .navigate('holidays/list')
      .catch(() => this.showError('NAVIGATION_FAILED'));
  }

  swapFromTo(): void {
    const from = this.holidaySearchForm.get('from')?.value;
    const to = this.holidaySearchForm.get('to')?.value;
    this.holidaySearchForm.patchValue({ from: to, to: from });
  }

  getLocationDetail(controlName: 'from' | 'to'): string {
    const value = this.holidaySearchForm.get(controlName)?.value;
    if (!value) return '';
    const cities = controlName === 'from' ? this.citiesFrom() : this.citiesTo();
    const city = cities.find((item) => item.id.toString() === String(value));
    return city?.label || city?.country || '';
  }

  getBookingForDetail(): string {
    const ids = normalizeTravelerIds(this.holidaySearchForm.get('bookingFor')?.value);
    if (!ids.length) return '';
    const firstTraveler = this.travelers().find(
      (traveler) => String(traveler.id) === String(ids[0]),
    );
    const firstLabel = firstTraveler?.email ?? firstTraveler?.name ?? String(ids[0]);
    return ids.length > 1 ? `${firstLabel} +${ids.length - 1}` : firstLabel;
  }

  getDateSubtext(controlName: string): string {
    return getDayName(this.holidaySearchForm.get(controlName)?.value);
  }

  getFormattedDate(controlName: string): string {
    return formatDateShort(this.holidaySearchForm.get(controlName)?.value);
  }

  openFromDropdown = (event: Event) => this.handleFieldClick(event, this.fromSelect);
  openToDropdown = (event: Event) => this.handleFieldClick(event, this.toSelect);
  openCheckInDatePicker = (event: Event) =>
    this.handleFieldClick(event, this.checkInDatePicker);
  openCheckOutDatePicker = (event: Event) =>
    this.handleFieldClick(event, this.checkOutDatePicker);
  openBookingForDropdown = (event: Event) =>
    this.handleFieldClick(event, this.bookingForSelect);

  private registerFormWithParent(): void {
    try {
      this.parentForm.form.addControl('holidaySearch', this.holidaySearchForm);
    } catch {
      // Already registered
    }
  }

  private handleIncompleteProfile(traveler: Traveler): void {
    this.toastr.warning(
      'Selected traveler must complete their profile before booking',
      'Incomplete Profile',
      { timeOut: 5000 },
    );
    setTimeout(() => {
      this.router.navigate([traveler.profileCompletionUrl || '/profile/complete']);
    }, 1000);
  }

  private showError(messageKey: string): void {
    this.translate
      .get(`ERRORS.${messageKey}`)
      .pipe(take(1))
      .subscribe((msg) => {
        this.toastr.error(msg, '', { timeOut: 4000 });
      });
  }

  private validateDates(checkIn: string, checkOut: string): boolean {
    const checkInDate = new Date(checkIn);
    const checkOutDate = new Date(checkOut);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    checkInDate.setHours(0, 0, 0, 0);
    checkOutDate.setHours(0, 0, 0, 0);

    if (isNaN(checkInDate.getTime()) || isNaN(checkOutDate.getTime())) {
      this.showError('INVALID_DATE_FORMAT');
      return false;
    }
    if (checkInDate < today) {
      this.showError('PAST_DATE');
      return false;
    }
    if (checkOutDate <= checkInDate) {
      this.showError('CHECKOUT_BEFORE_CHECKIN');
      return false;
    }
    return true;
  }

  private handleFieldClick(
    event: Event,
    component: SelectInputComponent | CustomDatePickerComponent | null,
  ): void {
    if (!component || (event.target as HTMLElement).closest(IGNORE_CLICK_SELECTORS)) {
      return;
    }
    'toggleDropdown' in component ? component.toggleDropdown() : component.toggleCalendar();
  }
}
