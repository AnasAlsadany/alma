import { Component, DestroyRef, OnInit, ViewChild, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { HttpErrorResponse } from '@angular/common/http';
import { ToastrService } from 'ngx-toastr';
import { catchError, finalize, of } from 'rxjs';
import { BookingPageHeadComponent, BookingDetail } from 'src/app/shared/components/booking-page-head/booking-page-head.component';
import { CabCompleateCardComponent } from 'src/app/feature/booking-trip/shared/business/cab-compleate-card/cab-compleate-card.component';
import { LineDetailsCardComponent } from 'src/app/shared/components/cards/line-details-card/line-details-card.component';
import { FareSummaryComponent } from 'src/app/feature/booking-trip/shared/business/fare-summary/fare-summary.component';
import { CompanyBillingDetailsFormComponent } from 'src/app/shared/components/cards/company-billing-details-form/company-billing-details-form.component';
import {
  CompanyBillingPrefill,
  mapBillingEntityToPrefill,
  type BillingEntityApiDto,
} from 'src/app/shared/components/cards/company-billing-details-form/company-billing-details.model';
import { AdditionalBookingInformationFormComponent } from 'src/app/shared/components/cards/additional-booking-information-form/additional-booking-information-form.component';
import { ApprovalRequiredFormComponent } from 'src/app/shared/components/cards/approval-required-form/approval-required-form.component';
import { PaymentOptionsCardComponent } from 'src/app/shared/components/cards/payment-options-card/payment-options-card.component';
import { BookingSuccessModalComponent } from 'src/app/feature/booking-trip/shared/business/booking-success-modal/booking-success-modal.component';
import { BookingService } from 'src/app/feature/booking-trip/pages/flight-bookings/services/booking.service';
import { RoutingUtil } from '../../../../utils/routing.util';
import type {
  BaseFare,
  Discount,
  OtherService,
} from 'src/app/feature/booking-trip/pages/flight-bookings/services/booking.service';
import { CabSearchFacade, CabSearchStore, CabsApiService, Traveler, toCabsType } from '../../services';
import { mapCabDriverDetailsToApiPayload } from '../../utils/cab-driver-payload.util';
import { resolveCabIsInPolicy, resolveCabRequiresApproval } from '../../utils/cab-search.utils';
import { BookingTripVisibilityService } from 'src/app/feature/booking-trip/shared/services/booking-trip-visibility.service';
import { REVIEW_CAB_PAYMENT_DEFAULTS, type ReviewCabBookingData } from './review-cab-payment.constants';

interface CabVehicleDetailsApiResponse {
  data?: {
    vehicle?: {
      vehicle_name?: string;
      vehicle_type?: string;
      vehicle_image?: string;
      is_refundable?: boolean;
      refundable?: boolean;
      policy?: { is_in_policy?: boolean; requires_approval?: boolean } | null;
      is_in_policy?: boolean;
      requires_approval?: boolean;
    };
    vehicle_name?: string;
    vehicle_type?: string;
    vehicle_image?: string;
    is_refundable?: boolean;
    refundable?: boolean;
    policy?: { is_in_policy?: boolean; requires_approval?: boolean } | null;
    is_in_policy?: boolean;
    requires_approval?: boolean;
    billing_entity?: BillingEntityApiDto;
  };
}

/** Payment payload expected by the cabs booking API. */
interface CabPaymentPayload {
  payment_method?: 'amazon' | string;
  use_wallet?: boolean;
  card_type?: string;
  card_last_4?: string;
  card_holder_name?: string;
}

/** Shape of validation error responses from the booking API. */
interface BookingApiError {
  message: string;
  errors?: Record<string, string[]>;
}

@Component({
  selector: 'app-review-cab-payment',
  standalone: true,
  imports: [
    CommonModule,
    TranslateModule,
    BookingPageHeadComponent,
    CabCompleateCardComponent,
    LineDetailsCardComponent,
    FareSummaryComponent,
    CompanyBillingDetailsFormComponent,
    PaymentOptionsCardComponent,
    BookingSuccessModalComponent
  ],
  templateUrl: './review-cab-payment.component.html',
  styleUrl: './review-cab-payment.component.css'
})
export class ReviewCabPaymentComponent implements OnInit {
  private readonly translate = inject(TranslateService);
  private readonly toastr = inject(ToastrService);
  readonly BookingService = inject(BookingService);
  private readonly cabSearchStore = inject(CabSearchStore);
  private readonly cabSearchFacade = inject(CabSearchFacade);
  private readonly cabsApi = inject(CabsApiService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly routingUtil = inject(RoutingUtil);
  private readonly bookingTripVisibility = inject(BookingTripVisibilityService);
  tripName = signal<any>(null);

  @ViewChild(CompanyBillingDetailsFormComponent)
  billingFormComp?: CompanyBillingDetailsFormComponent;
  @ViewChild(AdditionalBookingInformationFormComponent)
  additionalFormComp?: AdditionalBookingInformationFormComponent;
  @ViewChild(ApprovalRequiredFormComponent)
  approvalFormComp?: ApprovalRequiredFormComponent;
  @ViewChild(PaymentOptionsCardComponent)
  paymentComp?: PaymentOptionsCardComponent;

  readonly openUpdateNameDialog = signal(false);

  // --- Vehicle details from API ---
  readonly detailsLoading = signal(false);
  readonly detailsError = signal<string | null>(null);
  private readonly vehicleDetails = signal<CabVehicleDetailsApiResponse | null>(null);

  // --- Booking submission state ---
  readonly bookingLoading = signal(false);
  readonly bookingError = signal<BookingApiError | null>(null);
  /** Amazon Pay redirect_url returned for Personal bookings; opened on modal OK. */
  readonly pendingAmazonPayUrl = signal<string | null>(null);

  readonly bookingDetails = REVIEW_CAB_PAYMENT_DEFAULTS.bookingDetails satisfies BookingDetail[];
  readonly bookingData: ReviewCabBookingData = REVIEW_CAB_PAYMENT_DEFAULTS.bookingData;

  /** Extracts `data.pricing` (or `data.vehicle.pricing`) from the details response. */
  private readonly pricing = computed(() => {
    const res = this.vehicleDetails();
    if (!res || typeof res !== 'object') return null;
    const root = res as Record<string, unknown>;
    const data = root['data'] as Record<string, unknown> | undefined;
    if (!data) return null;
    const p = (data['pricing'] ?? (data['vehicle'] as Record<string, unknown> | undefined)?.['pricing']) as Record<string, unknown> | undefined;
    return p ?? null;
  });

  private toNum(value: unknown, fallback = 0): number {
    if (typeof value === 'number' && !Number.isNaN(value)) return value;
    const n = Number(value);
    return Number.isFinite(n) ? n : fallback;
  }

  // --- Fare summary computed from API pricing ---
  readonly baseFare = computed<BaseFare>(() => {
    const p = this.pricing();
    if (!p) return REVIEW_CAB_PAYMENT_DEFAULTS.baseFare;
    return { 'CAB_BOOKING.FARE_BASE': this.toNum(p['base_fare']) };
  });

  readonly otherServices = computed<OtherService[]>(() => {
    const p = this.pricing();
    if (!p) return [...REVIEW_CAB_PAYMENT_DEFAULTS.otherServices];
    const services: OtherService[] = [];
    if (this.toNum(p['other_services']) > 0)
      services.push({ name: 'FLIGHT_BOOKING.FARE_SUMMARY_OGB.OTHER_SERVICES', amount: this.toNum(p['other_services']) });
    if (this.toNum(p['insurance_amount']) > 0)
      services.push({ name: 'CAB_BOOKING.INSURANCE', amount: this.toNum(p['insurance_amount']) });
    if (this.toNum(p['taxes_fees']) > 0)
      services.push({ name: 'CAB_BOOKING.TAXES_FEES', amount: this.toNum(p['taxes_fees']) });
    if (this.toNum(p['platform_fee']) > 0)
      services.push({ name: 'CAB_BOOKING.PLATFORM_FEE', amount: this.toNum(p['platform_fee']) });
    return services;
  });

  readonly discounts = computed<Discount>(() => {
    const p = this.pricing();
    if (!p) return REVIEW_CAB_PAYMENT_DEFAULTS.discounts;
    return {
      percentage: this.toNum(p['discount_percentage']),
      amount: this.toNum(p['discount_amount']),
    };
  });

  readonly totalCost = computed<number>(() => {
    const p = this.pricing();
    if (!p) return REVIEW_CAB_PAYMENT_DEFAULTS.totalCost;
    return this.toNum(p['total']);
  });

  readonly requiresApproval = computed(() =>
    resolveCabRequiresApproval(this.unwrapVehicleDetails(this.vehicleDetails())),
  );

  readonly approvalRedirectPath = computed(() =>
    this.routingUtil.buildRoute('cabs/list'),
  );

  readonly billingPrefill = computed<CompanyBillingPrefill | null>(() =>
    mapBillingEntityToPrefill(this.vehicleDetails()?.data?.billing_entity),
  );

  readonly cabData = computed(() => {
    const s = this.cabSearchStore.state();
    const base = REVIEW_CAB_PAYMENT_DEFAULTS.cabData;

    const details = this.unwrapVehicleDetails(this.vehicleDetails());
    const vehicleName = details?.vehicle_name;
    const vehicleType = details?.vehicle_type;
    const vehicleImage = details?.vehicle_image;

    const pickUpDate = s.pickupDate
      ? this.formatDate(s.pickupDate)
      : base.pickUpDate;

    const pickUpTime = s.pickupTime ?? base.pickUpTime;

    const location = s.pickupCity ?? base.location;
    const dropOffLocation = s.dropoffCity ?? base.dropOffLocation;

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
      image:
        typeof vehicleImage === 'string' && vehicleImage.trim() !== ''
          ? vehicleImage.trim()
          : base.image,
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

  ngOnInit(): void {
    this.loadVehicleDetails();
    this.cabSearchFacade.loadTravelers();
  }

  private loadVehicleDetails(): void {
    const vehicleId = this.cabSearchStore.vehicleId();
    if (!vehicleId) return;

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
          this.toastr.error(
            this.detailsError() ?? 'Failed to load vehicle details',
            'Error',
          );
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

  openUpdateName(): void {
    this.openUpdateNameDialog.set(true);
  }

  onFareAction(action: 'continue' | 'book' | 'submit_approval' | 'processing_hold'): void {
    if (action === 'book' || action === 'submit_approval') {
      this.onBook({ forApproval: action === 'submit_approval' });
    }
  }

  onApprovalModalClose(): void {
    this.BookingService.closeApprovalModal();
  }

  getReturnTripBooking(): any {
    return {};
  }

  /** Format ISO date `YYYY-MM-DD` → e.g. `"Mon, 14 Apr 2026"` */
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

  private resolvePaymentPayload(): CabPaymentPayload {
    if (this.bookingTripVisibility.isPersonalBooking()) {
      // Personal: Amazon Pay → payment_method 'amazon'; otherwise use_wallet follows wallet selection.
      if (this.paymentComp?.useAmazonPay) {
        return { payment_method: 'amazon', use_wallet: false };
      }
      return { use_wallet: this.paymentComp?.useCorporateWallet ?? false };
    }
    return { use_wallet: true };
  }

  /** Map driver details saved from the cab-details-booking page to API field names. */
  private resolveDriverPayload(): Record<string, string> {
    return mapCabDriverDetailsToApiPayload(this.cabSearchStore.driverDetails()) ?? {};
  }

  onBook(options?: { forApproval?: boolean }): void {
    const billingForm = this.billingFormComp?.form;
    const billingData = this.billingFormComp?.getFormValue();
    const additionalForm = this.additionalFormComp?.form;
    const approvalForm = this.approvalFormComp?.form;

    if (!billingForm) {
      return;
    }

    billingForm.markAllAsTouched();
    additionalForm?.markAllAsTouched();
    approvalForm?.markAllAsTouched();
    if (billingForm.invalid) {
      return;
    }

    const vehicle_id = this.cabSearchStore.vehicleId();
    if (!vehicle_id || !Number.isFinite(vehicle_id) || vehicle_id <= 0) {
      return;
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

    const approversRaw = approvalForm?.value?.approversIds;
    const approversIds = Array.isArray(approversRaw) ? approversRaw : [];
    const approverIdNum = approversIds.length > 0 ? Number(approversIds[0]) : NaN;
    const approver_id: number | undefined =
      Number.isFinite(approverIdNum) && approverIdNum > 0 ? approverIdNum : undefined;

    const payment = this.resolvePaymentPayload();
    const driverPayload = this.resolveDriverPayload();

    const body: Record<string, unknown> = {
      vehicle_id,
      booking_for: this.cabSearchFacade.resolveBookingFor(),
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
      reason_for_travel: billingData?.reasonForTravel ?? undefined,
      travel_remarks: billingData?.travelerRemarks ?? undefined,
      approver_id,
      ...driverPayload,
      ...payment,
    };

    // Remove undefined/null/empty-string fields (backend expects only provided fields)
    Object.keys(body).forEach((k) => {
      const v = body[k];
      if (v === undefined || v === null) delete body[k];
      if (typeof v === 'string' && v.trim() === '') delete body[k];
    });

    const serviceType = toCabsType(this.cabSearchStore.serviceType());
    this.bookingError.set(null);
    this.bookingLoading.set(true);

    this.cabsApi.book<{ data?: { amazon_pay?: { redirect_url?: string } } }>(serviceType, body).pipe(
      finalize(() => this.bookingLoading.set(false)),
    ).subscribe({
      next: (response) => {
        if (options?.forApproval) {
          this.BookingService.openApprovalModal({
            title: 'FLIGHT_BOOKING.TRIP_REQUEST',
            icon: '/assets/icons/rihgt.svg',
            subtitle: 'FLIGHT_BOOKING.APPROVAL_SUBMITTED_SUBTITLE',
            description: 'FLIGHT_BOOKING.APPROVAL_SUBMITTED_DESC',
          });
          return;
        }

        const amazonRedirect = response?.data?.amazon_pay?.redirect_url ?? null;
        this.pendingAmazonPayUrl.set(amazonRedirect);

        this.toastr.success('Booking completed successfully.', 'Success');
        this.BookingService.openBookingModal({
          title: 'CAB_BOOKING.BOOKING_COMPLETED',
          subtitle: 'CAB_BOOKING.BOOKING_SUCCESSFULLY_COMPLETED',
          description: 'CAB_BOOKING.BOOKING_CONFIRMED_DESC',
        });
      },
      error: (err: HttpErrorResponse) => {
        const errBody = err.error as BookingApiError | null | undefined;
        if (errBody && typeof errBody === 'object' && errBody.message) {
          this.bookingError.set({ message: errBody.message, errors: errBody.errors });
          // For non-validation failures, show a toast.
          if (!errBody.errors) {
            this.toastr.error(errBody.message, 'Booking Failed');
          }
        } else {
          this.bookingError.set({ message: err.message ?? 'Booking failed. Please try again.' });
          this.toastr.error(this.bookingError()!.message, 'Booking Failed');
        }
      },
    });
  }
}
