import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { catchError, finalize, of } from 'rxjs';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';

import { BookingPageHeadComponent } from 'src/app/shared/components/booking-page-head/booking-page-head.component';
import { FareSummaryComponent } from 'src/app/feature/booking-trip/shared/business/fare-summary/fare-summary.component';
import { LineDetailsCardComponent } from 'shared/components/cards/line-details-card/line-details-card.component';
import { CabCompleateCardComponent } from 'booking-trip-shared/business/cab-compleate-card/cab-compleate-card.component';
import { StepConformationMultiServiceCardComponent } from 'booking-trip-shared/business/step-confirmation-multi-service-card/step-conformation-multi-service-card.component';
import { BookingSuccessModalComponent } from 'src/app/feature/booking-trip/shared/business/booking-success-modal/booking-success-modal.component';
import { BookingService } from 'src/app/feature/booking-trip/pages/flight-bookings/services/booking.service';
import { RoutingUtil } from '../../../../utils/routing.util';
import {
  CabSearchFacade,
  CabSearchStore,
  CabsApiService,
  CabsType,
  Traveler,
  toCabsType,
} from '../../services';
import {
  isCabDriverDetailsComplete,
  mapCabDriverDetailsToApiPayload,
} from '../../utils/cab-driver-payload.util';
import { resolveCabIsInPolicy } from '../../utils/cab-search.utils';
import { COMPLETE_CAB_BOOKING_DEFAULTS, type CabCompleteCardData } from './complete-cab-booking.constants';

interface CabVehicleDetailsApiResponse {
  data?: {
    vehicle?: {
      vehicle_name?: string;
      vehicle_type?: string;
      vehicle_image?: string;
      is_refundable?: boolean;
      refundable?: boolean;
      policy?: { is_in_policy?: boolean } | null;
      is_in_policy?: boolean;
    };
    vehicle_name?: string;
    vehicle_type?: string;
    vehicle_image?: string;
    is_refundable?: boolean;
    refundable?: boolean;
    policy?: { is_in_policy?: boolean } | null;
    is_in_policy?: boolean;
  };
}

@Component({
  selector: 'app-complete-cab-booking',
  standalone: true,
  imports: [
    TranslateModule,
    BookingPageHeadComponent,
    FareSummaryComponent,
    CabCompleateCardComponent,
    BookingSuccessModalComponent,
    LineDetailsCardComponent
],
  templateUrl: './complete-cab-booking.component.html',
  styleUrl: './complete-cab-booking.component.css',
})
export class CompleteCabBookingComponent implements OnInit {
  private readonly routingUtil = inject(RoutingUtil);
  private readonly route = inject(ActivatedRoute);
  private readonly cabSearchStore = inject(CabSearchStore);
  private readonly cabSearchFacade = inject(CabSearchFacade);
  private readonly cabsApi = inject(CabsApiService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly toastr = inject(ToastrService);
  private readonly translate = inject(TranslateService);
tripName = signal<any>(null);
  protected readonly bookingService = inject(BookingService);

  readonly openUpdateNameDialog = signal(false);

  readonly detailsLoading = signal(false);
  readonly detailsError = signal<string | null>(null);
  private readonly vehicleDetails = signal<CabVehicleDetailsApiResponse | null>(null);

  readonly cabType = computed<'Rental' | 'Transfer'>(() => {
    return toCabsType(this.cabSearchStore.serviceType()) === 'transfer'
      ? 'Transfer'
      : 'Rental';
  });

  readonly bookingDetails = COMPLETE_CAB_BOOKING_DEFAULTS.bookingDetails satisfies any[];
  readonly baseFare = COMPLETE_CAB_BOOKING_DEFAULTS.baseFare;
  readonly otherServices = COMPLETE_CAB_BOOKING_DEFAULTS.otherServices;
  readonly discounts = COMPLETE_CAB_BOOKING_DEFAULTS.discounts;
  readonly totalCost = COMPLETE_CAB_BOOKING_DEFAULTS.totalCost;

  readonly cabData = computed<CabCompleteCardData>(() => {
    const base = COMPLETE_CAB_BOOKING_DEFAULTS.cabData;
    const s = this.cabSearchStore.state();

    const details = this.unwrapVehicleDetails(this.vehicleDetails());
    const vehicleName = details?.vehicle_name;
    const vehicleType = details?.vehicle_type;
    const vehicleImage = details?.vehicle_image;

    const pickUpDate = s.pickupDate ? this.formatDate(s.pickupDate) : base.pickUpDate;
    const pickUpTime = s.pickupTime ?? base.pickUpTime;
    const location = s.pickupCity ?? base.location;
    const dropOffLocation = s.dropoffCity ?? base.dropOffLocation;

    const image =
      typeof vehicleImage === 'string' && vehicleImage.trim() !== ''
        ? vehicleImage.trim()
        : base.image;

    const isInPolicy = resolveCabIsInPolicy(details);
    const refundableFromApi = details?.is_refundable ?? details?.refundable;

    return {
      ...base,
      type:
        (typeof vehicleType === 'string' && vehicleType.trim() !== ''
          ? vehicleType
          : undefined) ?? base.type,
      model:
        (typeof vehicleName === 'string' && vehicleName.trim() !== ''
          ? vehicleName
          : undefined) ?? base.model,
      location,
      dropOffLocation,
      pickUpDate,
      pickUpTime,
      image,
      ...(typeof refundableFromApi === 'boolean' ? { refundable: refundableFromApi } : {}),
      ...(typeof isInPolicy === 'boolean' ? { isInPolicy } : {}),
    };
  });

  readonly selectedTravelersLabel = computed(() => {
    const ids = (this.cabSearchStore.travelerIds() ?? []).map((id) => String(id));
    if (!ids.length) return '';

    const all = this.cabSearchFacade.travelers() ?? [];
    if (!all.length) return '';

    const byId = new Map<string, Traveler>();
    for (const t of all) byId.set(String(t.id), t);

    const selected: Traveler[] = ids.map((id) => byId.get(id)).filter(Boolean) as Traveler[];
    if (!selected.length) return '';

    const first = (selected[0].name || selected[0].displayName || '').trim();
    if (selected.length === 1) return first;
    const remaining = selected.length - 1;
    return `${first} +${remaining}`;
  });

  // lifecycle
  ngOnInit(): void {
    this.loadVehicleDetails();
    this.cabSearchFacade.loadTravelers();
  }

  // private methods
  private loadVehicleDetails(): void {
    const idRaw = this.route.snapshot.paramMap.get('id');
    const vehicleId = idRaw != null ? Number(idRaw) : NaN;
    if (!Number.isFinite(vehicleId) || vehicleId <= 0) return;

    const serviceType = toCabsType(this.cabSearchStore.serviceType());
    const detailsBody = this.cabSearchStore.buildDetailsRequestPayload();
    if (!detailsBody) {
      this.detailsError.set('Missing search criteria for vehicle details');
      return;
    }

    this.detailsLoading.set(true);
    this.detailsError.set(null);

    this.cabsApi
      .details(serviceType, vehicleId, detailsBody)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        catchError((err: { message?: string }) => {
          this.detailsError.set(err?.message ?? 'Failed to load vehicle details');
          return of(null);
        }),
        finalize(() => this.detailsLoading.set(false)),
      )
      .subscribe((res) => {
        if (res != null) this.vehicleDetails.set(res as CabVehicleDetailsApiResponse);
      });
  }

  private unwrapVehicleDetails(
    res: CabVehicleDetailsApiResponse | null,
  ): NonNullable<CabVehicleDetailsApiResponse['data']>['vehicle'] | NonNullable<CabVehicleDetailsApiResponse['data']> | null {
    if (!res?.data) return null;
    return res.data.vehicle ?? res.data;
  }

  private formatDate(iso: string): string {
    const d = new Date(iso);
    if (isNaN(d.getTime())) return iso;
    return d.toLocaleDateString('en', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  }

  // public methods
  openUpdateName(): void {
    this.openUpdateNameDialog.set(true);
  }

  onFareAction(action: 'continue' | 'book' | 'submit_approval' | 'processing_hold'): void {
    if (action === 'processing_hold') {
      this.handleProcessingHold();
      return;
    }

    const tripId =
      this.bookingDetails.find((detail) => detail.key === 'HOTEL_BOOKING.TRIP_ID')
        ?.value || '';
    const tripIdForRoute = tripId.replace('#', '');
    this.routingUtil.navigate(`cabs/review-booking-payment/${tripIdForRoute}`);
  }

  backtohome(): void {
    this.routingUtil.navigate('cabs/list');
  }

  private handleProcessingHold(): void {
    const body = this.buildHoldBookingPayload();
    if (!body) return;

    const serviceType = toCabsType(this.cabSearchStore.serviceType());
    this.cabsApi
      .book(serviceType, body)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        catchError((err: HttpErrorResponse) => {
          const apiMessage = this.resolveApiErrorMessage(err);
          this.toastr.error(apiMessage, this.translate.instant('ERROR') || 'Error');
          return of(null);
        }),
      )
      .subscribe((res) => {
        if (res == null) return;

        const success =
          typeof res === 'object' && res != null && 'success' in (res as Record<string, unknown>)
            ? Boolean((res as Record<string, unknown>)['success'])
            : true;

        if (success) {
          this.bookingService.openBookingModal({
            title: 'FLIGHT_BOOKING.BOOKING_COMPLETED',
            subtitle: 'FLIGHT_BOOKING.BOOKING_SUCCESSFULLY_COMPLETED',
            description: 'FLIGHT_BOOKING.BOOKING_CONFIRMED_DESC',
            icon: 'assets/icons/rihgt.svg',
          });
        } else {
          this.showErrorNotification('HOTEL_BOOKING.HOLD_FAILED', 'Hold booking failed.');
        }
      });
  }

  private buildHoldBookingPayload(): Record<string, unknown> | null {
    const idRaw = this.route.snapshot.paramMap.get('id');
    const vehicle_id = idRaw != null ? Number(idRaw) : NaN;
    if (!Number.isFinite(vehicle_id) || vehicle_id <= 0) {
      this.showErrorNotification('CAB_BOOKING.INVALID_VEHICLE_ID', 'Invalid vehicle id.');
      return null;
    }

    const serviceType = toCabsType(this.cabSearchStore.serviceType());
    const isRental = serviceType === CabsType.Rental;

    if (isRental && !isCabDriverDetailsComplete(this.cabSearchStore.driverDetails())) {
      this.showErrorNotification(
        'PLEASE_FILL_IN_ALL_REQUIRED_FIELDS',
        'Please complete driver details on the previous step.',
      );
      return null;
    }

    const s = this.cabSearchStore.state();

    const pickup_location_id =
      s.pickupLocationId != null ? Number(s.pickupLocationId) : undefined;
    const dropoff_location_id =
      s.dropoffLocationId != null ? Number(s.dropoffLocationId) : undefined;

    const pickup_date = s.pickupDate ?? undefined;
    const pickup_time = s.pickupTime ?? undefined;
    const dropoff_date = s.returnDate ?? undefined;
    const dropoff_time = s.dropoffTime ?? undefined;

    const traveler_id = this.cabSearchStore.travelerId();
    const travelerIdNum = traveler_id != null ? Number(traveler_id) : NaN;

    const driverPayload = isRental
      ? mapCabDriverDetailsToApiPayload(this.cabSearchStore.driverDetails())
      : null;

    if (isRental && !driverPayload) {
      this.showErrorNotification(
        'PLEASE_FILL_IN_ALL_REQUIRED_FIELDS',
        'Please complete driver details on the previous step.',
      );
      return null;
    }

    const body: Record<string, unknown> = {
      vehicle_id,
      booking_for: this.cabSearchFacade.resolveBookingFor(),
      booking_status: 'hold',
      use_wallet: true,
      ...(Number.isFinite(travelerIdNum) && travelerIdNum > 0
        ? { traveler_id: travelerIdNum }
        : {}),
      pickup_location_id,
      dropoff_location_id,
      pickup_address: s.pickupCity ?? undefined,
      dropoff_address: s.dropoffCity ?? undefined,
      pickup_date,
      pickup_time,
      dropoff_date,
      dropoff_time,
      is_round_trip: !!(dropoff_date || dropoff_time),
      adults: s.adults ?? 1,
      children: s.children ?? 0,
      ...(driverPayload ?? {}),
    };

    this.stripEmptyPayloadFields(body);

    return body;
  }

  private stripEmptyPayloadFields(body: Record<string, unknown>): void {
    Object.keys(body).forEach((k) => {
      const v = body[k];
      if (v === undefined || v === null) delete body[k];
      if (typeof v === 'string' && v.trim() === '') delete body[k];
    });
  }

  private resolveApiErrorMessage(err: HttpErrorResponse): string {
    const errBody = err.error as { message?: string } | null | undefined;
    if (errBody?.message?.trim()) {
      return errBody.message;
    }
    return (
      this.translate.instant('HOTEL_BOOKING.HOLD_ERROR') || 'Failed to hold booking.'
    );
  }

  private showErrorNotification(key: string, fallback: string): void {
    const msg = this.translate.instant(key);
    this.toastr.error(msg && msg !== key ? msg : fallback, 'Error');
  }
}

