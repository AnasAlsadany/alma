import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ViewChild,
  computed,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import {
  FormBuilder,
  FormGroupDirective,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { Router } from '@angular/router';
import { CustomDatePickerComponent } from 'src/app/shared/components/inputs/custom-date-picker/custom-date-picker.component';
import {
  SelectInputComponent,
  SelectOption,
} from 'src/app/shared/components/inputs/select-input/select-input.component';
import { CustomBtnComponent } from 'src/app/shared/components/button/custom-btn/custom-btn.component';
import { RoutingUtil } from '../../../utils/routing.util';
import { BookingStateService } from '../../../pages/flight-bookings/services/state/booking.state';
import { subscribeClearBookingForOnCorporateChange } from '../../../utils/helpers/clear-booking-for-on-corporate-change.util';
import { InsuranceSearchFacade, InsuranceSearchStore } from '../../../pages/insurance-booking/services';
import type { Traveler } from '../../../pages/hotel-booking/services/models/hotel-search.models';
import {
  formatDateShort,
  formatInsuranceBookingForLabel,
  getDayName,
  mapInsuranceBookingFor,
  mapTravelersToRefs,
  normalizeTravelerIds,
  toISODateString,
} from '../../../pages/insurance-booking/utils/insurance-search.utils';

const IGNORE_CLICK_SELECTORS =
  '.custom-dropdown,.option-item,.search-input,.custom-select-display,.custom-calendar,.date-picker-input,.calendar-header,.calendar-body';

@Component({
  selector: 'app-insurance-search-tab',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    CustomDatePickerComponent,
    SelectInputComponent,
    CustomBtnComponent,
    TranslateModule,
  ],
  templateUrl: './insurance-search-tab.component.html',
  styleUrl: './insurance-search-tab.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InsuranceSearchTabComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly parentForm = inject(FormGroupDirective, { optional: true });
  private readonly destroyRef = inject(DestroyRef);
  private readonly searchFacade = inject(InsuranceSearchFacade);
  private readonly searchStore = inject(InsuranceSearchStore);
  private readonly routingUtil = inject(RoutingUtil);
  private readonly bookingState = inject(BookingStateService);
  private readonly toastr = inject(ToastrService);
  private readonly translate = inject(TranslateService);
  private readonly router = inject(Router);

  @ViewChild('destinationSelect') destinationSelect!: SelectInputComponent;
  @ViewChild('startDatePicker') startDatePicker!: CustomDatePickerComponent;
  @ViewChild('endDatePicker') endDatePicker!: CustomDatePickerComponent;
  @ViewChild('travelerSelect') travelerSelect!: SelectInputComponent;

  readonly todayDate = signal(new Date());
  readonly isSubmitting = signal(false);

  readonly insuranceSearchForm = this.fb.group({
    destination: ['', Validators.required],
    startDate: [null as Date | string | null, Validators.required],
    endDate: [null as Date | string | null, Validators.required],
    traveler: [[] as (string | number)[], Validators.required],
  });

  readonly destinations = this.searchFacade.destinations;
  readonly travelers = computed(() =>
    this.searchFacade.travelers().filter((traveler) => traveler.canBook),
  );

  readonly destinationOptions = computed<SelectOption[]>(() =>
    this.destinations().map((destination) => ({
      value: String(destination.id),
      label: destination.name,
    })),
  );

  readonly travelerOptions = computed<SelectOption[]>(() =>
    this.travelers().map((traveler) => ({
      value: String(traveler.id),
      label: traveler.name,
    })),
  );

  ngOnInit(): void {
    this.searchFacade.loadInitialData();
    this.registerFormWithParent();
    subscribeClearBookingForOnCorporateChange(
      this.bookingState,
      this.destroyRef,
      () => this.insuranceSearchForm.get('traveler'),
    );
    this.searchStore.setPage(1);
  }

  openDestinationDropdown = (event: Event) =>
    this.handleFieldClick(event, this.destinationSelect);

  openStartDatePicker = (event: Event) =>
    this.handleFieldClick(event, this.startDatePicker);

  openEndDatePicker = (event: Event) =>
    this.handleFieldClick(event, this.endDatePicker);

  openTravelerDropdown = (event: Event) =>
    this.handleFieldClick(event, this.travelerSelect);

  onSubmit(): void {
    this.insuranceSearchForm.markAllAsTouched();
    if (this.insuranceSearchForm.invalid || this.isSubmitting()) {
      this.showError('FILL_REQUIRED_FIELDS');
      return;
    }

    const formValue = this.insuranceSearchForm.getRawValue();
    const destination = this.destinations().find(
      (item) => String(item.id) === String(formValue.destination),
    );
    if (!destination) {
      this.showError('INVALID_LOCATION');
      return;
    }

    const travelerIds = normalizeTravelerIds(formValue.traveler);
    if (!travelerIds.length) {
      this.showError('FILL_REQUIRED_FIELDS');
      return;
    }

    const selectedTravelers = this.travelers().filter((traveler) =>
      travelerIds.some((id) => String(id) === String(traveler.id)),
    );
    const incomplete = selectedTravelers.find(
      (traveler) => traveler.canBook === false || traveler.requiresProfileCompletion,
    );
    if (incomplete) {
      this.handleIncompleteProfile(incomplete);
      return;
    }

    const startDate = toISODateString(formValue.startDate);
    const endDate = toISODateString(formValue.endDate);
    if (!startDate || !endDate || endDate < startDate) {
      this.showError('INVALID_DATES');
      return;
    }

    this.isSubmitting.set(true);
    this.searchStore.updateState({
      destinationId: destination.id,
      destinationName: destination.name,
      destinationLabel: destination.label || destination.name,
      startDate,
      endDate,
      travelers: mapTravelersToRefs(travelerIds, this.searchFacade.travelers()),
      bookingFor: mapInsuranceBookingFor(this.bookingState.bookingType()),
      page: 1,
      perPage: 15,
      sort: 'price_asc',
    });

    if (!this.searchStore.hasValidSearch()) {
      this.isSubmitting.set(false);
      this.showError('INVALID_SEARCH');
      return;
    }

    this.routingUtil
      .navigate('insurances/list')
      .catch(() => this.showError('NAVIGATION_FAILED'))
      .finally(() => this.isSubmitting.set(false));
  }

  getDestinationDetail(): string {
    const value = this.insuranceSearchForm.get('destination')?.value;
    const destination = this.destinations().find((item) => String(item.id) === String(value));
    if (!destination) return '';
    return (
      destination.label ||
      [destination.code, destination.city, destination.country].filter(Boolean).join(', ')
    );
  }

  getDateSubtext(controlName: 'startDate' | 'endDate'): string {
    return getDayName(this.insuranceSearchForm.get(controlName)?.value);
  }

  getFormattedDate(controlName: 'startDate' | 'endDate'): string {
    return formatDateShort(this.insuranceSearchForm.get(controlName)?.value);
  }

  /** Compact travelers display: first name/email, then +N for the rest (hotel parity). */
  getTravelersCountLabel(): string {
    const ids = normalizeTravelerIds(this.insuranceSearchForm.get('traveler')?.value);
    if (!ids.length) {
      return this.translate.instant('INSURANCE_SEARCH.TRAVELERS_AGE');
    }

    const firstTraveler = this.travelers().find(
      (traveler) => String(traveler.id) === String(ids[0]),
    );
    const firstLabel =
      firstTraveler?.name ?? firstTraveler?.email ?? String(ids[0]);
    return ids.length > 1 ? `${firstLabel} +${ids.length - 1}` : firstLabel;
  }

  getBookingForSubtitle(): string {
    return formatInsuranceBookingForLabel(
      mapInsuranceBookingFor(this.bookingState.bookingType()),
    );
  }

  private handleFieldClick(
    event: Event,
    component: SelectInputComponent | CustomDatePickerComponent | null,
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

  private handleIncompleteProfile(traveler: Traveler): void {
    this.toastr.warning(
      this.translate.instant('ERRORS.INCOMPLETE_PROFILE'),
      this.translate.instant('ERRORS.INCOMPLETE_PROFILE_TITLE'),
      { timeOut: 5000 },
    );
    setTimeout(() => {
      this.router.navigate([traveler.profileCompletionUrl || '/profile/complete']);
    }, 1000);
  }

  private registerFormWithParent(): void {
    try {
      if (this.parentForm?.form) {
        this.parentForm.form.addControl('insuranceSearch', this.insuranceSearchForm);
      }
    } catch {
      // Parent form may already contain the control
    }
  }

  private showError(key: string): void {
    const message = this.translate.instant(`ERRORS.${key}`);
    this.toastr.error(
      message === `ERRORS.${key}` ? key : message,
      '',
      { timeOut: 4000 },
    );
  }
}
