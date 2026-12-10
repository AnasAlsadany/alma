import {
  Component,
  inject,
  OnInit,
  ViewChild,
  ChangeDetectionStrategy,
  computed,
  DestroyRef,
} from '@angular/core';
import { Router } from '@angular/router';
import {
  FormBuilder,
  FormGroupDirective,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { CommonModule } from '@angular/common';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { take } from 'rxjs';

import { CustomDatePickerComponent } from 'src/app/shared/components/inputs/custom-date-picker/custom-date-picker.component';
import {
  SelectInputComponent,
  SelectOption,
} from 'src/app/shared/components/inputs/select-input/select-input.component';
import { RoomGuestPickerComponent } from './components/room-guest-picker/room-guest-picker.component';
import { CustomBtnComponent } from 'src/app/shared/components/button/custom-btn/custom-btn.component';
import { HotelFiltersStore, HotelSearchFacade, HotelSearchStore } from '../../../pages/hotel-booking/services';
import { Traveler } from '../../../pages/hotel-booking/services/models/hotel-search.models';
import { RoutingUtil } from '../../../utils/routing.util';
import {
  parseRoomAndGuest,
  toISODateString,
  normalizeTravelerIds,
  getDayName,
  formatDateShort,
} from '../../../pages/hotel-booking/utils/hotel-search.utils';
import { ToastrService } from 'ngx-toastr';
import { BookingStateService } from '../../../pages/flight-bookings/services/state/booking.state';
import { subscribeClearBookingForOnCorporateChange } from '../../../utils/helpers/clear-booking-for-on-corporate-change.util';

/** Form value shape for hotel search */
export interface HotelSearchFormValue {
  location: string | null;
  checkInDate: Date | string | null;
  checkOutDate: Date | string | null;
  roomAndGuest: string | null;
  bookingFor: (string | number)[];
  addFlight: boolean;
  addCar: boolean;
}

/** CSS selectors that should not trigger dropdown/calendar toggle */
const IGNORE_CLICK_SELECTORS =
  '.custom-dropdown,.option-item,.search-input,.custom-select-display,.custom-calendar,.date-picker-input,.calendar-header,.calendar-body';

@Component({
  selector: 'app-hotels-search-tab',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    CustomDatePickerComponent,
    SelectInputComponent,
    RoomGuestPickerComponent,
    CustomBtnComponent,
    TranslateModule,
  ],
  templateUrl: './hotels-search-tab.component.html',
  styleUrl: './hotels-search-tab.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HotelsSearchTabComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly destroyRef = inject(DestroyRef);
  private readonly parentForm = inject(FormGroupDirective);
  private readonly router = inject(Router);
  private readonly searchFacade = inject(HotelSearchFacade);
  private readonly hotelSearchStore = inject(HotelSearchStore);
  private readonly filtersStore = inject(HotelFiltersStore);
  private readonly toastr = inject(ToastrService);
  private readonly translate = inject(TranslateService);
  private readonly routingUtil = inject(RoutingUtil);
  private readonly bookingState = inject(BookingStateService);

  @ViewChild('locationSelect') locationSelect!: SelectInputComponent;
  @ViewChild('checkInDatePicker') checkInDatePicker!: CustomDatePickerComponent;
  @ViewChild('checkOutDatePicker') checkOutDatePicker!: CustomDatePickerComponent;
  @ViewChild('roomAndGuestPicker') roomAndGuestPicker!: RoomGuestPickerComponent;
  @ViewChild('bookingForSelect') bookingForSelect!: SelectInputComponent;

  /** Search form - location, dates, room/guest, booking for, addons */
  readonly hotelSearchForm = this.fb.group({
    location: ['', Validators.required],
    checkInDate: [null as Date | string | null, Validators.required],
    checkOutDate: [null as Date | string | null, Validators.required],
    roomAndGuest: ['1 Guest', Validators.required],
    bookingFor: [[] as (string | number)[]],
    addFlight: [false],
    addCar: [false],
  });

  /** Data from facade */
  readonly locations = this.searchFacade.locations;
  readonly allTravelers = this.searchFacade.travelers;
  readonly travelers = computed(() =>
    this.allTravelers().filter((t) => t.canBook)
  );
  readonly locationsLoading = this.searchFacade.locationsLoading;
  readonly travelersLoading = this.searchFacade.travelersLoading;
  readonly initialDataReady = this.searchFacade.initialDataReady;

  /** Select options derived from facade data */
  readonly locationOptions = computed<SelectOption[]>(() =>
    this.locations().map((loc) => ({
      value: loc.id.toString(),
      label: loc.displayName || loc.name,
    }))
  );

  readonly bookingForOptions = computed<SelectOption[]>(() =>
    this.travelers().map((t: Traveler) => ({
      value: t.id.toString(),
      label: t.name,
    }))
  );

  ngOnInit(): void {
    this.searchFacade.loadInitialData();
    this.registerFormWithParent();
    subscribeClearBookingForOnCorporateChange(
      this.bookingState,
      this.destroyRef,
      () => this.hotelSearchForm.get('bookingFor'),
    );
    // When returning back from results/errors, start a fresh search.
    this.hotelSearchStore.setPage(1);
    this.filtersStore.resetFilters();
  }

  /** Handles form submit - validates and navigates to hotel list */
  onSubmit(): void {
    this.hotelSearchForm.markAllAsTouched();
    if (!this.hotelSearchForm.valid) {
      this.showError('FILL_REQUIRED_FIELDS');
      return;
    }

    const formValue = this.hotelSearchForm.value as HotelSearchFormValue;

    if (!formValue.checkInDate || !formValue.checkOutDate) {
      this.showError('SELECT_DATES');
      return;
    }

    const selectedLocation = this.locations().find(
      (loc) => loc.id.toString() === formValue.location
    );
    if (!selectedLocation) {
      this.showError('INVALID_LOCATION');
      return;
    }

    const bookingForIds = normalizeTravelerIds(formValue.bookingFor);
    const selectedTravelers = bookingForIds.length
      ? this.travelers().filter((t) =>
          bookingForIds.some((id) => String(id) === String(t.id))
        )
      : [];

    const invalidTraveler = selectedTravelers.find((t) => !t.canBook);
    if (invalidTraveler) {
      this.handleIncompleteProfile(invalidTraveler);
      return;
    }

    const { rooms, adults, children, infants } = parseRoomAndGuest(
      formValue.roomAndGuest || '1 Guest'
    );

    const checkInStr = toISODateString(formValue.checkInDate);
    const checkOutStr = toISODateString(formValue.checkOutDate);
    if (!checkInStr || !checkOutStr) {
      this.showError('INVALID_DATES');
      return;
    }
    if (!this.validateDates(checkInStr, checkOutStr)) return;

    const travelerIds = bookingForIds.map((id) =>
      typeof id === 'number' ? id : isNaN(Number(id)) ? id : Number(id)
    );

    this.hotelSearchStore.updateState({
      checkInDate: checkInStr,
      checkOutDate: checkOutStr,
      locationId:
        typeof selectedLocation.id === 'number'
          ? selectedLocation.id
          : parseInt(selectedLocation.id.toString(), 10),
      city: selectedLocation.city,
      country: selectedLocation.country,
      rooms,
      adults,
      children,
      infants,
      travelerIds,
      page: 1,
      perPage: 10,
      addFlight: formValue.addFlight ?? false,
      addCar: formValue.addCar ?? false,
    });

    if (!this.hotelSearchStore.hasValidSearch()) {
      this.showError('INVALID_SEARCH');
      return;
    }

    this.navigateToResults();
  }

  /** Location country for sub-text display */
  getLocationDetail(): string {
    const val = this.hotelSearchForm.get('location')?.value;
    if (!val) return '';
    const location = this.locations().find((loc) => loc.id.toString() === val);
    return location?.country ?? '';
  }

  /** Compact booking-for display (first email/name +N) */
  getBookingForDetail(): string {
    const val = this.hotelSearchForm.get('bookingFor')?.value;
    const ids = normalizeTravelerIds(val);
    if (!ids.length) return '';

    const firstTraveler = this.travelers().find(
      (t) => String(t.id) === String(ids[0])
    );
    const firstLabel =
      firstTraveler?.email ?? firstTraveler?.name ?? String(ids[0]);
    return ids.length > 1 ? `${firstLabel} +${ids.length - 1}` : firstLabel;
  }

  /** Day name for date field (e.g. "Sunday") */
  getDateSubtext(controlName: string): string {
    const dateValue = this.hotelSearchForm.get(controlName)?.value;
    return getDayName(dateValue);
  }

  /** Short date format for display (e.g. "22 Jun'25") */
  getFormattedDate(controlName: string): string {
    const dateValue = this.hotelSearchForm.get(controlName)?.value;
    return formatDateShort(dateValue);
  }

  /** Opens dropdown/calendar when field container is clicked */
  openLocationDropdown = (e: Event) =>
    this.handleFieldClick(e, this.locationSelect);
  openCheckInDatePicker = (e: Event) =>
    this.handleFieldClick(e, this.checkInDatePicker);
  openCheckOutDatePicker = (e: Event) =>
    this.handleFieldClick(e, this.checkOutDatePicker);
  openRoomAndGuestDropdown = () => this.roomAndGuestPicker.toggleDropdown();
  openBookingForDropdown = (e: Event) =>
    this.handleFieldClick(e, this.bookingForSelect);

  private registerFormWithParent(): void {
    try {
      this.parentForm.form.addControl('hotelSearch', this.hotelSearchForm);
    } catch {
      // Already registered (e.g. tab switch)
    }
  }

  private handleIncompleteProfile(traveler: Traveler): void {
    this.toastr.warning(
      'Selected traveler must complete their profile before booking',
      'Incomplete Profile',
      { timeOut: 5000 }
    );
    setTimeout(() => {
      this.router.navigate([
        traveler.profileCompletionUrl || '/profile/complete',
      ]);
    }, 1000);
  }

  /** Shows translated error via toast; uses take(1) to avoid leak */
  private showError(messageKey: string): void {
    const fullKey = `ERRORS.${messageKey}`;
    this.translate
      .get(fullKey)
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

  private navigateToResults(): void {
    this.routingUtil
      .navigate('hotels/list')
      .catch(() => this.showError('NAVIGATION_FAILED'));
  }

  private handleFieldClick(
    event: Event,
    component: SelectInputComponent | CustomDatePickerComponent | null
  ): void {
    if (!component) return;
    const target = event.target as HTMLElement;
    if (target.closest(IGNORE_CLICK_SELECTORS)) return;

    if ('toggleDropdown' in component) {
      component.toggleDropdown();
    } else if ('toggleCalendar' in component) {
      component.toggleCalendar();
    }
  }
}
