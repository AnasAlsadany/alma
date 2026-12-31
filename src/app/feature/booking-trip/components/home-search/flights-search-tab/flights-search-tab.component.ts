import {
  Component,
  DestroyRef,
  QueryList,
  ViewChild,
  ViewChildren,
  computed,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import {
  FormArray,
  FormBuilder,
  FormGroup,
  FormGroupDirective,
  ReactiveFormsModule,
} from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { map, startWith } from 'rxjs/operators';
import { CustomDatePickerComponent } from 'src/app/shared/components/inputs/custom-date-picker/custom-date-picker.component';
import { SelectInputComponent, SelectOption } from 'src/app/shared/components/inputs/select-input/select-input.component';
import { RadioInputComponent } from 'src/app/shared/components/inputs/radio-input/radio-input.component';
import { CustomBtnComponent } from 'src/app/shared/components/button/custom-btn/custom-btn.component';
import { FlightsOptionsFacade } from '../../../pages/flight-bookings/services/state/flights-options.facade';
import { FlightsSearchFacade } from '../../../pages/flight-bookings/services/state/flights-search.facade';
import { DropdownTreavelersSelectComponent } from '../../../shared/business/dropdown-treavelers-select/dropdown-treavelers-select.component';
import {
  createDefaultFlightTravelersValue,
  createFlightSearchForm,
} from './services/utils/flight-search-form.factory';
import { toggleFlightSearchField } from './services/helpers/flight-search-tab-ui.helper';
import { collectFlightSearchValidationErrors } from './services/validators/flight-search-validation.errors';
import { FlightMultiCitySegmentsService } from './services/flight-multi-city-segments.service';
import { FlightSearchTabSubmitFacade } from './services/flight-search-tab-submit.facade';
import {
  formatFlightSearchDateLabel,
  formatFlightSearchDateSubtext,
  resolveFlightReturnMinDate,
} from './services/utils/flight-search-date.utils';
import { syncFlightSearchValidatorsForTripType } from './services/validators/flight-search-form.validators-sync.util';
import { resolveFlightTripTypeLabel } from './services/utils/flight-search-trip-type-label.util';
import { BookingStateService } from '../../../pages/flight-bookings/services/state/booking.state';
import { SnackbarService } from 'src/app/shared/components/snackbar/snackbar.service';
import { subscribeClearBookingForOnCorporateChange } from '../../../utils/helpers/clear-booking-for-on-corporate-change.util';

@Component({
  selector: 'app-flights-search-tab',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    CustomDatePickerComponent,
    SelectInputComponent,
    RadioInputComponent,
    CustomBtnComponent,
    TranslateModule,
    DropdownTreavelersSelectComponent,
  ],
  templateUrl: './flights-search-tab.component.html',
  styleUrl: './flights-search-tab.component.css',
})
export class FlightsSearchTabComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly destroyRef = inject(DestroyRef);
  private readonly parentForm = inject(FormGroupDirective);
  private readonly optionsFacade = inject(FlightsOptionsFacade);
  private readonly searchFacade = inject(FlightsSearchFacade);
  private readonly segmentsService = inject(FlightMultiCitySegmentsService);
  private readonly submitFacade = inject(FlightSearchTabSubmitFacade);
  private readonly snackbar = inject(SnackbarService);
  private readonly translate = inject(TranslateService);
  private readonly bookingState = inject(BookingStateService);

  private readonly submitted = signal(false);
  private readonly langTick = signal(0);

  readonly flightSearchForm = createFlightSearchForm(this.fb);
  readonly todayDate = signal(new Date());
  readonly returnMinDate = toSignal(
    this.flightSearchForm.get('departure_date')!.valueChanges.pipe(
      startWith(this.flightSearchForm.get('departure_date')!.value),
      map((dep) => resolveFlightReturnMinDate(dep, this.todayDate())),
    ),
    {
      initialValue: resolveFlightReturnMinDate(
        this.flightSearchForm.get('departure_date')!.value,
        this.todayDate(),
      ),
    },
  );

  readonly tripTypeOptions = computed<SelectOption[]>(() => {
    this.langTick();
    return this.optionsFacade.tripTypeFormOptions().map((option) => ({
      ...option,
      label: resolveFlightTripTypeLabel(
        this.translate,
        option.value,
        option.label,
      ),
    }));
  });
  readonly classOptions = this.optionsFacade.classOptions;
  readonly airportOptions = this.optionsFacade.airportOptions;
  readonly bookingForOptions = this.optionsFacade.bookingTypeOptions;
  readonly airportDetails = this.optionsFacade.airportDetails;
  readonly travelersOptions = this.optionsFacade.travelersOptions;

  readonly classOptionsForDropdown = computed(() =>
    this.classOptions().map((opt) => ({
      value: String(opt.value),
      label: opt.label,
    })),
  );

  constructor() {
    this.destroyRef.onDestroy(() => this.segmentsService.disconnect());
  }

  ngOnInit(): void {
    this.optionsFacade.loadOptions();
    this.segmentsService.initializeSegments(this.flightSearchForm);
    this.optionsFacade.loadTravelers();
    this.segmentsService.watchSearchTypeChanges(
      this.flightSearchForm,
      this.destroyRef,
    );
    this.translate.onLangChange
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.langTick.update((v) => v + 1));
    this.registerWithParentForm();
    this.initializeTravelers();
    subscribeClearBookingForOnCorporateChange(
      this.bookingState,
      this.destroyRef,
      () => this.flightSearchForm.get('booking_for'),
    );
    syncFlightSearchValidatorsForTripType(
      this.flightSearchForm,
      this.segments,
      this.flightSearchForm.get('search_type')?.value,
    );
  }

  get segments(): FormArray {
    return this.segmentsService.getSegments(this.flightSearchForm);
  }

  getSegmentGroup(index: number): FormGroup {
    return this.segments.at(index) as FormGroup;
  }

  addCity(): void {
    this.segmentsService.addCity(this.flightSearchForm);
  }

  removeCity(index: number): void {
    this.segmentsService.removeCity(this.flightSearchForm, index);
  }

  onSubmit(): void {
    this.submitted.set(true);
    if (this.flightSearchForm.invalid) {
      this.flightSearchForm.markAllAsTouched();
      const errors = this.validationErrors();
      if (errors.length > 0) {
        this.snackbar.error(errors.join(', '));
      } else {
        this.snackbar.error(
          this.translate.instant('FLIGHT_BOOKING.PLEASE_COMPLETE_ALL_REQUIRED_FIELDS') ||
            'Please complete all required fields',
        );
      }
      return;
    }

    this.submitFacade.submit(this.flightSearchForm);
  }

  validationErrors(): string[] {
    return collectFlightSearchValidationErrors({
      submitted: this.submitted(),
      form: this.flightSearchForm,
      segments: this.segments,
    });
  }

  swapFromTo(): void {
    const from_city_id = this.flightSearchForm.get('from_city_id')?.value;
    const to_city_id = this.flightSearchForm.get('to_city_id')?.value;
    this.flightSearchForm.patchValue({
      from_city_id: to_city_id,
      to_city_id: from_city_id,
    });
  }

  getAirportDetail(controlName: 'from_city_id' | 'to_city_id'): string {
    const val = this.flightSearchForm.get(controlName)?.value;
    if (!val) {
      return '';
    }
    return this.optionsFacade.getAirportDetailById(val);
  }

  getSegmentAirportDetail(
    index: number,
    controlName: 'from_city_id' | 'to_city_id',
  ): string {
    const segment = this.segments.at(index);
    if (!segment) {
      return '';
    }
    const val = segment.get(controlName)?.value;
    if (!val) {
      return '';
    }
    return this.optionsFacade.getAirportDetailById(val);
  }

  getDateSubtext(controlName: string): string {
    return formatFlightSearchDateSubtext(
      this.flightSearchForm.get(controlName)?.value,
      (dateStr) => this.searchFacade.formatDateDay(dateStr),
    );
  }

  getFormattedDate(controlName: string): string {
    return formatFlightSearchDateLabel(
      this.flightSearchForm.get(controlName)?.value,
      (dateStr) => this.searchFacade.formatDateShort(dateStr),
    );
  }

  getSegmentDateSubtext(index: number, controlName: string): string {
    const segment = this.segments.at(index);
    return formatFlightSearchDateSubtext(
      segment?.get(controlName)?.value,
      (dateStr) => this.searchFacade.formatDateDay(dateStr),
    );
  }

  getSegmentFormattedDate(index: number, controlName: string): string {
    const segment = this.segments.at(index);
    return formatFlightSearchDateLabel(
      segment?.get(controlName)?.value,
      (dateStr) => this.searchFacade.formatDateShort(dateStr),
    );
  }

  getBookingForSecondaryDetail(): string {
    const bookingForValue = this.flightSearchForm.get('booking_for')?.value;
    const ids = Array.isArray(bookingForValue)
      ? bookingForValue
      : bookingForValue != null && bookingForValue !== ''
        ? [bookingForValue]
        : [];
    const firstId = ids[0];
    if (firstId == null || firstId === '') {
      return '';
    }
    const traveler = this.optionsFacade.getTravelerById(firstId);
    return traveler?.email?.trim() || traveler?.name?.trim() || '';
  }

  @ViewChild('fromSelect') fromSelect!: SelectInputComponent;
  @ViewChild('toSelect') toSelect!: SelectInputComponent;
  @ViewChild('departureDatePicker') departureDatePicker!: CustomDatePickerComponent;
  @ViewChild('returnDatePicker') returnDatePicker!: CustomDatePickerComponent;
  @ViewChild('classSelect') classSelect!: SelectInputComponent;
  @ViewChild('bookingForSelect') bookingForSelect!: SelectInputComponent;
  @ViewChildren('segmentFromSelect') segmentFromSelects!: QueryList<SelectInputComponent>;
  @ViewChildren('segmentToSelect') segmentToSelects!: QueryList<SelectInputComponent>;
  @ViewChildren('segmentDatePicker') segmentDatePickers!: QueryList<CustomDatePickerComponent>;

  openFromDropdown = (event: Event) =>
    toggleFlightSearchField(event, this.fromSelect);
  openToDropdown = (event: Event) => toggleFlightSearchField(event, this.toSelect);
  openDepartureDatePicker = (event: Event) =>
    toggleFlightSearchField(event, this.departureDatePicker);
  openReturnDatePicker = (event: Event) =>
    toggleFlightSearchField(event, this.returnDatePicker);
  openClassDropdown = (event: Event) =>
    toggleFlightSearchField(event, this.classSelect);
  openBookingForDropdown = (event: Event) =>
    toggleFlightSearchField(event, this.bookingForSelect);
  openSegmentFromDropdown = (event: Event, index: number) =>
    toggleFlightSearchField(event, this.segmentFromSelects.toArray()[index]);
  openSegmentToDropdown = (event: Event, index: number) =>
    toggleFlightSearchField(event, this.segmentToSelects.toArray()[index]);
  openSegmentDatePicker = (event: Event, index: number) =>
    toggleFlightSearchField(event, this.segmentDatePickers.toArray()[index]);

  private initializeTravelers(): void {
    const travelersControl = this.flightSearchForm.get('travelers');
    if (!travelersControl) {
      return;
    }
    travelersControl.setValue(createDefaultFlightTravelersValue());
  }

  private registerWithParentForm(): void {
    try {
      this.parentForm.form.addControl('flightSearch', this.flightSearchForm);
    } catch {
      // Parent form not available
    }
  }
}
