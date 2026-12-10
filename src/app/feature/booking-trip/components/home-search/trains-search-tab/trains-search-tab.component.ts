import { ToastrService } from 'ngx-toastr';
import { Component, inject, OnInit, OnDestroy, DestroyRef, ViewChild, QueryList, ViewChildren, signal, computed } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { map, startWith } from 'rxjs/operators';
import { CommonModule } from '@angular/common';
import { AbstractControl, FormArray, FormBuilder, FormGroup, FormGroupDirective, ReactiveFormsModule, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { Subscription } from 'rxjs';
import { CustomDatePickerComponent } from 'src/app/shared/components/inputs/custom-date-picker/custom-date-picker.component';
import { SelectInputComponent } from 'src/app/shared/components/inputs/select-input/select-input.component';
import { RadioInputComponent } from 'src/app/shared/components/inputs/radio-input/radio-input.component';
import { CustomBtnComponent } from 'src/app/shared/components/button/custom-btn/custom-btn.component';
import { TrainSearchService, TRIP_TYPES, CONSTRAINTS } from './service/train-search.service';
import { TrainOptionsFacade } from '../../../pages/trains-booking/services/state/train-options.facade';
import { TrainsSearchFacade } from '../../../pages/trains-booking/services/state/trains-search.facade';
import { RoutingUtil } from '../../../utils/routing.util';
import {
  formatDateDay,
  formatDateShort,
  resolveTrainReturnMinDate,
  toTravelerIdNumbers,
} from '../../../pages/trains-booking/utils/helpers/train-format.util';
import { buildSearchTravelers } from '../../../utils/helpers/search-travelers.util';
import { BookingStateService } from '../../../pages/flight-bookings/services/state/booking.state';
import { subscribeClearBookingForOnCorporateChange } from '../../../utils/helpers/clear-booking-for-on-corporate-change.util';

function bookingForTravelersRequired(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null =>
    toTravelerIdNumbers(control.value).length ? null : { required: true };
}

@Component({
  selector: 'app-trains-search-tab',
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
  templateUrl: './trains-search-tab.component.html',
  styleUrl: './trains-search-tab.component.css'
})
export class TrainsSearchTabComponent implements OnInit, OnDestroy {
  private readonly fb = inject(FormBuilder);
  private readonly destroyRef = inject(DestroyRef);
  private readonly parentForm = inject(FormGroupDirective, { optional: true });
  private readonly trainSearchService = inject(TrainSearchService);
  private readonly trainOptionsFacade = inject(TrainOptionsFacade);
  private readonly trainsSearchFacade = inject(TrainsSearchFacade);
  private readonly routingUtil = inject(RoutingUtil);
  private readonly toastr = inject(ToastrService);
  private readonly translate = inject(TranslateService);
  private readonly bookingState = inject(BookingStateService);
  private readonly submitted = signal(false);
  private readonly langTick = signal(0);
  private segmentSubscriptions: Subscription[] = [];

  protected readonly MAX_SEGMENTS = CONSTRAINTS.MAX_SEGMENTS;
  protected readonly TRIP_TYPES = TRIP_TYPES;

  readonly trainSearchForm = this.fb.group({
    search_type: ['one_way', Validators.required],
    from_city_id: [null as number | null, Validators.required],
    to_city_id: [null as number | null, Validators.required],
    departure_date: ['', Validators.required],
    return_date: [null],
    class: [null, Validators.required],
    booking_for: [[] as (string | number)[], bookingForTravelersRequired()],
    add_hotel: [false],
    add_car: [false],
    segments: this.fb.array([]),
  });

  readonly todayDate = signal(new Date());
  readonly returnMinDate = toSignal(
    this.trainSearchForm.get('departure_date')!.valueChanges.pipe(
      startWith(this.trainSearchForm.get('departure_date')!.value),
      map((dep) => resolveTrainReturnMinDate(dep, this.todayDate())),
    ),
    {
      initialValue: resolveTrainReturnMinDate(
        this.trainSearchForm.get('departure_date')!.value,
        this.todayDate(),
      ),
    },
  );

  readonly tripTypeOptions = computed(() => {
    this.langTick();
    return this.trainOptionsFacade.tripTypeFormOptions().map((option) => ({
      ...option,
      label: this.toTripTypeLabel(option.value, option.label),
    }));
  });
  readonly classOptions = this.trainOptionsFacade.classOptions;
  readonly cityOptions = this.trainOptionsFacade.cityOptions;
  readonly bookingForOptions = this.trainOptionsFacade.travelersOptions;
  get segments(): FormArray {
    return this.trainSearchForm.get('segments') as FormArray;
  }

  getSegmentGroup(index: number): FormGroup {
    return this.segments.at(index) as FormGroup;
  }

  ngOnInit(): void {
    this.trainOptionsFacade.loadOptions();
    this.trainOptionsFacade.loadTravelers();
    this.initializeSegments();
    this.setupTripTypeReaction();
    this.translate.onLangChange
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.langTick.update((value) => value + 1));
    this.registerWithParentForm();
    subscribeClearBookingForOnCorporateChange(
      this.bookingState,
      this.destroyRef,
      () => this.trainSearchForm.get('booking_for'),
    );
  }

  private toTripTypeLabel(value: string | number, fallback: string): string {
    const keyByType: Record<string, string> = {
      one_way: 'HOME_SEARCH.TRIP.ONE_WAY',
      round_trip: 'HOME_SEARCH.TRIP.ROUND_TRIP',
      multi_city: 'HOME_SEARCH.TRIP.MULTI_CITY',
    };
    const key = keyByType[String(value)];
    return key ? this.translate.instant(key) : fallback;
  }

  private initializeSegments(): void {
    if (this.segments.length === 0) {
      this.segments.push(this.createSegment(null, null, ''));
    }
    this.setupSegmentConnections();
  }

  private setupTripTypeReaction(): void {
    this.trainSearchForm.get('search_type')?.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((searchType) => {
        if (searchType === TRIP_TYPES.MULTI_CITY) {
          this.resetSegmentsForMultiCity();
        }
      });
  }

  private registerWithParentForm(): void {
    if (this.parentForm?.form) {
      try {
        this.parentForm.form.addControl('trainSearch', this.trainSearchForm);
      } catch { /* Parent form not available */ }
    }
  }

  private createSegment(from_city_id: number | null = null, to_city_id: number | null = null, departure_date: string = ''): FormGroup {
    return this.fb.group({
      from_city_id: [from_city_id],
      to_city_id: [to_city_id],
      departure_date: [departure_date],
    });
  }

  private resetSegmentsForMultiCity(): void {
    while (this.segments.length > 0) {
      this.segments.removeAt(0);
    }
    this.segments.push(this.createSegment(null, null, ''));
    this.setupSegmentConnections();
  }

  addCity(): void {
    if (this.segments.length >= CONSTRAINTS.MAX_SEGMENTS) return;
    this.segments.push(this.createSegment(null, null, ''));
    this.setupSegmentConnections();
  }

  removeCity(index: number): void {
    if (index >= 0 && index < this.segments.length) {
      this.segments.removeAt(index);
      this.setupSegmentConnections();
    }
  }

  private setupSegmentConnections(): void {
    this.cleanupSegmentSubscriptions();
    if (this.trainSearchForm.get('search_type')?.value !== TRIP_TYPES.MULTI_CITY) return;

    if (this.segments.length > 0) {
      const mainToCityControl = this.trainSearchForm.get('to_city_id');
      const firstSegment = this.segments.at(0) as FormGroup;
      const firstSegmentFromCityControl = firstSegment.get('from_city_id');

      if (mainToCityControl && firstSegmentFromCityControl) {
        const mainToCityId = mainToCityControl.value;
        if (mainToCityId !== null && mainToCityId !== undefined) {
          firstSegmentFromCityControl.setValue(mainToCityId, { emitEvent: false });
        }

        const subscription = mainToCityControl.valueChanges.subscribe((toCityId: number | null) => {
          if (toCityId !== null && toCityId !== undefined) {
            firstSegmentFromCityControl.setValue(toCityId, { emitEvent: false });
          }
        });
        this.segmentSubscriptions.push(subscription);
      }
    }

    for (let i = 0; i < this.segments.length - 1; i++) {
      const currentSegment = this.segments.at(i) as FormGroup;
      const nextSegment = this.segments.at(i + 1) as FormGroup;
      const toCityControl = currentSegment.get('to_city_id');
      const nextFromCityControl = nextSegment.get('from_city_id');

      if (toCityControl && nextFromCityControl) {
        const currentToCityId = toCityControl.value;
        if (currentToCityId !== null && currentToCityId !== undefined) {
          nextFromCityControl.setValue(currentToCityId, { emitEvent: false });
        }

        const subscription = toCityControl.valueChanges.subscribe((toCityId: number | null) => {
          if (toCityId !== null && toCityId !== undefined) {
            nextFromCityControl.setValue(toCityId, { emitEvent: false });
          }
        });
        this.segmentSubscriptions.push(subscription);
      }
    }
  }

  private cleanupSegmentSubscriptions(): void {
    this.segmentSubscriptions.forEach(sub => sub.unsubscribe());
    this.segmentSubscriptions = [];
  }

  ngOnDestroy(): void {
    this.cleanupSegmentSubscriptions();
  }

  onSubmit(): void {
    this.submitted.set(true);
    if (this.trainSearchForm.invalid) {
      this.trainSearchForm.markAllAsTouched();
      const errors = this.getValidationErrors();
      if (errors.length > 0) {
        const errorMessage = errors.join(', ');
        this.toastr.error(errorMessage, 'Validation Error', { timeOut: 5000 });
      } else {
        this.toastr.error(
          this.translate.instant('FLIGHT_BOOKING.PLEASE_COMPLETE_ALL_REQUIRED_FIELDS') || 'Please complete all required fields',
          '',
          { timeOut: 5000 }
        );
      }
      return;
    }

    const formValue = this.trainSearchForm.getRawValue();
    this.trainsSearchFacade.submitSearch(formValue as Record<string, unknown>);

    const queryParams: Record<string, unknown> = {
      search_type: formValue.search_type,
      from_city_id: formValue.from_city_id,
      to_city_id: formValue.to_city_id,
      departure_date: formValue.departure_date,
      class: formValue.class,
    };

    if (formValue.return_date) {
      queryParams['return_date'] = formValue.return_date;
    }

    const travelerIds = toTravelerIdNumbers(formValue.booking_for);
    const searchTravelers = buildSearchTravelers(
      travelerIds,
      'train',
      this.trainOptionsFacade.travelersList(),
    );
    if (searchTravelers.length) {
      queryParams['travelers'] = JSON.stringify(searchTravelers);
      queryParams['booking_for'] = searchTravelers[0].traveler_id;
    }

    if (formValue.search_type === TRIP_TYPES.MULTI_CITY) {
      const segments = formValue.segments;
      if (segments && Array.isArray(segments) && segments.length > 0) {
        queryParams['segments'] = JSON.stringify(segments);
      }
    }

    this.routingUtil.navigate('trains/list', { queryParams }).catch(() => {});
  }

  getValidationErrors(): string[] {
    if (!this.submitted()) return [];

    const f = this.trainSearchForm;
    const errors: string[] = [];

    if (f.get('from_city_id')?.invalid) {
      errors.push('From city is required');
    }
    if (f.get('to_city_id')?.invalid) {
      errors.push('To city is required');
    }
    if (f.get('departure_date')?.invalid) {
      errors.push('Departure date is required');
    }
    if (f.get('class')?.invalid) {
      errors.push('Class is required');
    }
    if (f.get('booking_for')?.invalid) {
      errors.push('Booking for is required');
    }

    return errors;
  }

  swapFromTo(): void {
    const from_city_id = this.trainSearchForm.get('from_city_id')?.value;
    const to_city_id = this.trainSearchForm.get('to_city_id')?.value;
    this.trainSearchForm.patchValue({ from_city_id: to_city_id, to_city_id: from_city_id });
  }

  getCityDetail(controlName: 'from_city_id' | 'to_city_id'): string {
    const val = this.trainSearchForm.get(controlName)?.value;
    if (!val) return '';
    return this.trainOptionsFacade.getCityDetailById(val);
  }

  getSegmentCityDetail(index: number, controlName: 'from_city_id' | 'to_city_id'): string {
    const segment = this.segments.at(index);
    if (!segment) return '';
    const val = segment.get(controlName)?.value;
    if (!val) return '';
    return this.trainOptionsFacade.getCityDetailById(val);
  }

  getBookingForSecondaryDetail(): string {
    const bookingForValue = this.trainSearchForm.get('booking_for')?.value;
    return this.trainOptionsFacade.getBookingForSecondaryDetail(bookingForValue ?? null);
  }

  getDateSubtext(controlName: string): string {
    return formatDateDay(this.trainSearchForm.get(controlName)?.value);
  }

  getFormattedDate(controlName: string): string {
    return formatDateShort(this.trainSearchForm.get(controlName)?.value);
  }

  getSegmentDateSubtext(index: number, controlName: string): string {
    return formatDateDay(this.segments.at(index)?.get(controlName)?.value);
  }

  getSegmentFormattedDate(index: number, controlName: string): string {
    return formatDateShort(this.segments.at(index)?.get(controlName)?.value);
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

  private readonly ignoreSelectors = '.custom-dropdown,.option-item,.search-input,.custom-select-display,.custom-calendar,.date-picker-input,.calendar-header,.calendar-body';

  private handleFieldClick(event: Event, component: SelectInputComponent | CustomDatePickerComponent | null): void {
    if (!component || (event.target as HTMLElement).closest(this.ignoreSelectors)) return;
    'toggleDropdown' in component ? component.toggleDropdown() : component.toggleCalendar();
  }

  openFromDropdown = (event: Event) => this.handleFieldClick(event, this.fromSelect);
  openToDropdown = (event: Event) => this.handleFieldClick(event, this.toSelect);
  openDepartureDatePicker = (event: Event) => this.handleFieldClick(event, this.departureDatePicker);
  openReturnDatePicker = (event: Event) => this.handleFieldClick(event, this.returnDatePicker);
  openClassDropdown = (event: Event) => this.handleFieldClick(event, this.classSelect);
  openBookingForDropdown = (event: Event) => this.handleFieldClick(event, this.bookingForSelect);
  openSegmentFromDropdown = (event: Event, index: number) => this.handleFieldClick(event, this.segmentFromSelects.toArray()[index]);
  openSegmentToDropdown = (event: Event, index: number) => this.handleFieldClick(event, this.segmentToSelects.toArray()[index]);
  openSegmentDatePicker = (event: Event, index: number) => this.handleFieldClick(event, this.segmentDatePickers.toArray()[index]);
}
