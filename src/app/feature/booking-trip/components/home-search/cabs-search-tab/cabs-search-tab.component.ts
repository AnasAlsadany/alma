import {
  Component,
  computed,
  inject,
  OnInit,
  ViewChild,
  DestroyRef,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import {
  FormBuilder,
  FormGroupDirective,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { CommonModule } from '@angular/common';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { take } from 'rxjs';
import { ToastrService } from 'ngx-toastr';
import { CustomDatePickerComponent } from 'src/app/shared/components/inputs/custom-date-picker/custom-date-picker.component';
import { SelectInputComponent, SelectOption } from 'src/app/shared/components/inputs/select-input/select-input.component';
import { RadioInputComponent } from 'src/app/shared/components/inputs/radio-input/radio-input.component';
import { CustomBtnComponent } from 'src/app/shared/components/button/custom-btn/custom-btn.component';
import { CabSearchFacade, CabSearchStore } from '../../../pages/cab-booking/services';
import { Traveler } from '../../../pages/cab-booking/services/models/cab-search.models';
import {
  normalizeTravelerIds,
  toISODateString,
} from '../../../pages/hotel-booking/utils/hotel-search.utils';
import { RoutingUtil } from '../../../utils/routing.util';
import { BookingStateService } from '../../../pages/flight-bookings/services/state/booking.state';
import { subscribeClearBookingForOnCorporateChange } from '../../../utils/helpers/clear-booking-for-on-corporate-change.util';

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
    TranslateModule,
  ],
  templateUrl: './cabs-search-tab.component.html',
  styleUrl: './cabs-search-tab.component.css',
})
export class CabsSearchTabComponent implements OnInit {
  private readonly _fb = inject(FormBuilder);
  private readonly destroyRef = inject(DestroyRef);
  private readonly parentForm = inject(FormGroupDirective);
  private readonly route = inject(ActivatedRoute);
  private readonly cabSearchFacade = inject(CabSearchFacade);
  private readonly cabSearchStore = inject(CabSearchStore);
  private readonly routingUtil = inject(RoutingUtil);
  private readonly router = inject(Router);
  private readonly toastr = inject(ToastrService);
  private readonly translate = inject(TranslateService);
  private readonly bookingState = inject(BookingStateService);

  cabSearchForm = this._fb.group({
    serviceType: ['rental'],
    pickUpLocation: ['', Validators.required],
    dropOffLocation: ['', Validators.required],
    departureDate: ['', Validators.required],
    returnDate: ['', Validators.required],
    pickUpTime: ['10:00', Validators.required],
    dropOffTime: ['18:00', Validators.required],
    bookingFor: [[] as (string | number)[]],
  });

  serviceTypeOptions = [
    { value: 'rental', label: 'HOME_SEARCH.CABS.RENTAL' },
    { value: 'transfer', label: 'HOME_SEARCH.CABS.TRANSFER' },
  ];

  /**
   * Stable options array: only recomputes when `locations()` changes.
   * A template getter that returned a new array every CD destroyed *ngFor rows
   * mid-click, so options could not be selected.
   */
  readonly locationOptions = computed<SelectOption[]>(() =>
    this.cabSearchFacade.locations().map((loc) => ({
      value: loc.id.toString(),
      label: loc.displayName || loc.name,
    })),
  );

  readonly locationsLoading = this.cabSearchFacade.locationsLoading;

  readonly allTravelers = this.cabSearchFacade.travelers;
  readonly travelers = computed(() =>
    this.allTravelers().filter((t) => !!t.canBook),
  );
  readonly travelersLoading = this.cabSearchFacade.travelersLoading;

  readonly bookingForOptions = computed<SelectOption[]>(() =>
    this.travelers().map((t) => ({
      value: t.id.toString(),
      label: t.name,
    })),
  );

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
    { value: '18:00', label: '06:00 PM' },
  ];

  ngOnInit(): void {
    this.cabSearchFacade.loadInitialData();
    subscribeClearBookingForOnCorporateChange(
      this.bookingState,
      this.destroyRef,
      () => this.cabSearchForm.get('bookingFor'),
    );

    try {
      this.parentForm.form.addControl('cabSearch', this.cabSearchForm);
    } catch (e) {
      // ignore if parentForm not available
    }

    this.cabSearchForm.get('serviceType')?.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((serviceType) => {
      const returnDateCtrl = this.cabSearchForm.get('returnDate');
      const dropOffTimeCtrl = this.cabSearchForm.get('dropOffTime');

      if (serviceType === 'transfer') {
        returnDateCtrl?.clearValidators();
        dropOffTimeCtrl?.clearValidators();
        this.cabSearchForm.patchValue(
          { returnDate: '', dropOffTime: '' },
          { emitEvent: false },
        );
      } else {
        returnDateCtrl?.setValidators(Validators.required);
        dropOffTimeCtrl?.setValidators(Validators.required);
        if (!dropOffTimeCtrl?.value) {
          this.cabSearchForm.patchValue({ dropOffTime: '18:00' }, { emitEvent: false });
        }
      }

      returnDateCtrl?.updateValueAndValidity({ emitEvent: false });
      dropOffTimeCtrl?.updateValueAndValidity({ emitEvent: false });
    });
  }

  onSubmit(): void {
    this.cabSearchForm.markAllAsTouched();
    if (this.cabSearchForm.invalid) {
      this.showError('FILL_REQUIRED_FIELDS');
      return;
    }

    const formValue = this.cabSearchForm.value;

    const pickupLoc = this.cabSearchFacade
      .locations()
      .find((l) => l.id.toString() === String(formValue.pickUpLocation));

    const dropoffLoc = this.cabSearchFacade
      .locations()
      .find((l) => l.id.toString() === String(formValue.dropOffLocation));

    if (!pickupLoc || !dropoffLoc) {
      this.showError('INVALID_LOCATION');
      return;
    }

    const pickupDateIso = toISODateString(formValue.departureDate);
    const returnDateIso = formValue.returnDate
      ? toISODateString(formValue.returnDate)
      : '';

    if (!pickupDateIso) {
      this.showError('SELECT_DATES');
      return;
    }
    if (!this.validateDates(pickupDateIso, returnDateIso)) return;

    const bookingForIds = normalizeTravelerIds(formValue.bookingFor);
    const selectedTravelers = bookingForIds.length
      ? this.travelers().filter((t) =>
          bookingForIds.some((id) => String(id) === String(t.id)),
        )
      : [];
    const invalidTraveler = selectedTravelers.find((t) => !t.canBook);
    if (invalidTraveler) {
      this.handleIncompleteProfile(invalidTraveler);
      return;
    }
    const travelerIds = bookingForIds.map((id) =>
      typeof id === 'number' ? id : isNaN(Number(id)) ? id : Number(id),
    );

    this.cabSearchStore.updateState({
      pickupLocationId: pickupLoc ? Number(pickupLoc.id) : null,
      pickupCity: pickupLoc?.city ?? null,
      pickupCountry: pickupLoc?.country ?? null,
      dropoffLocationId: dropoffLoc ? Number(dropoffLoc.id) : null,
      dropoffCity: dropoffLoc?.city ?? null,
      pickupDate: pickupDateIso || null,
      returnDate: returnDateIso || null,
      pickupTime: formValue.pickUpTime || null,
      dropoffTime: formValue.dropOffTime || null,
      adults: Math.max(1, travelerIds.length || 1),
      children: 0,
      serviceType: formValue.serviceType ?? 'rental',
      travelerIds,
      page: 1,
    });

    this.routingUtil.navigate('cabs/list').catch(() => this.showError('NAVIGATION_FAILED'));
  }

  private validateDates(pickupDate: string, returnDate: string): boolean {
    const pickup = new Date(pickupDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    pickup.setHours(0, 0, 0, 0);

    if (isNaN(pickup.getTime())) {
      this.showError('INVALID_DATE_FORMAT');
      return false;
    }
    if (pickup < today) {
      this.showError('PAST_DATE');
      return false;
    }
    if (this.isRental() && returnDate) {
      const ret = new Date(returnDate);
      ret.setHours(0, 0, 0, 0);
      if (isNaN(ret.getTime())) {
        this.showError('INVALID_DATE_FORMAT');
        return false;
      }
      if (ret <= pickup) {
        this.showError('CHECKOUT_BEFORE_CHECKIN');
        return false;
      }
    }
    return true;
  }

  swapLocations(): void {
    const pickUp = this.cabSearchForm.get('pickUpLocation')?.value;
    const dropOff = this.cabSearchForm.get('dropOffLocation')?.value;
    this.cabSearchForm.patchValue({ pickUpLocation: dropOff, dropOffLocation: pickUp });
  }

  getLocationDetail(controlName: 'pickUpLocation' | 'dropOffLocation'): string {
    const val = this.cabSearchForm.get(controlName)?.value;
    if (!val) return '';
    const loc = this.cabSearchFacade.locations().find((l) => l.id.toString() === String(val));
    return loc?.city || loc?.name || '';
  }

  getLocationSecondaryDetail(controlName: 'pickUpLocation' | 'dropOffLocation'): string {
    const val = this.cabSearchForm.get(controlName)?.value;
    if (!val) return '';
    const loc = this.cabSearchFacade.locations().find((l) => l.id.toString() === String(val));
    return loc?.country || '';
  }

  getDropOffLocationDisplay(): string {
    if (!this.isRental()) return 'Same as pickup';
    return this.getLocationDetail('dropOffLocation');
  }

  getPickUpTimeDetail(): string {
    return this.cabSearchForm.get('pickUpTime')?.value || '';
  }

  getDropOffTimeDetail(): string {
    return this.cabSearchForm.get('dropOffTime')?.value || '';
  }

  isRental(): boolean {
    return this.cabSearchForm.get('serviceType')?.value === 'rental';
  }

  getBookingForDetail(): string {
    const val = this.cabSearchForm.get('bookingFor')?.value;
    const ids = normalizeTravelerIds(val);
    if (!ids.length) return '';

    const firstTraveler = this.travelers().find(
      (t) => String(t.id) === String(ids[0]),
    );
    const firstLabel =
      firstTraveler?.email ?? firstTraveler?.name ?? String(ids[0]);
    return ids.length > 1 ? `${firstLabel} +${ids.length - 1}` : firstLabel;
  }

  getDateSubtext(controlName: string): string {
    const dateValue = this.cabSearchForm.get(controlName)?.value;
    if (!dateValue) return '';
    const date = new Date(dateValue);
    if (isNaN(date.getTime())) return '';
    const lang = this.translate.currentLang || 'en';
    return new Intl.DateTimeFormat(lang, { weekday: 'long' }).format(date);
  }

  getFormattedDate(controlName: string): string {
    const dateValue = this.cabSearchForm.get(controlName)?.value;
    if (!dateValue) return '';
    const date = new Date(dateValue);
    if (isNaN(date.getTime())) return '';
    const lang = this.translate.currentLang || 'en';
    // e.g. "22 Jun '25" (locale-aware month name)
    const day = new Intl.DateTimeFormat(lang, { day: 'numeric' }).format(date);
    const month = new Intl.DateTimeFormat(lang, { month: 'short' }).format(date);
    const year = String(date.getFullYear()).slice(-2);
    return `${day} ${month}'${year}`;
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
    const fullKey = `ERRORS.${messageKey}`;
    this.translate
      .get(fullKey)
      .pipe(take(1))
      .subscribe((msg) => {
        const text = msg && msg !== fullKey ? msg : messageKey;
        this.toastr.error(text, '', { timeOut: 4000 });
      });
  }

  @ViewChild('pickUpLocationSelect') pickUpLocationSelect!: SelectInputComponent;
  @ViewChild('dropOffLocationSelect') dropOffLocationSelect!: SelectInputComponent;
  @ViewChild('departureDatePicker') departureDatePicker!: CustomDatePickerComponent;
  @ViewChild('returnDatePicker') returnDatePicker!: CustomDatePickerComponent;
  @ViewChild('pickUpTimeSelect') pickUpTimeSelect!: SelectInputComponent;
  @ViewChild('dropOffTimeSelect') dropOffTimeSelect!: SelectInputComponent;
  @ViewChild('bookingForSelect') bookingForSelect!: SelectInputComponent;

  private readonly ignoreSelectors =
    '.custom-dropdown,.option-item,.search-input,.custom-select-display,.custom-calendar,.date-picker-input,.calendar-header,.calendar-body';

  private handleFieldClick(
    event: Event,
    component: SelectInputComponent | CustomDatePickerComponent | null,
  ): void {
    if (!component || (event.target as HTMLElement).closest(this.ignoreSelectors)) return;
    'toggleDropdown' in component ? component.toggleDropdown() : component.toggleCalendar();
  }

  openPickUpLocationDropdown = (event: Event) =>
    this.handleFieldClick(event, this.pickUpLocationSelect);
  openDropOffLocationDropdown = (event: Event) =>
    this.handleFieldClick(event, this.dropOffLocationSelect);
  openDepartureDatePicker = (event: Event) =>
    this.handleFieldClick(event, this.departureDatePicker);
  openReturnDatePicker = (event: Event) => this.handleFieldClick(event, this.returnDatePicker);
  openPickUpTimeDropdown = (event: Event) => this.handleFieldClick(event, this.pickUpTimeSelect);
  openDropOffTimeDropdown = (event: Event) =>
    this.handleFieldClick(event, this.dropOffTimeSelect);
  openBookingForDropdown = (event: Event) => this.handleFieldClick(event, this.bookingForSelect);
}
