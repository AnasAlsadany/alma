import { inject, Injectable, signal } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, Validators, type AbstractControl, type ValidationErrors } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { TranslateService } from '@ngx-translate/core';
import { catchError, finalize, forkJoin, map, Observable, of, tap } from 'rxjs';

import { ErrorHandlerService } from 'src/app/core/services/error-handler.service';
import { OfflineBookingsService } from '../api/offline-bookings.service';
import type {
  ManualBookingCreateResult,
  ManualBookingWizardState,
  OfflineBookingType,
  OfflineCheckResponse,
  OfflineCreateResponse,
  OfflineFlightSegment,
  OfflineFlightTripType,
  OfflineTrainSegment,
  OfflineTrainTripType,
  OfflineImportResponse,
  OfflineLookupItem,
  OfflineOptionsResponse,
  OfflinePaymentMode,
  OfflineServiceReference,
  OfflineServiceType,
  OfflineSupplierPayload,
  TravelerBillingDisplay,
} from '../models/offline-bookings.model';
import {
  buildOfflineBookingPayload,
  computeTotalFare,
  isGuestBooking,
  isRentalCab,
  lookupToSelectOptions,
  mapManualSupplierFormToPayload,
  normalizeOfflineImportFile,
  parseNumber,
} from '../../utils/mappers/offline-booking-payload.mapper';
import { mapWizardStateToPreview, mapOfflineBookingValidationErrors, type PreviewTripData } from '../../utils/mappers/offline-booking-preview.mapper';
import type { SelectOption } from 'src/app/shared/components/inputs/select-input/select-input.component';
import {
  clearFlightSegments,
  createFlightSegmentFormGroup,
  ensureFlightSegmentCount,
  getFlightSegmentsArray,
  isSegmentedFlightTrip,
  normalizeFlightDetailsPayload,
  setFlightSegments,
  updateFlightTripTypeValidators,
} from '../../utils/offline-flight-segments.util';
import {
  clearTrainSegments,
  createTrainSegmentFormGroup,
  ensureTrainSegmentCount,
  getTrainSegmentsArray,
  isSegmentedTrainTrip,
  normalizeTrainDetailsPayload,
  setTrainSegments,
  updateTrainTripTypeValidators,
} from '../../utils/offline-train-segments.util';
import {
  createExcursionDetailsForm,
  hydrateExcursionForm,
  normalizeExcursionDetailsPayload,
  updateExcursionValidators,
} from '../../utils/offline-excursion-details.util';

const OFFLINE_ENUM_LABEL_KEYS: Record<string, string> = {
  one_way: 'ONE_WAY',
  round_trip: 'ROUND_TRIP',
  multi_city: 'MULTI_CITY',
  repositioning: 'REPOSITIONING',
  room_only: 'ROOM_ONLY',
  with_breakfast: 'WITH_BREAKFAST',
  half_board: 'HALF_BOARD',
  full_board: 'FULL_BOARD',
  transfer: 'CAB_TRANSFER',
  rental: 'CAB_RENTAL',
  economy: 'ECONOMY',
  premium_economy: 'PREMIUM_ECONOMY',
  business: 'CABIN_BUSINESS',
  first: 'FIRST',
  interior: 'INTERIOR',
  ocean_view: 'OCEAN_VIEW',
  balcony: 'BALCONY',
  suite: 'SUITE',
  flight: 'FLIGHT',
  hotel: 'HOTEL',
  train: 'TRAIN',
  cab: 'CAB',
  cruise: 'CRUISE',
  excursion: 'EXCURSION',
  holiday_package: 'HOLIDAY_PACKAGE',
  fixed_departure: 'FIXED_DEPARTURE',
  wallet: 'WALLET',
  visa: 'VISA',
  insurance: 'INSURANCE',
  all_activity: 'ALL_ACTIVITY',
  dining: 'DINING',
  movie: 'MOVIE',
};

const CLASS_REF_KEYS = new Set(['cabin_classes', 'classes']);
const EXTRA_CLASS_VALUES = ['premium_economy'];

@Injectable({ providedIn: 'root' })
export class ManualBookingWizardFacade {
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(OfflineBookingsService);
  private readonly errorHandler = inject(ErrorHandlerService);
  private readonly translate = inject(TranslateService);

  readonly loading = signal(false);
  readonly optionsLoading = signal(false);
  readonly referenceLoading = signal(false);
  readonly checkLoading = signal(false);
  readonly submitLoading = signal(false);

  readonly options = signal<OfflineOptionsResponse | null>(null);
  readonly corporateOptions = signal<SelectOption[]>([]);
  readonly travelerOptions = signal<SelectOption[]>([]);
  readonly billingEntityOptions = signal<SelectOption[]>([]);
  readonly costCenterOptions = signal<SelectOption[]>([]);
  readonly sourceOptions = signal<SelectOption[]>([]);
  readonly serviceReference = signal<OfflineServiceReference | null>(null);
  readonly excursionLocationOptions = signal<SelectOption[]>([]);
  readonly excursionCategoryOptions = signal<SelectOption[]>([]);
  readonly excursionActivityOptions = signal<SelectOption[]>([]);
  readonly excursionPackageOptions = signal<SelectOption[]>([]);
  readonly excursionShowtimeOptions = signal<SelectOption[]>([]);
  readonly excursionSeatOptions = signal<SelectOption[]>([]);
  readonly excursionSeatsRaw = signal<OfflineLookupItem[]>([]);
  readonly excursionFnbOptions = signal<SelectOption[]>([]);

  readonly travelersRaw = signal<OfflineLookupItem[]>([]);
  readonly billingEntitiesRaw = signal<OfflineLookupItem[]>([]);
  readonly costCentersRaw = signal<OfflineLookupItem[]>([]);
  readonly travelerBillingDisplay = signal<TravelerBillingDisplay[]>([]);

  readonly wizardState = signal<ManualBookingWizardState | null>(null);
  readonly checkResult = signal<OfflineCheckResponse | null>(null);
  readonly createResult = signal<ManualBookingCreateResult | null>(null);
  readonly importResult = signal<OfflineImportResponse | null>(null);
  readonly validationErrors = signal<Record<string, string>>({});
  readonly manualSupplier = signal<OfflineSupplierPayload | null>(null);

  private corporateName = '';

  loadOptions(): void {
    this.optionsLoading.set(true);
    this.api
      .getOptions()
      .pipe(
        tap((opts) => this.options.set(opts)),
        catchError((err) => {
          this.errorHandler.handleError(err, 'offline-booking-options');
          return of(null);
        }),
        finalize(() => this.optionsLoading.set(false)),
      )
      .subscribe();
  }

  searchCorporates(search: string): void {
    this.api
      .searchCorporates(search)
      .pipe(
        catchError((err) => {
          this.errorHandler.handleError(err, 'offline-booking-corporates', false);
          return of([]);
        }),
      )
      .subscribe((items) => {
        this.corporateOptions.set(lookupToSelectOptions(items));
      });
  }

  onCorporateSelected(corporateId: number | null, corporateLabel?: string): void {
    if (!corporateId) {
      this.travelerOptions.set([]);
      this.travelersRaw.set([]);
      this.sourceOptions.set([]);
      this.clearBillingLookups();
      return;
    }

    this.corporateName = corporateLabel ?? '';
    this.clearBillingLookups();
    this.loading.set(true);

    this.api.getTravelers(corporateId).subscribe({
      next: (travelers) => {
        this.travelersRaw.set(travelers);
        this.travelerOptions.set(
          travelers.map((t) => ({
            value: t.id,
            label: t.email ? `${t.name ?? t.title ?? t.id} ` : (t.name || t.title || String(t.id)),
          })),
        );
        this.loading.set(false);
      },
      error: (err) => {
        this.errorHandler.handleError(err, 'offline-booking-travelers', false);
        this.loading.set(false);
      },
    });
  }

  loadSources(corporateId: number | null, serviceType: OfflineServiceType): void {
    if (!corporateId) {
      this.sourceOptions.set([]);
      return;
    }

    this.api.getSources(corporateId, serviceType).pipe(
      catchError((err) => {
        this.errorHandler.handleError(err, 'offline-booking-sources', false);
        return of([]);
      }),
    ).subscribe((sources) => {
      this.sourceOptions.set(
        sources.map((source) => ({
          value: source.id,
          label: source.label?.trim() || source.vendor_name?.trim() || String(source.id),
        })),
      );
    });
  }

  setManualSupplier(form: {
    supplierName: string;
    supplierCode: string;
    phoneNumber: string;
    email: string;
    address: string;
  }): void {
    this.manualSupplier.set(mapManualSupplierFormToPayload(form));
  }

  clearManualSupplier(): void {
    this.manualSupplier.set(null);
  }

  onTravelersSelected(
    travelerIds: number[] | null | undefined,
    envelopeForm?: FormGroup,
  ): void {
    const ids = Array.isArray(travelerIds)
      ? travelerIds.filter((id) => id != null && Number(id) > 0)
      : [];

    if (envelopeForm) {
      envelopeForm.patchValue(
        { invoiceProfileId: null, costCenterId: null },
        { emitEvent: false },
      );
    }

    if (!ids.length) {
      this.clearBillingLookups();
      return;
    }

    this.loading.set(true);
    this.clearBillingLookups();

    const travelers = this.travelersRaw();
    const lookups$ = ids.map((travelerId) =>
      forkJoin({
        travelerId: of(travelerId),
        billingEntities: this.api.getBillingEntities(travelerId).pipe(
          catchError((err) => {
            this.errorHandler.handleError(err, 'offline-booking-billing', false);
            return of([] as OfflineLookupItem[]);
          }),
        ),
        costCenters: this.api.getCostCenters(travelerId).pipe(
          catchError((err) => {
            this.errorHandler.handleError(err, 'offline-booking-cost-centers', false);
            return of([] as OfflineLookupItem[]);
          }),
        ),
      }),
    );

    forkJoin(lookups$).subscribe({
      next: (results) => {
        const displays: TravelerBillingDisplay[] = results.map((result) => {
          const traveler = travelers.find((t) => t.id === result.travelerId);
          const billingEntity = result.billingEntities[0];
          const costCenter = result.costCenters[0];
          return {
            travelerId: result.travelerId,
            travelerName: traveler?.name ?? String(result.travelerId),
            billingEntityId: billingEntity?.id ?? null,
            billingEntityName: billingEntity?.name ?? '—',
            costCenterId: costCenter?.id ?? null,
            costCenterName: costCenter?.name ?? '—',
          };
        });

        this.travelerBillingDisplay.set(displays);

        const primary = displays[0];
        if (envelopeForm && primary) {
          envelopeForm.patchValue(
            {
              invoiceProfileId: primary.billingEntityId,
              costCenterId: primary.costCenterId,
            },
            { emitEvent: false },
          );
        }

        if (results[0]) {
          this.billingEntitiesRaw.set(results[0].billingEntities);
          this.costCentersRaw.set(results[0].costCenters);
        }

        this.loading.set(false);
      },
      error: (err) => {
        this.errorHandler.handleError(err, 'offline-booking-billing', false);
        this.loading.set(false);
      },
    });
  }

  private clearBillingLookups(): void {
    this.billingEntityOptions.set([]);
    this.costCenterOptions.set([]);
    this.billingEntitiesRaw.set([]);
    this.costCentersRaw.set([]);
    this.travelerBillingDisplay.set([]);
  }

  getCombinedBillingEntityLabel(): string {
    return this.joinBillingLabels(
      this.travelerBillingDisplay().map((item) => item.billingEntityName),
    );
  }

  getCombinedCostCenterLabel(): string {
    return this.joinBillingLabels(
      this.travelerBillingDisplay().map((item) => item.costCenterName),
    );
  }

  private joinBillingLabels(labels: string[]): string {
    const values = labels.filter((name) => name && name !== '—');
    return values.length ? values.join(', ') : '—';
  }

  loadServiceReference(service: OfflineServiceType): void {
    this.referenceLoading.set(true);
    this.serviceReference.set(null);
    this.clearExcursionLookups();
    this.api
      .getServiceReference(service)
      .pipe(
        tap((ref) => this.serviceReference.set(ref)),
        catchError((err) => {
          this.errorHandler.handleError(err, 'offline-booking-reference');
          return of(null);
        }),
        finalize(() => this.referenceLoading.set(false)),
      )
      .subscribe();
  }

  loadExcursionLocations(excursionType: string): void {
    this.api.getExcursionLocations(excursionType).pipe(
      catchError((err) => {
        this.errorHandler.handleError(err, 'offline-booking-excursion-locations', false);
        return of([]);
      }),
    ).subscribe((items) => {
      this.excursionLocationOptions.set(lookupToSelectOptions(items));
    });
  }

  loadExcursionCategories(excursionType: string): void {
    this.api.getExcursionCategories(excursionType).pipe(
      catchError((err) => {
        this.errorHandler.handleError(err, 'offline-booking-excursion-categories', false);
        return of([]);
      }),
    ).subscribe((items) => {
      this.excursionCategoryOptions.set(lookupToSelectOptions(items));
    });
  }

  loadExcursionActivities(excursionType: string, locationId?: number | null): void {
    this.api.getExcursionActivities(excursionType, locationId).pipe(
      catchError((err) => {
        this.errorHandler.handleError(err, 'offline-booking-excursion-activities', false);
        return of([]);
      }),
    ).subscribe((items) => {
      this.excursionActivityOptions.set(lookupToSelectOptions(items));
    });
  }

  loadExcursionPackages(activityId: number): void {
    this.api.getExcursionPackages(activityId).pipe(
      catchError((err) => {
        this.errorHandler.handleError(err, 'offline-booking-excursion-packages', false);
        return of([]);
      }),
    ).subscribe((items) => {
      this.excursionPackageOptions.set(lookupToSelectOptions(items));
    });
  }

  loadExcursionShowtimes(activityId: number, activityDate: string): void {
    this.api.getExcursionShowtimes(activityId, activityDate).pipe(
      catchError((err) => {
        this.errorHandler.handleError(err, 'offline-booking-excursion-showtimes', false);
        return of([]);
      }),
    ).subscribe((items) => {
      this.excursionShowtimeOptions.set(lookupToSelectOptions(items));
    });
  }

  loadExcursionSeats(movieShowtimeId: number): void {
    this.api.getExcursionSeats(movieShowtimeId).pipe(
      catchError((err) => {
        this.errorHandler.handleError(err, 'offline-booking-excursion-seats', false);
        return of([]);
      }),
    ).subscribe((items) => {
      this.excursionSeatsRaw.set(items);
      this.excursionSeatOptions.set(lookupToSelectOptions(items));
    });
  }

  loadExcursionFnb(movieShowtimeId: number): void {
    this.api.getExcursionFnb(movieShowtimeId).pipe(
      catchError((err) => {
        this.errorHandler.handleError(err, 'offline-booking-excursion-fnb', false);
        return of([]);
      }),
    ).subscribe((items) => {
      this.excursionFnbOptions.set(lookupToSelectOptions(items));
    });
  }

  clearExcursionLookups(keepLocations = false): void {
    if (!keepLocations) {
      this.excursionLocationOptions.set([]);
    }
    this.excursionCategoryOptions.set([]);
    this.excursionActivityOptions.set([]);
    this.excursionPackageOptions.set([]);
    this.excursionShowtimeOptions.set([]);
    this.excursionSeatOptions.set([]);
    this.excursionSeatsRaw.set([]);
    this.excursionFnbOptions.set([]);
  }

  buildEnvelopeForm(): FormGroup {
    return this.fb.group({
      corporateId: [null as number | null, Validators.required],
      travelerIds: [[] as number[]],
      sourceId: [null as number | null],
      invoiceProfileId: [{ value: null as number | null, disabled: true }],
      costCenterId: [{ value: null as number | null, disabled: true }],
      paymentMode: ['wallet' as OfflinePaymentMode, Validators.required],
      reasonForTravel: ['', Validators.required],
      travelRemarks: ['', Validators.required],
      billToClient: [false],
      serviceType: ['flight' as OfflineServiceType, Validators.required],
      baseFare: [0, [Validators.required, Validators.min(0)]],
      tax: [0, [Validators.required, Validators.min(0)]],
      serviceFee: [0, [Validators.min(0)]],
      discount: [0, [Validators.min(0)]],
      markup: [0, [Validators.min(0)]],
      totalFare: [{ value: 0, disabled: true }],
    });
  }

  buildDetailsForm(service: OfflineServiceType): FormGroup {
    switch (service) {
      case 'flight':
        return this.fb.group({
          flight_number: ['', Validators.required],
          departure_date: ['', Validators.required],
          pnr: [''],
          airline_id: [null as number | null],
          airline_code: [''],
          operating_airline_code: [''],
          e_ticket_number: [''],
          reference_number: [''],
          trip_type: ['' as OfflineFlightTripType | ''],
          trip_name: [''],
          cabin_class: [''],
          fare_class: [''],
          fare_type: [''],
          from_airport_id: [null as number | null],
          to_airport_id: [null as number | null],
          from_location: [''],
          to_location: [''],
          stops: [null as number | null],
          arrival_date: [''],
          departure_time: [''],
          arrival_time: [''],
          departure_terminal: [''],
          arrival_terminal: [''],
          checkin_baggage: [''],
          cabin_baggage: [''],
          craft: [''],
          duration_minutes: [null as number | null],
          segments: this.fb.array([]),
        });
      case 'hotel':
        return this.fb.group({
          check_in_date: ['', Validators.required],
          check_out_date: ['', Validators.required],
          rooms_count: [1, [Validators.required, Validators.min(1), Validators.max(20)]],
          hotel_id: [null as number | null],
          hotel_name: [''],
          confirmation_number: [''],
          city: [''],
          country: [''],
          star_rating: [null as number | null],
          room_type: [''],
          package_type: [''],
          adults: [null as number | null],
          children: [null as number | null],
          special_requests: [''],
        });
      case 'train':
        return this.fb.group({
          train_number: ['', Validators.required],
          departure_date: ['', Validators.required],
          pnr: [''],
          e_ticket_number: [''],
          operator_id: [null as number | null],
          operator_code: [''],
          trip_type: ['' as OfflineTrainTripType | ''],
          trip_name: [''],
          travel_class: [''],
          from_station_id: [null as number | null],
          to_station_id: [null as number | null],
          from_location: [''],
          to_location: [''],
          arrival_date: [''],
          departure_time: [''],
          arrival_time: [''],
          coach: [''],
          seat: [''],
          duration_minutes: [null as number | null],
          segments: this.fb.array([]),
        });
      case 'cab':
        return this.fb.group({
          subtype: ['transfer', Validators.required],
          pickup_date: ['', Validators.required],
          vehicle_id: [null as number | null],
          vehicle_type: [''],
          confirmation_number: [''],
          pickup_location_id: [null as number | null],
          dropoff_location_id: [null as number | null],
          pickup_address: [''],
          dropoff_address: [''],
          pickup_time: [''],
          dropoff_date: [''],
          dropoff_time: [''],
          is_round_trip: [false],
          driver_first_name: [''],
          driver_last_name: [''],
          driver_mobile: [''],
          driver_email: [''],
          driver_issuing_country: [''],
        });
      case 'cruise':
        return this.fb.group({
          departure_datetime: ['', Validators.required],
          cruise_line_id: [null as number | null],
          ship_id: [null as number | null],
          confirmation_number: [''],
          departure_port_id: [null as number | null],
          arrival_port_id: [null as number | null],
          arrival_datetime: [''],
          nights: [null as number | null],
          trip_type: [''],
          cabin_category: [''],
          stateroom_number: [''],
          rooms_count: [null as number | null],
          adults: [null as number | null],
          children: [null as number | null],
        });
      case 'excursion': {
        const form = createExcursionDetailsForm(this.fb);
        updateExcursionValidators(form);
        return form;
      }
      case 'holiday_package':
        return this.fb.group({
          holiday_package_id: [null as number | null, Validators.required],
          confirmation_number: ['', Validators.required],
          departure_date: ['', Validators.required],
          package_type: [{ value: '', disabled: true }, Validators.required],
          duration: [null as number | null, [Validators.required, Validators.min(1)]],
          adults: [1, [Validators.required, Validators.min(1)]],
          children: [0, [Validators.required, Validators.min(0)]],
        });
      case 'visa':
        return this.fb.group({
          destination_id: [null as number | null, Validators.required],
          visa_plan_id: [null as number | null, Validators.required],
          visa_type: ['', Validators.required],
          entry_type: ['single', Validators.required],
          departure_date: ['', Validators.required],
          return_date: [''],
          confirmation_number: ['', Validators.required],
          adults: [1, [Validators.required, Validators.min(1)]],
          children: [0, [Validators.required, Validators.min(0)]],
        });
      case 'insurance':
        return this.fb.group({
          plan_id: [null as number | null, Validators.required],
          destination_id: [null as number | null, Validators.required],
          start_date: ['', Validators.required],
          end_date: ['', Validators.required],
          confirmation_number: ['', Validators.required],
          trip_name: ['', Validators.required],
          adults: [1, [Validators.required, Validators.min(1)]],
        });
      default:
        return this.fb.group({});
    }
  }

  createFlightSegmentFormGroup(initial?: Partial<OfflineFlightSegment>): FormGroup {
    return createFlightSegmentFormGroup(this.fb, initial);
  }

  getFlightSegments(detailsForm: FormGroup): FormArray {
    return getFlightSegmentsArray(detailsForm);
  }

  addFlightSegment(detailsForm: FormGroup): void {
    getFlightSegmentsArray(detailsForm).push(this.createFlightSegmentFormGroup());
    updateFlightTripTypeValidators(detailsForm);
  }

  removeFlightSegment(detailsForm: FormGroup, index: number): void {
    const segments = getFlightSegmentsArray(detailsForm);
    if (segments.length <= 2) {
      return;
    }
    segments.removeAt(index);
    updateFlightTripTypeValidators(detailsForm);
  }

  onFlightTripTypeChange(detailsForm: FormGroup, tripType: OfflineFlightTripType | ''): void {
    if (isSegmentedFlightTrip(tripType)) {
      const count = tripType === 'round_trip'
        ? 2
        : Math.max(getFlightSegmentsArray(detailsForm).length, 2);
      ensureFlightSegmentCount(this.fb, detailsForm, count);
    } else {
      clearFlightSegments(detailsForm);
    }
    updateFlightTripTypeValidators(detailsForm);
  }

  getTrainSegments(detailsForm: FormGroup): FormArray {
    return getTrainSegmentsArray(detailsForm);
  }

  addTrainSegment(detailsForm: FormGroup): void {
    getTrainSegmentsArray(detailsForm).push(createTrainSegmentFormGroup(this.fb));
    updateTrainTripTypeValidators(detailsForm);
  }

  removeTrainSegment(detailsForm: FormGroup, index: number): void {
    const segments = getTrainSegmentsArray(detailsForm);
    if (segments.length <= 2) {
      return;
    }
    segments.removeAt(index);
    updateTrainTripTypeValidators(detailsForm);
  }

  onTrainTripTypeChange(detailsForm: FormGroup, tripType: OfflineTrainTripType | ''): void {
    if (isSegmentedTrainTrip(tripType)) {
      const count = tripType === 'round_trip'
        ? 2
        : Math.max(getTrainSegmentsArray(detailsForm).length, 2);
      ensureTrainSegmentCount(this.fb, detailsForm, count);
    } else {
      clearTrainSegments(detailsForm);
    }
    updateTrainTripTypeValidators(detailsForm);
  }

  updateCabRentalValidators(detailsForm: FormGroup): void {
    const rental = detailsForm.get('subtype')?.value === 'rental';
    const fields = ['driver_first_name', 'driver_last_name', 'driver_mobile', 'driver_email'];
    for (const field of fields) {
      const control = detailsForm.get(field);
      if (!control) continue;
      if (rental) {
        control.setValidators(field === 'driver_email' ? [Validators.required, Validators.email] : Validators.required);
      } else {
        control.clearValidators();
        control.setValue('');
      }
      control.updateValueAndValidity({ emitEvent: false });
    }
  }

  updateTravelerValidators(envelopeForm: FormGroup, bookingType: OfflineBookingType): void {
    const control = envelopeForm.get('travelerIds');
    if (!control) return;
    if (isGuestBooking(bookingType)) {
      control.clearValidators();
    } else {
      control.setValidators(requiredNonEmptyArray);
    }
    control.updateValueAndValidity({ emitEvent: false });
  }

  recalculateTotalFare(envelopeForm: FormGroup): void {
    const total = computeTotalFare({
      base_fare: parseNumber(envelopeForm.get('baseFare')?.value),
      tax: parseNumber(envelopeForm.get('tax')?.value),
      service_fee: parseNumber(envelopeForm.get('serviceFee')?.value),
      markup: parseNumber(envelopeForm.get('markup')?.value),
      discount: parseNumber(envelopeForm.get('discount')?.value),
    });
    envelopeForm.get('totalFare')?.setValue(total, { emitEvent: false });
  }

  saveWizardState(
    bookingType: OfflineBookingType,
    envelopeForm: FormGroup,
    detailsForm: FormGroup,
  ): boolean {
    envelopeForm.markAllAsTouched();
    detailsForm.markAllAsTouched();

    if (envelopeForm.invalid || detailsForm.invalid) {
      return false;
    }

    const envelope = envelopeForm.getRawValue();
    const details = detailsForm.getRawValue();
    const travelerIds: number[] = envelope.travelerIds ?? [];
    const travelers = this.travelersRaw();

    const fare = {
      base_fare: parseNumber(envelope.baseFare),
      tax: parseNumber(envelope.tax),
      service_fee: parseNumber(envelope.serviceFee),
      discount: parseNumber(envelope.discount) || undefined,
      markup: parseNumber(envelope.markup) || undefined,
      total_fare: parseNumber(envelope.totalFare),
    };

    const travelerBilling = this.travelerBillingDisplay();
    const manualSupplier = this.manualSupplier();
    const sourceLabel = manualSupplier
      ? manualSupplier.name
      : this.sourceOptions().find((o) => o.value === envelope.sourceId)?.label;

    const state: ManualBookingWizardState = {
      bookingType,
      corporateId: envelope.corporateId,
      corporateName: this.corporateName,
      travelerIds,
      travelerLabels: travelerIds.map(
        (id) => travelers.find((t) => t.id === id)?.name ?? String(id),
      ),
      paymentMode: envelope.paymentMode,
      sourceId: manualSupplier ? null : (envelope.sourceId ?? null),
      sourceLabel: sourceLabel ? String(sourceLabel) : undefined,
      manualSupplier,
      invoiceProfileId: envelope.invoiceProfileId,
      costCenterId: envelope.costCenterId,
      reasonForTravel: envelope.reasonForTravel,
      travelRemarks: envelope.travelRemarks,
      billToClient: envelope.billToClient,
      serviceType: envelope.serviceType,
      fare,
      details: this.normalizeDetails(envelope.serviceType, details),
      billingEntityLabel: this.getCombinedBillingEntityLabel(),
      costCenterLabel: this.getCombinedCostCenterLabel(),
      travelerBilling,
    };

    this.wizardState.set(state);
    this.checkResult.set(null);
    this.createResult.set(null);
    return true;
  }

  getPreviewData(): PreviewTripData | null {
    const state = this.wizardState();
    return state ? mapWizardStateToPreview(state) : null;
  }

  checkBeforePreview(
    bookingType: OfflineBookingType,
    envelopeForm: FormGroup,
    detailsForm: FormGroup,
  ): Observable<boolean> {
    this.validationErrors.set({});
    this.clearServerErrors(envelopeForm, detailsForm);

    if (!this.saveWizardState(bookingType, envelopeForm, detailsForm)) {
      return of(false);
    }

    this.checkLoading.set(true);
    const payload = buildOfflineBookingPayload(this.wizardState()!);

    return this.api.checkBooking(payload).pipe(
      tap((result) => {
        this.checkResult.set(result);
        this.validationErrors.set({});
      }),
      map(() => true),
      catchError((err: HttpErrorResponse) => {
        this.handleBookingValidationError(err, envelopeForm, detailsForm, 'offline-booking-check');
        return of(false);
      }),
      finalize(() => this.checkLoading.set(false)),
    );
  }

  runPolicyCheck(): void {
    const state = this.wizardState();
    if (!state) return;

    this.checkLoading.set(true);
    const payload = buildOfflineBookingPayload(state);
    this.api
      .checkBooking(payload)
      .pipe(
        tap((result) => this.checkResult.set(result)),
        catchError((err) => {
          this.errorHandler.handleError(err, 'offline-booking-check');
          return of(null);
        }),
        finalize(() => this.checkLoading.set(false)),
      )
      .subscribe();
  }

  submitBooking(action: 'book' | 'send_for_approval') {
    const state = this.wizardState();
    if (!state) return of(null);

    this.submitLoading.set(true);
    const payload = buildOfflineBookingPayload(state, action);
    return this.api.createBooking(payload).pipe(
      tap((res) => this.createResult.set(this.mapCreateResult(res))),
      catchError((err: HttpErrorResponse) => {
        if (err.status === 422 && err.error?.errors) {
          this.validationErrors.set(
            mapOfflineBookingValidationErrors(err.error.errors as Record<string, string[]>),
          );
        }
        this.errorHandler.handleError(err, 'offline-booking-create');
        return of(null);
      }),
      finalize(() => this.submitLoading.set(false)),
    );
  }

  importCsv(
    service: OfflineServiceType,
    corporateId: number,
    bookingType: OfflineBookingType,
    paymentMode: OfflinePaymentMode,
    file: File,
  ): void {
    const normalizedFile = normalizeOfflineImportFile(file);
    const formData = new FormData();
    formData.append('corporate_id', String(corporateId));
    formData.append('booking_type', bookingType);
    formData.append('payment_mode', paymentMode);
    formData.append('file', normalizedFile, normalizedFile.name);

    this.loading.set(true);
    this.api
      .importBookings(service, formData)
      .pipe(
        tap((res) => this.importResult.set(res)),
        catchError((err) => {
          this.errorHandler.handleError(err, 'offline-booking-import');
          return of(null);
        }),
        finalize(() => this.loading.set(false)),
      )
      .subscribe();
  }

  downloadTemplate(service: OfflineServiceType): void {
    this.api.downloadTemplate(service).subscribe({
      next: (blob) => {
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `offline-${service}-template.csv`;
        link.click();
        URL.revokeObjectURL(url);
      },
      error: (err) => this.errorHandler.handleError(err, 'offline-booking-template'),
    });
  }

  getBookingTypeOptions(): SelectOption[] {
    const types = this.options()?.booking_types ?? ['business', 'guest', 'lta', 'personal'];
    return types.map((t) => ({ value: t, label: this.translateKey(t.toUpperCase(), t) }));
  }

  getPaymentModeOptions(): SelectOption[] {
    const modes = this.options()?.payment_modes ?? ['wallet', 'visa'];
    return modes.map((m) => ({ value: m, label: this.translateEnum(m) }));
  }

  getServiceTypeOptions(): SelectOption[] {
    const fallback: OfflineServiceType[] = [
      'flight',
      'hotel',
      'train',
      'cab',
      'cruise',
      'excursion',
      'holiday_package',
      'visa',
      'insurance',
    ];
    const fromApi = this.options()?.service_types ?? [];
    const normalized = (fromApi.length ? fromApi : fallback).map((t) =>
      String(t).trim().toLowerCase(),
    );
    if (!normalized.includes('excursion')) {
      normalized.push('excursion');
    }
    if (!normalized.includes('holiday_package')) {
      normalized.push('holiday_package');
    }
    if (!normalized.includes('visa')) {
      normalized.push('visa');
    }
    if (!normalized.includes('insurance')) {
      normalized.push('insurance');
    }
    const unique = Array.from(new Set(normalized));
    return unique.map((t) => ({ value: t, label: this.translateEnum(t) }));
  }

  getStringRefOptions(key: string): SelectOption[] {
    const ref = this.serviceReference() as Record<string, unknown> | null;
    const list = ref?.[key];
    if (!Array.isArray(list)) return [];
    if (list.length === 0 || typeof list[0] === 'string') {
      let values = list as string[];
      if (CLASS_REF_KEYS.has(key)) {
        values = this.withExtraClassValues(values);
      }
      return values.map((v) => ({
        value: v,
        label: this.translateEnum(v),
      }));
    }
    return lookupToSelectOptions(list as OfflineLookupItem[]);
  }

  private withExtraClassValues(values: string[]): string[] {
    let result = [...values];
    for (const extra of EXTRA_CLASS_VALUES) {
      if (result.includes(extra)) {
        continue;
      }
      const economyIdx = result.indexOf('economy');
      result = economyIdx >= 0
        ? [...result.slice(0, economyIdx + 1), extra, ...result.slice(economyIdx + 1)]
        : [extra, ...result];
    }
    return result;
  }

  private translateEnum(value: string): string {
    const labelKey = OFFLINE_ENUM_LABEL_KEYS[value] ?? value.toUpperCase().replace(/-/g, '_');
    return this.translateKey(labelKey, value);
  }

  private translateKey(key: string, fallback: string): string {
    const translated = this.translate.instant(key);
    if (translated !== key) {
      return translated;
    }
    // Translation may intentionally match the key (e.g. "LTA": "LTA").
    if (fallback.toUpperCase() === key) {
      return translated;
    }
    return fallback;
  }

  resetCreateResult(): void {
    this.createResult.set(null);
    this.checkResult.set(null);
  }

  restoreWizardState(
    bookingTypeForm: FormGroup,
    envelopeForm: FormGroup,
    detailsForm: FormGroup,
  ): FormGroup | null {
    const state = this.wizardState();
    if (!state) {
      return null;
    }

    bookingTypeForm.patchValue({ bookingType: state.bookingType }, { emitEvent: false });
    this.updateTravelerValidators(envelopeForm, state.bookingType);

    envelopeForm.patchValue(
      {
        corporateId: state.corporateId,
        travelerIds: state.travelerIds,
        sourceId: state.sourceId,
        invoiceProfileId: state.invoiceProfileId,
        costCenterId: state.costCenterId,
        paymentMode: state.paymentMode,
        reasonForTravel: state.reasonForTravel,
        travelRemarks: state.travelRemarks,
        billToClient: state.billToClient,
        serviceType: state.serviceType,
        baseFare: state.fare.base_fare,
        tax: state.fare.tax,
        serviceFee: state.fare.service_fee ?? 0,
        discount: state.fare.discount ?? 0,
        markup: state.fare.markup ?? 0,
        totalFare: state.fare.total_fare,
      },
      { emitEvent: false },
    );

    this.corporateName = state.corporateName;
    this.manualSupplier.set(state.manualSupplier ?? null);
    if (state.corporateId) {
      this.searchCorporates(state.corporateName);
      this.onCorporateSelected(state.corporateId, state.corporateName);
      this.onTravelersSelected(state.travelerIds, envelopeForm);
      this.loadSources(state.corporateId, state.serviceType);
    }

    this.loadServiceReference(state.serviceType);

    const restoredDetails = this.buildDetailsForm(state.serviceType);
    const scalarDetails = { ...state.details };
    const segments = Array.isArray(scalarDetails['segments'])
      ? (scalarDetails['segments'] as OfflineFlightSegment[])
      : [];
    delete scalarDetails['segments'];

    restoredDetails.patchValue(scalarDetails, { emitEvent: false });

    if (state.serviceType === 'flight') {
      if (segments.length > 0) {
        setFlightSegments(this.fb, restoredDetails, segments as OfflineFlightSegment[]);
      } else if (isSegmentedFlightTrip(restoredDetails.get('trip_type')?.value)) {
        this.onFlightTripTypeChange(
          restoredDetails,
          restoredDetails.get('trip_type')?.value as OfflineFlightTripType | '',
        );
      }
      updateFlightTripTypeValidators(restoredDetails);
    }

    if (state.serviceType === 'train') {
      if (segments.length > 0) {
        setTrainSegments(this.fb, restoredDetails, segments as OfflineTrainSegment[]);
      } else if (isSegmentedTrainTrip(restoredDetails.get('trip_type')?.value)) {
        this.onTrainTripTypeChange(
          restoredDetails,
          restoredDetails.get('trip_type')?.value as OfflineTrainTripType | '',
        );
      }
      updateTrainTripTypeValidators(restoredDetails);
    }

    if (state.serviceType === 'cab') {
      this.updateCabRentalValidators(restoredDetails);
    }

    if (state.serviceType === 'excursion') {
      hydrateExcursionForm(restoredDetails, scalarDetails);
    }

    this.recalculateTotalFare(envelopeForm);
    return restoredDetails;
  }

  private normalizeDetails(
    service: OfflineServiceType,
    details: Record<string, unknown>,
  ): Record<string, unknown> {
    let result = { ...details };
    if (service === 'cab' && !isRentalCab(result)) {
      delete result['driver_first_name'];
      delete result['driver_last_name'];
      delete result['driver_mobile'];
      delete result['driver_email'];
      delete result['driver_issuing_country'];
    } else if (service === 'cab' && isRentalCab(result)) {
      delete result['is_round_trip'];
    }
    if (service === 'flight') {
      result = normalizeFlightDetailsPayload(result);
    }
    if (service === 'train') {
      result = normalizeTrainDetailsPayload(result);
    }
    if (service === 'excursion') {
      result = normalizeExcursionDetailsPayload(result);
    }
    if (service === 'holiday_package') {
      result = this.normalizeHolidayPackageDetails(result);
    }
    if (service === 'visa') {
      result = this.normalizeVisaDetails(result);
    }
    if (service === 'insurance') {
      result = this.normalizeInsuranceDetails(result);
    }
    return result;
  }

  private normalizeHolidayPackageDetails(
    details: Record<string, unknown>,
  ): Record<string, unknown> {
    const result = { ...details };

    if (result['holiday_package_id'] != null && result['holiday_package_id'] !== '') {
      result['holiday_package_id'] = Number(result['holiday_package_id']);
    }

    const departure = result['departure_date'];
    if (departure instanceof Date) {
      result['departure_date'] = this.toIsoDate(departure);
    } else if (typeof departure === 'string' && departure.includes('T')) {
      result['departure_date'] = departure.slice(0, 10);
    }

    for (const key of ['adults', 'children', 'duration'] as const) {
      if (result[key] != null && result[key] !== '') {
        result[key] = Number(result[key]);
      }
    }

    return result;
  }

  private normalizeVisaDetails(
    details: Record<string, unknown>,
  ): Record<string, unknown> {
    const result = { ...details };

    for (const key of ['destination_id', 'visa_plan_id', 'adults', 'children'] as const) {
      if (result[key] != null && result[key] !== '') {
        result[key] = Number(result[key]);
      }
    }

    for (const key of ['departure_date', 'return_date'] as const) {
      const value = result[key];
      if (value instanceof Date) {
        result[key] = this.toIsoDate(value);
      } else if (typeof value === 'string' && value.includes('T')) {
        result[key] = value.slice(0, 10);
      }
    }

    if (typeof result['visa_type'] === 'string') {
      result['visa_type'] = result['visa_type'].trim();
    }
    if (typeof result['entry_type'] === 'string') {
      result['entry_type'] = result['entry_type'].trim().toLowerCase();
    }
    if (typeof result['confirmation_number'] === 'string') {
      result['confirmation_number'] = result['confirmation_number'].trim();
    }

    return result;
  }

  private normalizeInsuranceDetails(
    details: Record<string, unknown>,
  ): Record<string, unknown> {
    const result = { ...details };

    for (const key of ['plan_id', 'destination_id', 'adults'] as const) {
      if (result[key] != null && result[key] !== '') {
        result[key] = Number(result[key]);
      }
    }

    for (const key of ['start_date', 'end_date'] as const) {
      const value = result[key];
      if (value instanceof Date) {
        result[key] = this.toIsoDate(value);
      } else if (typeof value === 'string' && value.includes('T')) {
        result[key] = value.slice(0, 10);
      }
    }

    if (typeof result['confirmation_number'] === 'string') {
      result['confirmation_number'] = result['confirmation_number'].trim();
    }
    if (typeof result['trip_name'] === 'string') {
      result['trip_name'] = result['trip_name'].trim();
    }

    return result;
  }

  private toIsoDate(value: Date): string {
    const year = value.getFullYear();
    const month = String(value.getMonth() + 1).padStart(2, '0');
    const day = String(value.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  private mapCreateResult(res: OfflineCreateResponse): ManualBookingCreateResult {
    return {
      bookingId: res.booking_id,
      status: res.status,
      action: res.action,
      approvalRequestId: res.approval_request_id,
    };
  }

  private handleBookingValidationError(
    err: HttpErrorResponse,
    envelopeForm: FormGroup | null,
    detailsForm: FormGroup | null,
    context: string,
    showToast = true,
  ): void {
    if (err.status === 422) {
      if (err.error?.errors) {
        const flat = mapOfflineBookingValidationErrors(err.error.errors as Record<string, string[]>);
        this.validationErrors.set(flat);
        if (envelopeForm && detailsForm) {
          this.applyValidationErrors(flat, envelopeForm, detailsForm);
        }
      } else if (err.error?.message) {
        this.validationErrors.set({ general: err.error.message });
      }

      if (!showToast) {
        return;
      }
    }

    this.errorHandler.handleError(err, context);
  }

  private applyValidationErrors(
    errors: Record<string, string>,
    envelopeForm: FormGroup,
    detailsForm: FormGroup,
  ): void {
    for (const [formKey, message] of Object.entries(errors)) {
      const control = envelopeForm.get(formKey) ?? detailsForm.get(formKey);
      if (!control) {
        continue;
      }

      control.setErrors({ ...(control.errors ?? {}), server: message });
      control.markAsTouched();
    }
  }

  private clearServerErrors(envelopeForm: FormGroup, detailsForm: FormGroup): void {
    for (const form of [envelopeForm, detailsForm]) {
      this.clearServerErrorsRecursive(form);
    }
  }

  private clearServerErrorsRecursive(form: FormGroup | FormArray): void {
    for (const key of Object.keys(form.controls)) {
      const control = form.get(key);
      if (!control) {
        continue;
      }

      if (control instanceof FormGroup || control instanceof FormArray) {
        this.clearServerErrorsRecursive(control);
        continue;
      }

      if (!control.errors?.['server']) {
        continue;
      }

      const { server: _server, ...remainingErrors } = control.errors;
      control.setErrors(Object.keys(remainingErrors).length ? remainingErrors : null);
    }
  }
}

function requiredNonEmptyArray(control: AbstractControl): ValidationErrors | null {
  const value = control.value;
  return Array.isArray(value) && value.length > 0 ? null : { required: true };
}
