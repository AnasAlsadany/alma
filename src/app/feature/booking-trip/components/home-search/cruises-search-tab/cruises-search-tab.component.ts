import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  inject,
  OnInit,
  signal,
  ViewChild,
} from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import {
  FormGroup,
  NonNullableFormBuilder,
  FormGroupDirective,
  ReactiveFormsModule,
} from '@angular/forms';
import { CommonModule } from '@angular/common';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { Router } from '@angular/router';
import { combineLatest } from 'rxjs';
import { map, startWith } from 'rxjs/operators';
import { take } from 'rxjs';
import { ToastrService } from 'ngx-toastr';

import { CustomBtnComponent } from 'shared/components/button/custom-btn/custom-btn.component';
import { SelectInputComponent, SelectOption } from 'shared/components/inputs';
import { CustomDatePickerComponent } from 'shared/components/inputs/custom-date-picker/custom-date-picker.component';

import {
  CruiseLocation,
  CruiseSearchFacade,
  CruiseSearchStore,
  CruiseTraveler,
  CruiseTravelerIdItem,
} from '../../../pages/cruises-booking/services';
import { RoutingUtil } from '../../../utils/routing.util';
import {
  formatDateShort,
  getDayName,
  normalizeTravelerIds,
  toISODateString,
} from '../../../pages/hotel-booking/utils/hotel-search.utils';

import { CRUISES_SEARCH_IGNORE_CLICK_SELECTORS } from './constants/cruises-search-tab.constants';
import {
  CruiseDateControlName,
  CruiseLocationControlName,
  CruisesSearchFormValue,
} from './models/cruises-search-tab.models';
import {
  computeCruiseDurationNights,
  formatCruiseLocationSearchLabel,
  getCruiseLocationDetailLine,
  resolveCruiseReturnMinDate,
} from './utils/cruises-search-tab.utils';
import { BookingStateService } from '../../../pages/flight-bookings/services/state/booking.state';
import { subscribeClearBookingForOnCorporateChange } from '../../../utils/helpers/clear-booking-for-on-corporate-change.util';

type FieldToggleTarget = SelectInputComponent | CustomDatePickerComponent;

@Component({
  selector: 'app-cruises-search-tab',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    CustomDatePickerComponent,
    SelectInputComponent,
    CustomBtnComponent,
    TranslateModule,
  ],
  templateUrl: './cruises-search-tab.component.html',
  styleUrl: './cruises-search-tab.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CruisesSearchTabComponent implements OnInit {
  // ─── View children ───────────────────────────────────────────────────────────
  @ViewChild('fromSelect') fromSelect!: SelectInputComponent;
  @ViewChild('toSelect') toSelect!: SelectInputComponent;
  @ViewChild('bookingForSelect') bookingForSelect!: SelectInputComponent;
  @ViewChild('departureDatePicker') departureDatePicker!: CustomDatePickerComponent;
  @ViewChild('returnDatePicker') returnDatePicker!: CustomDatePickerComponent;

  // ─── Injected dependencies ───────────────────────────────────────────────────
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly parentForm = inject(FormGroupDirective, { optional: true });
  private readonly translate = inject(TranslateService);
  private readonly toastr = inject(ToastrService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly routingUtil = inject(RoutingUtil);
  private readonly bookingState = inject(BookingStateService);
  private readonly router = inject(Router);
  private readonly searchFacade = inject(CruiseSearchFacade);
  private readonly searchStore = inject(CruiseSearchStore);

  // ─── UI state ──────────────────────────────────────────────────────────────────
  readonly todayDate = signal(new Date());
  readonly isSubmitting = signal(false);

  // ─── Form ────────────────────────────────────────────────────────────────────
  readonly cruisesSearchForm: FormGroup = this.fb.group({
    from: [''],
    to: [''],
    departureDate: [''],
    returnDate: [''],
    bookingFor: [[] as (string | number)[]],
  });

  // ─── Facade-derived data ───────────────────────────────────────────────────────
  readonly locations = this.searchFacade.locations;
  private readonly allTravelers = this.searchFacade.travelers;
  readonly travelers = computed(() =>
    this.allTravelers().filter((t) => t.canBook),
  );
  private readonly initialDataReady = this.searchFacade.initialDataReady;

  readonly locationOptions = computed<SelectOption[]>(() =>
    this.locations().map((loc) => ({
      value: loc.id.toString(),
      label: formatCruiseLocationSearchLabel(loc),
    })),
  );

  readonly bookingForOptions = computed<SelectOption[]>(() =>
    this.travelers().map((t: CruiseTraveler) => ({
      value: t.id.toString(),
      label: t.name,
    })),
  );

  readonly returnMinDate = toSignal(
    this.cruisesSearchForm.get('departureDate')!.valueChanges.pipe(
      startWith(this.cruisesSearchForm.get('departureDate')!.value),
      map((dep) => resolveCruiseReturnMinDate(dep, this.todayDate())),
    ),
    { initialValue: this.todayDate() },
  );

  readonly durationNightsDisplay = toSignal(
    combineLatest([
      this.cruisesSearchForm
        .get('departureDate')!
        .valueChanges.pipe(
          startWith(this.cruisesSearchForm.get('departureDate')!.value),
        ),
      this.cruisesSearchForm
        .get('returnDate')!
        .valueChanges.pipe(
          startWith(this.cruisesSearchForm.get('returnDate')!.value),
        ),
    ]).pipe(map(([dep, ret]) => computeCruiseDurationNights(dep, ret))),
    { initialValue: null as number | null },
  );

  constructor() {
    effect(() => {
      if (!this.initialDataReady()) return;
    });
  }

  // ─── Lifecycle ───────────────────────────────────────────────────────────────
  ngOnInit(): void {
    this.searchFacade.loadInitialData();
    this.registerFormWithParent();
    subscribeClearBookingForOnCorporateChange(
      this.bookingState,
      this.destroyRef,
      () => this.cruisesSearchForm.get('bookingFor'),
    );
    this.syncDatesToStore();
    this.searchStore.setPage(1);
  }

  // ─── Template handlers (field openers) ────────────────────────────────────────
  openFromDropdown(event: Event): void {
    this.handleFieldClick(event, this.fromSelect);
  }

  openToDropdown(event: Event): void {
    this.handleFieldClick(event, this.toSelect);
  }

  openBookingForDropdown(event: Event): void {
    this.handleFieldClick(event, this.bookingForSelect);
  }

  openDepartureDatePicker(event: Event): void {
    this.handleFieldClick(event, this.departureDatePicker);
  }

  openReturnDatePicker(event: Event): void {
    this.handleFieldClick(event, this.returnDatePicker);
  }

  /** Opens return picker when user taps "Add return date" on the departure field */
  openReturnFromHint(event: Event): void {
    event.stopPropagation();
    this.returnDatePicker?.toggleCalendar();
  }

  // ─── Template display helpers ──────────────────────────────────────────────────
  getLocationDetail(controlName: CruiseLocationControlName): string {
    const loc = this.findLocation(this.getControlValue(controlName));
    return loc ? getCruiseLocationDetailLine(loc) : '';
  }

  getBookingForDetail(): string {
    const ids = normalizeTravelerIds(this.getControlValue('bookingFor'));
    if (!ids.length) return '';

    const firstTraveler = this.travelers().find(
      (t) => String(t.id) === String(ids[0]),
    );
    const firstLabel =
      firstTraveler?.email ?? firstTraveler?.name ?? String(ids[0]);
    return ids.length > 1 ? `${firstLabel} +${ids.length - 1}` : firstLabel;
  }

  hasReturnDate(): boolean {
    return !!toISODateString(this.getControlValue('returnDate'));
  }

  getDateSubtext(controlName: CruiseDateControlName): string {
    return getDayName(this.getControlValue(controlName));
  }

  getFormattedDate(controlName: CruiseDateControlName): string {
    return formatDateShort(this.getControlValue(controlName));
  }

  onSubmit(): void {
    this.cruisesSearchForm.markAllAsTouched();
    if (this.cruisesSearchForm.invalid) {
      this.showError('FILL_REQUIRED_FIELDS');
      return;
    }
    if (this.isSubmitting()) return;

    const formValue = this.cruisesSearchForm.getRawValue() as CruisesSearchFormValue;
    const departureDateStr = toISODateString(formValue.departureDate);
    const returnDateStr = toISODateString(formValue.returnDate);

    if (!formValue.from || !formValue.to) {
      this.showError('FILL_REQUIRED_FIELDS');
      return;
    }
    if (!departureDateStr || !returnDateStr) {
      this.showError('SELECT_DATES');
      return;
    }
    if (!this.validateDates(departureDateStr, returnDateStr)) {
      return;
    }

    const bookingForIds = normalizeTravelerIds(formValue.bookingFor);
    const selectedTravelers = this.resolveSelectedTravelers(bookingForIds);

    if (this.travelers().length > 0 && !bookingForIds.length) {
      this.cruisesSearchForm.get('bookingFor')?.setErrors({ required: true });
      this.showError('FILL_REQUIRED_FIELDS');
      return;
    }

    const invalidTraveler = selectedTravelers.find((t) => !t.canBook);
    if (invalidTraveler) {
      this.handleIncompleteProfile(invalidTraveler);
      return;
    }

    const fromLoc = this.findLocation(formValue.from);
    const toLoc = this.findLocation(formValue.to);
    if (!fromLoc || !toLoc) {
      this.showError('INVALID_LOCATION');
      return;
    }

    this.persistSearchState(formValue, fromLoc, toLoc, departureDateStr, returnDateStr, bookingForIds);
    this.loadTravelerDetailsIfNeeded(selectedTravelers);
    this.navigateToResults();
  }

  // ─── Private: initialization ─────────────────────────────────────────────────
  private restoreBookingForFromStore(): void {
    const storedIds = this.searchStore.travelerIds();
    const control = this.cruisesSearchForm.get('bookingFor');
    const current = normalizeTravelerIds(control?.value);
    if (!storedIds.length || current.length) return;

    control?.setValue(
      storedIds.map((id) => String(id)),
      { emitEvent: false },
    );
  }

  private registerFormWithParent(): void {
    try {
      if (this.parentForm?.form) {
        this.parentForm.form.addControl('cruisesSearch', this.cruisesSearchForm);
      }
    } catch {
      // Parent may not expose a form group in some embed contexts
    }
  }

  private syncDatesToStore(): void {
    const init = this.cruisesSearchForm.getRawValue() as CruisesSearchFormValue;
    this.patchStoreDates(init.departureDate, init.returnDate);

    this.cruisesSearchForm.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((values) => {
        this.patchStoreDates(values.departureDate, values.returnDate);
      });
  }

  // ─── Private: submit helpers ─────────────────────────────────────────────────
  private resolveSelectedTravelers(
    bookingForIds: (string | number)[],
  ): CruiseTraveler[] {
    if (!bookingForIds.length) return [];
    return this.travelers().filter((t) =>
      bookingForIds.some((id) => String(id) === String(t.id)),
    );
  }

  private persistSearchState(
    formValue: CruisesSearchFormValue,
    fromLoc: CruiseLocation,
    toLoc: CruiseLocation,
    departureDateStr: string,
    returnDateStr: string,
    bookingForIds: (string | number)[],
  ): void {
    this.searchStore.updateState({
      fromLocationId: fromLoc.id ?? formValue.from ?? null,
      fromCity: fromLoc.city ?? null,
      fromCountry: fromLoc.country ?? null,
      toLocationId: toLoc.id ?? formValue.to ?? null,
      toCity: toLoc.city ?? null,
      toCountry: toLoc.country ?? null,
      departureDate: departureDateStr,
      returnDate: returnDateStr,
      travelerIds: bookingForIds.map((id) =>
        typeof id === 'number' ? id : isNaN(Number(id)) ? id : Number(id),
      ),
      page: 1,
    });
  }

  private loadTravelerDetailsIfNeeded(selectedTravelers: CruiseTraveler[]): void {
    if (!selectedTravelers.length) return;

    const travelerIds: CruiseTravelerIdItem[] = selectedTravelers.map((t) => ({
      type: (t.type as 'user' | 'family_member') ?? 'user',
      id: Number(t.id),
    }));
    this.searchFacade.loadTravelerDetails(travelerIds);
  }

  private navigateToResults(): void {
    this.isSubmitting.set(true);
    this.routingUtil
      .navigate('cruises/list')
      .catch(() => this.showError('NAVIGATION_FAILED'))
      .finally(() => this.isSubmitting.set(false));
  }

  // ─── Private: lookups & validation ───────────────────────────────────────────
  private getControlValue<K extends keyof CruisesSearchFormValue>(
    controlName: K,
  ): CruisesSearchFormValue[K] {
    return (this.cruisesSearchForm.get(controlName)?.value ??
      this.cruisesSearchForm.getRawValue()[controlName]) as CruisesSearchFormValue[K];
  }

  private findLocation(id: string): CruiseLocation | undefined {
    if (!id) return undefined;
    return this.locations().find((l) => l.id.toString() === id);
  }

  private validateDates(departure: string, returnDate: string): boolean {
    const depDate = new Date(departure);
    const retDate = new Date(returnDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    depDate.setHours(0, 0, 0, 0);
    retDate.setHours(0, 0, 0, 0);

    if (isNaN(depDate.getTime()) || isNaN(retDate.getTime())) {
      this.showError('INVALID_DATE_FORMAT');
      return false;
    }
    if (depDate < today) {
      this.showError('PAST_DATE');
      return false;
    }
    if (retDate <= depDate) {
      this.showError('RETURN_BEFORE_DEPARTURE');
      return false;
    }
    return true;
  }

  private handleIncompleteProfile(traveler: CruiseTraveler): void {
    this.toastr.warning(
      'Selected traveler must complete their profile before booking',
      'Incomplete Profile',
      { timeOut: 5000 },
    );
    setTimeout(() => {
      this.router.navigate([
        traveler.profileCompletionUrl || '/profile/complete',
      ]);
    }, 1000);
  }

  private patchStoreDates(
    departure: string | null | undefined,
    returnDate: string | null | undefined,
  ): void {
    this.searchStore.updateState({
      departureDate: toISODateString(departure ?? null) || null,
      returnDate: toISODateString(returnDate ?? null) || null,
    });
  }

  private handleFieldClick(event: Event, component: FieldToggleTarget | null): void {
    if (!component) return;
    const target = event.target as HTMLElement;
    if (target.closest(CRUISES_SEARCH_IGNORE_CLICK_SELECTORS)) return;

    if ('toggleDropdown' in component) {
      component.toggleDropdown();
      return;
    }
    if ('toggleCalendar' in component) {
      component.toggleCalendar();
    }
  }

  private showError(messageKey: string): void {
    this.translate
      .get(`ERRORS.${messageKey}`)
      .pipe(take(1))
      .subscribe((msg) => this.toastr.error(msg, '', { timeOut: 4000 }));
  }
}
