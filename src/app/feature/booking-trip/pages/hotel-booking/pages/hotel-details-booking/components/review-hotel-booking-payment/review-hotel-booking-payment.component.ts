import { ChangeDetectionStrategy, Component, computed, inject, signal, viewChild } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Params, Router } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { catchError, EMPTY, finalize, forkJoin, map, Observable, of, retry, startWith, switchMap, take } from 'rxjs';
import { HttpErrorResponse } from '@angular/common/http';

import { BookingPageHeadComponent, BookingDetail } from 'src/app/shared/components/booking-page-head/booking-page-head.component';
import { CompanyBillingDetailsFormComponent } from 'src/app/shared/components/cards/company-billing-details-form/company-billing-details-form.component';
import {
  CompanyBillingPrefill,
  mapBillingEntityToPrefill,
  type BillingEntityApiDto,
} from 'src/app/shared/components/cards/company-billing-details-form/company-billing-details.model';
import { LineDetailsCardComponent } from 'src/app/shared/components/cards/line-details-card/line-details-card.component';
import { PaymentOptionsCardComponent } from 'src/app/shared/components/cards/payment-options-card/payment-options-card.component';
import { ServiceBookingCardComponent } from 'src/app/shared/components/cards/service-booking-card/service-booking-card.component';

import { BookingSuccessModalComponent } from 'src/app/feature/booking-trip/shared/business/booking-success-modal/booking-success-modal.component';
import { FareSummaryComponent } from 'src/app/feature/booking-trip/shared/business/fare-summary/fare-summary.component';
import { BookingSummaryCardComponent } from 'src/app/feature/booking-trip/shared/business/booking-summary-card/booking-summary-card.component';

import { BookingService } from 'src/app/feature/booking-trip/pages/flight-bookings/services/booking.service';
import { BookingTripVisibilityService } from 'src/app/feature/booking-trip/shared/services/booking-trip-visibility.service';
import { mapTripBookingTypeToServiceBookingFor } from 'src/app/feature/booking-trip/shared/utils/trip-booking-type.util';
import { RoutingUtil } from '../../../../../../utils/routing.util';
import { HotelDetailsService, HotelDetailsFullResponse } from '../../../../services/api/hotel-details.service';
import { HotelBookingService } from '../../../../services/booking.service';
import { HotelSearchService, Traveler } from '../../../../services';
import { BookingStateService } from '../../../../../flight-bookings/services/state/booking.state';
import { HotelBookingRequest } from '../../../../services/models/hotel-booking-request.model';
import { HotelBookingState } from '../../../../services/models/hotel-booking-state.model';
import { RoomDetailsFullResponse } from '../../../../services/models/hotel-details.models';
import { HotelBookingStateService } from '../../../../services/state/hotel-booking-state.service';
import { HotelSearchStore } from '../../../../services/state/hotel-search.store';
import { HotelBookingUtils } from '../../../../utils/hotel-booking.utils';
import { resolveHotelRequiresApproval } from '../../../../utils/hotel-policy.util';
import { HOTEL_BOOKING_TRANSLATION_KEYS } from '../../constants/hotel-details-booking.constants';

import { ToastNotificationService } from 'src/app/shared/services/toast-notification.service';
import { ErrorHandlerService } from 'src/app/core/services/error-handler.service';
import {
  ViewState,
  BookingDataState,
  HotelCardData,
  QueryParamsState,
  TravelerDetails,
  BookingStatusInfo,
  ServiceItem,
  Itinerary,
  ValidationError,
} from './interfaces/booking.interfaces';
import { FormValidationHelper } from './validators/booking.validators';
import { ValidationResult } from './validators/booking.validators';

const FALLBACK_FEES = {
  taxesAndFees: 0,
  platformFee: 0,
  insurance: 0,
} as const;

const INITIAL_VIEW_STATE: ViewState = {
  loading: true,
  error: null,
  hotel: null,
  room: null,
};

const DEFAULT_CURRENCY = 'SAR';
const DEFAULT_IMAGE = 'assets/FakeImage/hotel1.svg';
const DEFAULT_TRIP_NAME = 'HOTEL_BOOKING.DUBAI_TRIP';
const RETRY_ATTEMPTS = 2;
const RETRY_DELAY = 1000;

@Component({
  selector: 'app-review-hotel-booking-payment',
  standalone: true,
  imports: [
    TranslateModule,
    BookingPageHeadComponent,
    BookingSummaryCardComponent,
    LineDetailsCardComponent,
    FareSummaryComponent,
    CompanyBillingDetailsFormComponent,
    PaymentOptionsCardComponent,
    ServiceBookingCardComponent,
    BookingSuccessModalComponent,
  ],
  templateUrl: './review-hotel-booking-payment.component.html',
  styleUrls: ['./review-hotel-booking-payment.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ReviewHotelBookingPaymentComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly translate = inject(TranslateService);
  private readonly routingUtil = inject(RoutingUtil);
  private readonly hotelDetailsService = inject(HotelDetailsService);
  private readonly hotelSearchService = inject(HotelSearchService);
  private readonly bookingState = inject(BookingStateService);
  private readonly hotelBookingStateService = inject(HotelBookingStateService);
  private readonly hotelSearchStore = inject(HotelSearchStore);
  private readonly hotelBookingApi = inject(HotelBookingService);
  private readonly toastService = inject(ToastNotificationService);
  private readonly errorHandler = inject(ErrorHandlerService);
  private readonly bookingTripVisibility = inject(BookingTripVisibilityService);

  protected readonly bookingService = inject(BookingService);

  readonly canShowPaymentOptions = this.bookingTripVisibility.canShowPaymentOptions;

  readonly translationKeys = HOTEL_BOOKING_TRANSLATION_KEYS;

  private readonly billingFormComp = viewChild(CompanyBillingDetailsFormComponent);
  private readonly paymentOptionsComp = viewChild(PaymentOptionsCardComponent);

  readonly isBooking = signal(false);
  readonly useCorporateWallet = signal(false);
  /** Amazon Pay redirect_url returned for Personal bookings; opened on modal OK. */
  readonly pendingAmazonPayUrl = signal<string | null>(null);
  readonly selectedPackageIndex = signal<number>(0);
  readonly retryCount = signal<number>(0);

  readonly travelers = signal<Traveler[]>([]);
  readonly primaryTraveler = computed(() => this.travelers()[0] ?? null);

  readonly primaryTravelerName = computed(() => {
    const traveler = this.primaryTraveler() as (Traveler & { data?: any }) | null;
    if (traveler?.name) return traveler.name;

    const data = traveler?.data as
      | { first_name?: string; middle_name?: string; last_name?: string }
      | undefined;
    const parts = [data?.first_name, data?.middle_name, data?.last_name].filter(Boolean);
    if (parts.length) return parts.join(' ');

    return 'N/A';
  });

  readonly bookingData: BookingDataState = {
    otherServices: [],
    returnTrip: false,
    details: {},
    itineraries: [],
  };

  constructor() {
    this.fetchTravelers();
  }

  private readonly langChange = toSignal(
    this.translate.onLangChange.pipe(startWith(null)),
    { initialValue: null }
  );

  private readonly loadData$ = this.route.params.pipe(
    switchMap((params) => this.loadHotelData(params)),
    startWith(INITIAL_VIEW_STATE)
  );

  private readonly state = toSignal(this.loadData$, {
    initialValue: INITIAL_VIEW_STATE,
  });

  readonly loading = computed(() => this.state().loading);
  readonly error = computed(() => this.state().error);
  readonly hotelDetails = computed(() => this.state().hotel);
  readonly roomDetails = computed(() => this.state().room);

  readonly billingPrefill = computed<CompanyBillingPrefill | null>(() => {
    const billing = this.roomDetails()?.billingEntity;
    if (!billing) return null;

    return mapBillingEntityToPrefill({
      cost_center: billing.costCenter,
      invoice_profile: billing.invoiceProfile
        ? {
            billing_entity_name: billing.invoiceProfile.billingEntityName,
          }
        : undefined,
    });
  });

  readonly bookingDetails = computed<BookingDetail[]>(() => {
    const hotel = this.hotelDetails();
    const room = this.roomDetails();
    const state = this.hotelBookingStateService.getState();

    const { checkInForApi } = HotelBookingUtils.ensureDatesForApi(
      state?.checkInDate ?? '',
      state?.checkOutDate ?? ''
    );

    const rows: BookingDetail[] = [];

    rows.push({
      key: this.translationKeys.ROOM_DATA,
      value: HotelBookingUtils.formatDisplayDate(checkInForApi),
    });

    if (hotel?.hotel?.id) {
      rows.push({
        key: this.translationKeys.HOTEL_ID,
        value: hotel.hotel.id.toString(),
      });
    }

    rows.push({
      key: this.translationKeys.ROOM_TYPE_LABEL,
      value: room?.room?.name ?? state?.roomName ?? 'N/A',
    });

    return rows;
  });

  readonly hotelData = computed<HotelCardData>(() => {
    const hotel = this.hotelDetails();
    const room = this.roomDetails();
    const state = this.hotelBookingStateService.getState();
    const selectedPkg = this.selectedPackage();

    const { checkInForApi, checkOutForApi } = HotelBookingUtils.ensureDatesForApi(
      state?.checkInDate ?? '',
      state?.checkOutDate ?? ''
    );

    const isInPolicy =
      selectedPkg?.policy?.is_in_policy ??
      selectedPkg?.isInPolicy ??
      room?.room?.policy?.is_in_policy ??
      room?.room?.isInPolicy ??
      hotel?.hotel?.policy?.is_in_policy ??
      hotel?.hotel?.isInPolicy ??
      null;

    return {
      name: hotel?.hotel?.name ?? 'N/A',
      location: hotel?.hotel?.location?.city ?? 'N/A',
      checkIn: HotelBookingUtils.formatDisplayDate(checkInForApi),
      checkOut: HotelBookingUtils.formatDisplayDate(checkOutForApi),
      policy: room?.room?.cancellationPolicy ?? 'Non-Refundable',
      isRefundable: room?.room?.isRefundable,
      ...(typeof isInPolicy === 'boolean' ? { isInPolicy } : {}),
      image: hotel?.hotel?.images?.[0] ?? DEFAULT_IMAGE,
    };
  });

  readonly travelerDetails = computed<TravelerDetails | null>(() => {
    return {
      name: 'Amr Al-Rashid',
      email: undefined,
      phone: undefined,
    };
  });

  readonly bookingStatus = computed<BookingStatusInfo>(() => {
    return {
      status: 'pending',
      messageKey: 'HOTEL_BOOKING.STATUS_PENDING',
    };
  });

  readonly tripName = computed(() => {
    return DEFAULT_TRIP_NAME;
  });

  readonly selectedPackage = computed(() => {
    const details = this.roomDetails();
    const packages = details?.pricing?.packages ?? [];
    if (packages.length === 0) return null;
    return packages[this.selectedPackageIndex()] ?? packages[0];
  });

  private readonly queryParams = computed<QueryParamsState>(() => {
    const state = this.hotelBookingStateService.getState();
    const { checkInForApi, checkOutForApi, rooms } = HotelBookingUtils.ensureDatesForApi(
      state?.checkInDate ?? '',
      state?.checkOutDate ?? '',
      state?.rooms ?? 1
    );

    const adults = state?.adults ?? 1;
    const children = state?.children ?? 0;

    return {
      checkIn: state?.checkInDate ?? '',
      checkOut: state?.checkOutDate ?? '',
      checkInForApi,
      checkOutForApi,
      adults,
      children,
      quantity: state?.rooms ?? rooms,
      rooms,
      guestsDisplay: HotelBookingUtils.formatGuestsDisplay(adults, children),
      roomName: state?.roomName ?? 'N/A',
    };
  });

  readonly baseFare = computed<Record<string, number>>(() => {
    this.langChange();

    const selectedPkg = this.selectedPackage();
    const pricing = this.roomDetails()?.pricing;
    if (!selectedPkg) return {};

    const quantity = selectedPkg.totalPricing?.quantity ?? pricing?.quantity ?? this.queryParams().quantity ?? 1;
    const nights = selectedPkg.totalPricing?.nights ?? pricing?.nights ?? 1;
    const basePrice = selectedPkg.totalPricing?.totalBasePrice ?? selectedPkg.basePricePerNight ?? 0;

    const label = this.translate.instant('HOTEL_BOOKING.ROOM_X_NIGHTS', { quantity, nights });
    return { [label]: basePrice };
  });

  readonly otherServices = computed(() => {
    const selectedPkg = this.selectedPackage();
    if (!selectedPkg) return [];

    const fees = selectedPkg.totalPricing
      ? {
          taxesAndFees: selectedPkg.fees.taxesAndFees,
          platformFee: selectedPkg.fees.platformFee,
          insurance: selectedPkg.fees.insurance,
        }
      : (selectedPkg.fees ?? FALLBACK_FEES);

    return [
      { name: 'HOTEL_BOOKING.INSURANCE', amount: fees.insurance },
      { name: 'HOTEL_BOOKING.TAXES_FEES', amount: fees.taxesAndFees },
      { name: 'HOTEL_BOOKING.PLATFORM_FEES', amount: fees.platformFee },
    ].filter((item) => item.amount > 0);
  });

  readonly discounts = computed(() => ({ percentage: 0, amount: 0 }));

  readonly totalCost = computed(() => {
    const selectedPkg = this.selectedPackage();
    return selectedPkg?.totalPricing?.grandTotal ?? selectedPkg?.totalPerNight ?? 0;
  });

  readonly currency = computed(() => this.roomDetails()?.pricing?.currency ?? DEFAULT_CURRENCY);

  readonly requiresApproval = computed(() =>
    resolveHotelRequiresApproval(
      this.selectedPackage(),
      this.roomDetails()?.room,
      this.hotelDetails()?.hotel,
    ),
  );

  readonly approvalRedirectPath = computed(() =>
    this.routingUtil.buildRoute('hotels/list'),
  );

  readonly homeRedirectPath = computed(() => this.routingUtil.buildRoute('hotel'));


  readonly hasReturnTrip = computed(() => {
    return (
      this.bookingData.returnTrip ||
      this.bookingData.return_trip ||
      (this.bookingData.details.returnDate && this.bookingData.itineraries.length > 1)
    );
  });

  readonly serviceItems = computed<ServiceItem[]>(() => {
    return this.bookingData.otherServices;
  });

  readonly returnTripBooking = computed<Itinerary | null>(() => {
    if (!this.hasReturnTrip()) return null;
    return null;
  });

  onFareAction(action: 'continue' | 'book' | 'submit_approval' | 'processing_hold'): void {
    if (action === 'book' || action === 'submit_approval') {
      if (this.isBooking()) {
        return;
      }
      this.onBook({ forApproval: action === 'submit_approval' });
    }
  }

  /** Preserves previous BookingSummaryCard internal edit navigation */
  onBookingSummaryEditClick(): void {
    this.router.navigate(['/alma/booking-trip/hotels/list']);
  }

  getReturnTripBooking(): Record<string, unknown> {
    return this.returnTripBooking() ?? {};
  }

  onBook(options?: { forApproval?: boolean }): void {
    if (this.isBooking()) {
      return;
    }

    this.isBooking.set(true);

    const validationResult = this.validateBookingForms();

    if (!validationResult.isValid) {
      this.handleValidationErrors(validationResult);
      this.isBooking.set(false);
      return;
    }

    const state = this.hotelBookingStateService.getState();
    const hotel = this.hotelDetails();
    const room = this.roomDetails();

    if (!this.validateBookingData(hotel, room, state)) {
      this.isBooking.set(false);
      return;
    }

    try {
      const request = this.buildBookingRequest(hotel!, room!, state!);
      console.log('[ReviewHotelBookingPayment] Booking request built successfully');
      this.submitBooking(request, { forApproval: options?.forApproval === true });
    } catch (error) {
      this.isBooking.set(false);
      if (error instanceof HttpErrorResponse) {
        this.errorHandler.handleError(error, 'booking', true);
      } else {
        this.toastService.error({
          messageKey: 'HOTEL_BOOKING.BOOKING_FAILED',
        });
      }
    }
  }

  retryLoadData(): void {
    const params = this.route.snapshot.params;
    this.retryCount.update((count) => count + 1);
    this.loadHotelData(params).pipe(take(1)).subscribe();
  }

  getServiceType(service: ServiceItem): string {
    return (
      service.attributes?.details?.type ||
      service.attributes?.service ||
      service.service ||
      ''
    );
  }

  private loadHotelData(params: Params): Observable<ViewState> {
    const state = this.hotelBookingStateService.getState();

    if (!state?.roomId) {
      this.toastService.warning({
        messageKey: 'HOTEL_BOOKING.MISSING_ROOM_ID',
      });
      this.routingUtil.navigate('hotels/list');
      return of<ViewState>({ loading: false, error: null, hotel: null, room: null });
    }

    return this.fetchData(params, state);
  }

  private fetchData(params: Params, state: HotelBookingState): Observable<ViewState> {
    const hotelId = params['id'];
    const roomId = state.roomId;

    if (!hotelId || !roomId) {
      const errorState: ViewState = {
        loading: false,
        error: this.translate.instant('HOTEL_BOOKING.MISSING_REQUIRED_IDS'),
        hotel: null,
        room: null,
      };
      this.toastService.error({
        messageKey: 'HOTEL_BOOKING.MISSING_REQUIRED_IDS',
      });
      return of(errorState);
    }

    const { checkInForApi, checkOutForApi, rooms } = HotelBookingUtils.ensureDatesForApi(
      state.checkInDate,
      state.checkOutDate,
      state.rooms
    );

    const searchPayload = this.hotelSearchStore.buildDetailsRequestPayload({
      check_in_date: checkInForApi,
      check_out_date: checkOutForApi,
      adults: state.adults,
      children: state.children,
      rooms,
    });

    const hotelDetails$ = this.hotelDetailsService
      .getHotelDetails({
        hotel_id: Number(hotelId),
        ...searchPayload,
      })
      .pipe(
        retry({
          count: RETRY_ATTEMPTS,
          delay: RETRY_DELAY,
        }),
        catchError((error) => {
          if (error instanceof HttpErrorResponse) {
            this.errorHandler.handleError(error, 'fetchHotelDetails', true);
          }
          return of(null);
        })
      );

    const roomDetails$ = this.hotelDetailsService
      .getRoomDetails({
        hotel_id: Number(hotelId),
        room_id: Number(roomId),
        ...searchPayload,
      })
      .pipe(
        retry({
          count: RETRY_ATTEMPTS,
          delay: RETRY_DELAY,
        }),
        catchError((error) => {
          if (error instanceof HttpErrorResponse) {
            this.errorHandler.handleError(error, 'fetchRoomDetails', true);
          }
          return of(null);
        })
      );

    return forkJoin({ hotel: hotelDetails$, room: roomDetails$ }).pipe(
      map(({ hotel, room }) => {
        if (!hotel && !room) {
          const errorMessage = this.translate.instant('HOTEL_BOOKING.FAILED_TO_LOAD_DETAILS');
          return {
            loading: false,
            error: errorMessage,
            hotel: null,
            room: null,
          };
        }

        return {
          loading: false,
          error: null,
          hotel,
          room,
        };
      }),
      catchError((error) => {
        if (error instanceof HttpErrorResponse) {
          this.errorHandler.handleError(error, 'fetchData', true);
        }
        return of({
          loading: false,
          error: this.translate.instant('HOTEL_BOOKING.FAILED_TO_LOAD_DETAILS'),
          hotel: null,
          room: null,
        });
      })
    );
  }

  private validateBookingData(
    hotel: HotelDetailsFullResponse | null,
    room: RoomDetailsFullResponse | null,
    state: HotelBookingState | null
  ): state is HotelBookingState {
    if (!hotel || !room || !state || !state.roomId) {
      this.toastService.error({
        messageKey: 'HOTEL_BOOKING.MISSING_BOOKING_DATA',
      });
      return false;
    }
    return true;
  }

  private validateBookingForms(): ValidationResult {
    const billingForm = this.billingFormComp()?.form;

    if (!this.canShowPaymentOptions()) {
      return FormValidationHelper.validateBookingForms(billingForm, null);
    }

    const paymentForm = this.paymentOptionsComp()?.cardForm;
    const useWallet = this.useCorporateWallet();

    if (useWallet) {
      return FormValidationHelper.validateBookingForms(billingForm, null);
    }

    return FormValidationHelper.validateBookingForms(billingForm, paymentForm);
  }

  private fetchTravelers(): void {
    this.hotelSearchService
      .getTravelers(
        this.bookingState.corporateId(),
        mapTripBookingTypeToServiceBookingFor(this.bookingState.bookingType()),
      )
      .pipe(
        take(1),
        catchError(() => of(null)),
      )
      .subscribe((response) => {
        if (response?.data && Array.isArray(response.data)) {
          this.travelers.set(response.data as Traveler[]);
        }
      });
  }

  private handleValidationErrors(validationResult: ValidationResult): void {
    if (validationResult.errors.length === 0) return;

    const firstError = validationResult.errors[0];
    this.toastService.error({
      messageKey: firstError.messageKey,
      params: firstError.params,
    });
  }

  private buildBookingRequest(
    hotel: HotelDetailsFullResponse,
    _room: RoomDetailsFullResponse,
    state: HotelBookingState
  ): HotelBookingRequest {
    const billingForm = this.billingFormComp()?.form;
    const showPayment = this.canShowPaymentOptions();
    const paymentForm = showPayment ? this.paymentOptionsComp()?.cardForm : null;
    const useWallet = showPayment && this.useCorporateWallet();

    if (!billingForm) {
      throw new Error('Billing form not initialized');
    }

    if (showPayment && !useWallet && !paymentForm) {
      throw new Error('Payment form not initialized');
    }

    billingForm.markAllAsTouched();
    if (!useWallet && paymentForm) {
      paymentForm.markAllAsTouched();
    }

    const isBillingInvalid = billingForm.invalid;
    const isPaymentInvalid = showPayment && !useWallet && paymentForm ? paymentForm.invalid : false;

    if (isBillingInvalid || isPaymentInvalid) {
      throw new Error('Invalid form data');
    }

    const billingData = this.billingFormComp()?.getFormValue() ?? billingForm.getRawValue();
    const isPersonal = this.bookingTripVisibility.isPersonalBooking();
    const useWalletSelection = this.useCorporateWallet();
    const useAmazonPay = this.paymentOptionsComp()?.useAmazonPay ?? false;

    const { checkInForApi, checkOutForApi } = HotelBookingUtils.ensureDatesForApi(
      state.checkInDate || '',
      state.checkOutDate || '',
      state.rooms
    );

    const travelerIds = this.hotelSearchStore.travelerIds();

    const request: HotelBookingRequest = {
      hotel_id: hotel.hotel.id,
      booking_for: mapTripBookingTypeToServiceBookingFor(
        this.bookingTripVisibility.bookingType(),
      ),
      check_in_date: checkInForApi,
      check_out_date: checkOutForApi,
      adults: state.adults || 1,
      children: state.children || 0,
      infants: 0,
      rooms: [
        {
          room_id: state.roomId!,
          package_type: this.selectedPackage()?.packageType || 'Standard',
          quantity: state.rooms || 1,
          adults: state.adults || 1,
          children: state.children || 0,
        },
      ],
      travelers: travelerIds?.length
        ? travelerIds.map((id) => ({
            traveler_id: Number(id),
            traveler_type: 'user',
          }))
        : [],
      reason_for_travel: billingData?.reasonForTravel,
      travel_remarks: billingData?.travelerRemarks,
      special_requests: '',
      booking_status: 'confirmed',
    };

    if (isPersonal) {
      // Personal: Amazon Pay → payment_method 'amazon'; otherwise use_wallet follows wallet selection.
      if (useAmazonPay) {
        request.payment_method = 'amazon';
        request.use_wallet = false;
      } else {
        request.use_wallet = useWalletSelection;
      }
    } else {
      request.use_wallet = true;
    }

    return request;
  }

  private getFormErrors(form: any): Record<string, any> {
    const errors: Record<string, any> = {};
    Object.keys(form.controls || {}).forEach((key) => {
      const control = form.get(key);
      if (control && control.errors) {
        errors[key] = control.errors;
      }
    });
    return errors;
  }

  private submitBooking(
    request: HotelBookingRequest,
    options?: { forApproval?: boolean },
  ): void {
    this.hotelBookingApi
      .bookHotel(request)
      .pipe(
        finalize(() => {
          this.isBooking.set(false);
        }),
        catchError((error) => {
          if (error instanceof HttpErrorResponse) {
            if (error.status === 0) {
              this.toastService.error({
                messageKey: 'HOTEL_BOOKING.BOOKING_FAILED',
              });
            } else {
              this.errorHandler.handleError(error, 'submitBooking', true);
            }
          } else {
            this.toastService.error({
              messageKey: 'HOTEL_BOOKING.BOOKING_FAILED',
            });
          }
          return EMPTY;
        })
      )
      .subscribe({
        next: (response) => {
          if (response) {
            if (options?.forApproval) {
              this.bookingService.openApprovalModal({
                title: 'FLIGHT_BOOKING.TRIP_REQUEST',
                icon: '/assets/icons/rihgt.svg',
                subtitle: 'FLIGHT_BOOKING.APPROVAL_SUBMITTED_SUBTITLE',
                description: 'FLIGHT_BOOKING.APPROVAL_SUBMITTED_DESC',
              });
              return;
            }

            const amazonRedirect =
              (response as { data?: { amazon_pay?: { redirect_url?: string } } })?.data
                ?.amazon_pay?.redirect_url ?? null;
            this.pendingAmazonPayUrl.set(amazonRedirect);

            this.toastService.success({
              messageKey: 'HOTEL_BOOKING.BOOKING_SUCCESS',
            });
            this.bookingService.openBookingModal({
              title: 'HOTEL_BOOKING.BOOKING_COMPLETED',
              subtitle: 'HOTEL_BOOKING.BOOKING_SUCCESSFULLY_COMPLETED',
              description: 'HOTEL_BOOKING.BOOKING_CONFIRMED_DESC',
            });
          } else {
            this.toastService.error({
              messageKey: 'HOTEL_BOOKING.BOOKING_FAILED',
            });
          }
        },
        error: () => {},
      });
  }

  onApprovalModalClose(): void {
    this.bookingService.closeApprovalModal();
  }
}
