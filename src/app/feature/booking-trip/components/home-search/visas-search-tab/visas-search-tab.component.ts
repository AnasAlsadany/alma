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
import { takeUntilDestroyed, toObservable, toSignal } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import {
  FormBuilder,
  FormGroupDirective,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { map, skip, startWith, take } from 'rxjs';
import { ToastrService } from 'ngx-toastr';

import { CustomDatePickerComponent } from 'src/app/shared/components/inputs/custom-date-picker/custom-date-picker.component';
import {
  SelectInputComponent,
  SelectOption,
} from 'src/app/shared/components/inputs/select-input/select-input.component';
import { RadioInputComponent } from 'src/app/shared/components/inputs/radio-input/radio-input.component';
import { CustomBtnComponent } from 'src/app/shared/components/button/custom-btn/custom-btn.component';
import { RoutingUtil } from '../../../utils/routing.util';
import { BookingStateService } from '../../../pages/flight-bookings/services/state/booking.state';
import {
  clearBookingForControl,
  subscribeClearBookingForOnCorporateChange,
} from '../../../utils/helpers/clear-booking-for-on-corporate-change.util';
import {
  VisaSearchFacade,
  VisaSearchStore,
} from '../../../pages/visas-booking/services';
import { Traveler } from '../../../pages/hotel-booking/services/models/hotel-search.models';
import {
  formatDateShort,
  getDayName,
  mapVisaBookingFor,
  normalizeTravelerIds,
  toISODateString,
} from '../../../pages/visas-booking/utils/visa-search.utils';
import type { VisaSearchTraveler } from '../../../pages/visas-booking/services/models/visa-search.models';

const IGNORE_CLICK_SELECTORS =
  '.custom-dropdown,.option-item,.search-input,.custom-select-display,.custom-calendar,.date-picker-input,.calendar-header,.calendar-body';

@Component({
  selector: 'app-visas-search-tab',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    CustomDatePickerComponent,
    SelectInputComponent,
    RadioInputComponent,
    CustomBtnComponent,
    TranslateModule,
  ],
  templateUrl: './visas-search-tab.component.html',
  styleUrl: './visas-search-tab.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VisasSearchTabComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly parentForm = inject(FormGroupDirective);
  private readonly destroyRef = inject(DestroyRef);
  private readonly router = inject(Router);
  private readonly searchFacade = inject(VisaSearchFacade);
  private readonly searchStore = inject(VisaSearchStore);
  private readonly routingUtil = inject(RoutingUtil);
  private readonly bookingState = inject(BookingStateService);
  private readonly toastr = inject(ToastrService);
  private readonly translate = inject(TranslateService);

  @ViewChild('destinationSelect') destinationSelect!: SelectInputComponent;
  @ViewChild('visaTypeSelect') visaTypeSelect!: SelectInputComponent;
  @ViewChild('departureDatePicker') departureDatePicker!: CustomDatePickerComponent;
  @ViewChild('returnDatePicker') returnDatePicker!: CustomDatePickerComponent;
  @ViewChild('bookingForSelect') bookingForSelect!: SelectInputComponent;

  /** Past dates are disabled in the date pickers (today remains selectable). */
  readonly todayDate = signal((() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return today;
  })());

  readonly visaSearchForm = this.fb.group({
    entryType: ['single', Validators.required],
    destination: [''],
    visaType: [''],
    departureDate: [null as Date | string | null, Validators.required],
    returnDate: [null as Date | string | null, Validators.required],
    bookingFor: [[] as (string | number)[], Validators.required],
  });

  /** Return date cannot be before departure (or today when departure is empty). */
  readonly returnMinDate = toSignal(
    this.visaSearchForm.controls.departureDate.valueChanges.pipe(
      startWith(this.visaSearchForm.controls.departureDate.value),
      map((departure) => {
        const today = this.todayDate();
        if (!departure) return today;
        const date = departure instanceof Date ? departure : new Date(departure);
        if (Number.isNaN(date.getTime())) return today;
        const normalized = new Date(date);
        normalized.setHours(0, 0, 0, 0);
        return normalized > today ? normalized : today;
      }),
    ),
    { initialValue: this.todayDate() },
  );

  readonly allTravelers = this.searchFacade.travelers;
  readonly travelers = computed(() =>
    this.allTravelers().filter((traveler) => traveler.canBook),
  );

  readonly entryTypeOptions = computed(() => {
    const values = this.searchFacade.entryTypeValues();
    if (!values.length) {
      return [
        { value: 'single', label: 'HOME_SEARCH.VISAS.SINGLE_ENTRY' },
        { value: 'multi', label: 'HOME_SEARCH.VISAS.MULTI_ENTRY' },
      ];
    }
    return values.map((value) => ({
      value,
      label:
        value === 'multi'
          ? 'HOME_SEARCH.VISAS.MULTI_ENTRY'
          : 'HOME_SEARCH.VISAS.SINGLE_ENTRY',
    }));
  });

  readonly destinationOptions = computed<SelectOption[]>(() =>
    this.searchFacade.locations().map((location) => ({
      value: String(location.location_id ?? location.id),
      label: location.name,
    })),
  );

  readonly visaTypeOptions = computed<SelectOption[]>(() =>
    this.searchFacade.visaTypes().map((item) => ({
      value: item.value,
      label: item.label,
    })),
  );

  readonly bookingForOptions = computed<SelectOption[]>(() =>
    this.travelers().map((traveler) => ({
      value: traveler.id.toString(),
      label: traveler.name,
    })),
  );

  /** Clears traveler selection when booking type changes (must run in injection context). */
  private readonly clearBookingForOnBookingTypeChange = toObservable(
    this.bookingState.bookingType,
  )
    .pipe(skip(1), takeUntilDestroyed())
    .subscribe(() => {
      clearBookingForControl(this.visaSearchForm.get('bookingFor'));
    });

  ngOnInit(): void {
    this.searchFacade.loadInitialData();
    this.registerFormWithParent();
    subscribeClearBookingForOnCorporateChange(
      this.bookingState,
      this.destroyRef,
      () => this.visaSearchForm.get('bookingFor'),
    );
    this.searchStore.setPage(1);
  }

  onSubmit(): void {
    this.visaSearchForm.markAllAsTouched();
    if (this.visaSearchForm.invalid) {
      this.showError('FILL_REQUIRED_FIELDS');
      return;
    }

    const formValue = this.visaSearchForm.getRawValue();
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

    if (!selectedTravelers.length) {
      this.showError('FILL_REQUIRED_FIELDS');
      return;
    }

    const departureStr = toISODateString(formValue.departureDate);
    const returnStr = toISODateString(formValue.returnDate);
    if (!departureStr || !returnStr || !this.validateDates(departureStr, returnStr)) {
      return;
    }

    const locationId = formValue.destination
      ? Number(formValue.destination)
      : null;
    const location = this.searchFacade
      .locations()
      .find(
        (item) =>
          String(item.location_id ?? item.id) === String(formValue.destination),
      );

    const travelers: VisaSearchTraveler[] = selectedTravelers.map((traveler) => ({
      traveler_type:
        traveler.type === 'family_member' ? 'family_member' : 'user',
      traveler_id: Number(traveler.id),
    }));

    this.searchStore.updateState({
      bookingFor: mapVisaBookingFor(this.bookingState.bookingType()),
      travelers,
      departureDate: departureStr,
      returnDate: returnStr,
      entryType: (formValue.entryType as 'single' | 'multi') || 'single',
      visaType: formValue.visaType || null,
      locationId: locationId && !Number.isNaN(locationId) ? locationId : null,
      locationName: location?.name ?? null,
      page: 1,
      perPage: 12,
    });

    if (!this.searchStore.hasValidSearch()) {
      this.showError('INVALID_SEARCH');
      return;
    }

    this.routingUtil
      .navigate('visas/list')
      .catch(() => this.showError('NAVIGATION_FAILED'));
  }

  getDestinationDetail(): string {
    const value = this.visaSearchForm.get('destination')?.value;
    if (!value) return '';
    const location = this.searchFacade
      .locations()
      .find((item) => String(item.location_id ?? item.id) === String(value));
    return location?.slug || location?.visa_category || '';
  }

  getBookingForDetail(): string {
    const ids = normalizeTravelerIds(this.visaSearchForm.get('bookingFor')?.value);
    if (!ids.length) return '';
    const firstTraveler = this.travelers().find(
      (traveler) => String(traveler.id) === String(ids[0]),
    );
    const firstLabel = firstTraveler?.email ?? firstTraveler?.name ?? String(ids[0]);
    return ids.length > 1 ? `${firstLabel} +${ids.length - 1}` : firstLabel;
  }

  getDateSubtext(controlName: string): string {
    return getDayName(this.visaSearchForm.get(controlName)?.value);
  }

  getFormattedDate(controlName: string): string {
    return formatDateShort(this.visaSearchForm.get(controlName)?.value);
  }

  openDestinationDropdown = (event: Event) =>
    this.handleFieldClick(event, this.destinationSelect);
  openVisaTypeDropdown = (event: Event) =>
    this.handleFieldClick(event, this.visaTypeSelect);
  openDepartureDatePicker = (event: Event) =>
    this.handleFieldClick(event, this.departureDatePicker);
  openReturnDatePicker = (event: Event) =>
    this.handleFieldClick(event, this.returnDatePicker);
  openBookingForDropdown = (event: Event) =>
    this.handleFieldClick(event, this.bookingForSelect);

  private registerFormWithParent(): void {
    try {
      this.parentForm.form.addControl('visaSearch', this.visaSearchForm);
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

  private validateDates(departure: string, returnDate: string): boolean {
    const departureDate = new Date(departure);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    departureDate.setHours(0, 0, 0, 0);

    if (isNaN(departureDate.getTime())) {
      this.showError('INVALID_DATE_FORMAT');
      return false;
    }
    if (departureDate < today) {
      this.showError('PAST_DATE');
      return false;
    }

    const returnDt = new Date(returnDate);
    returnDt.setHours(0, 0, 0, 0);
    if (isNaN(returnDt.getTime())) {
      this.showError('INVALID_DATE_FORMAT');
      return false;
    }
    if (returnDt < departureDate) {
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
