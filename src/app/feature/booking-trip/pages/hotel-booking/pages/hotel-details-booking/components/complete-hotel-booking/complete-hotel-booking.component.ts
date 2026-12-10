import {
  Component,
  signal,
  inject,
  computed,
  ChangeDetectionStrategy,
  DestroyRef,
  OnInit,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router, ActivatedRoute, Params } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  catchError,
  EMPTY,
  map,
  of,
  forkJoin,
  switchMap,
  startWith,
  Observable,
} from 'rxjs';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

import {
  BookingPageHeadComponent,
  BookingDetail,
} from 'src/app/shared/components/booking-page-head/booking-page-head.component';
import { FareSummaryComponent } from 'src/app/feature/booking-trip/shared/business/fare-summary/fare-summary.component';
import { LineDetailsCardComponent } from 'shared/components/cards/line-details-card/line-details-card.component';
import { BookingSummaryCardComponent } from 'booking-trip-shared/business/booking-summary-card/booking-summary-card.component';
import { StepConformationMultiServiceCardComponent } from 'booking-trip-shared/business/step-confirmation-multi-service-card/step-conformation-multi-service-card.component';
import { BookingSuccessModalComponent } from 'src/app/feature/booking-trip/shared/business/booking-success-modal/booking-success-modal.component';
import { BookingService } from 'flight-booking/services/booking.service';
import { RoutingUtil } from 'src/app/feature/booking-trip/utils/routing.util';
import {
  HotelDetailsFullResponse,
  RoomDetailsFullResponse,
  HotelDetailsService,
  HotelSearchService,
  HotelBookingStateService,
  HotelSearchStore,
  HotelBookingState,
  Traveler,
} from '../../../../services';
import { BookingStateService } from '../../../../../flight-bookings/services/state/booking.state';
import { mapTripBookingTypeToServiceBookingFor } from 'src/app/feature/booking-trip/shared/utils/trip-booking-type.util';
import { HotelBookingUtils } from '../../../../utils/hotel-booking.utils';
import { HOTEL_BOOKING_TRANSLATION_KEYS } from '../../constants/hotel-details-booking.constants';

interface BookingQueryParams {
  checkIn: string;
  checkOut: string;
  checkInForApi: string;
  checkOutForApi: string;
  adults: number;
  children: number;
  quantity: number;
  rooms: number;
  guestsDisplay: string;
  roomName: string;
}

interface ViewState {
  loading: boolean;
  error: string | null;
  hotel: HotelDetailsFullResponse | null;
  room: RoomDetailsFullResponse | null;
}

interface TravelerData {
  readonly title: string;
  readonly first_name: string;
  readonly middle_name: string;
  readonly last_name: string;
  readonly date_of_birth: string;
  readonly gender: string;
  readonly nationality: string;
  readonly mobile_number: string;
  readonly email: string;
  readonly identity_type: string;
  readonly identity_number: string;
  readonly identity_issuing_country: string | null;
  readonly identity_expiry_date: string;
  readonly identity_issue_date: string;
}

const DEFAULT_IMAGE = 'assets/FakeImage/hotel1.svg';

const FALLBACK_FEES = {
  taxesAndFees: 0,
  platformFee: 0,
  insurance: 0,
} as const;

const DEFAULT_TRAVELER_NAME = 'N/A';
const DEFAULT_CURRENCY = 'SAR';
const DEFAULT_ROOMS = 1;
const DEFAULT_ADULTS = 1;
const DEFAULT_CHILDREN = 0;

@Component({
  selector: 'app-complete-hotel-booking',
  standalone: true,
  imports: [
    TranslateModule,
    BookingPageHeadComponent,
    FareSummaryComponent,
    LineDetailsCardComponent,
    BookingSummaryCardComponent,
    BookingSuccessModalComponent,
  ],
  templateUrl: './complete-hotel-booking.component.html',
  styleUrl: './complete-hotel-booking.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CompleteHotelBookingComponent implements OnInit {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly routingUtil = inject(RoutingUtil);
  private readonly hotelDetailsService = inject(HotelDetailsService);
  private readonly hotelSearchService = inject(HotelSearchService);
  private readonly bookingState = inject(BookingStateService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly translate = inject(TranslateService);
  private readonly hotelBookingStateService = inject(HotelBookingStateService);
  private readonly hotelSearchStore = inject(HotelSearchStore);

  protected readonly bookingService = inject(BookingService);

  readonly translationKeys = HOTEL_BOOKING_TRANSLATION_KEYS;

  private readonly langChange = toSignal(
    this.translate.onLangChange.pipe(startWith(null)),
    { initialValue: null },
  );

  readonly openUpdateNameDialog = signal(false);
  readonly selectedPackageIndex = signal<number>(0);
  readonly travelers = signal<Traveler[]>([]);
  readonly primaryTraveler = computed(() => this.travelers()[0] ?? null);

  readonly primaryTravelerData = computed(() => {
    const traveler = this.primaryTraveler();
    return (traveler?.data as unknown as TravelerData) ?? null;
  });

  readonly primaryTravelerName = computed(() => {
    const traveler = this.primaryTraveler();

    if (traveler?.name) {
      return traveler.name;
    }

    const travelerData = this.primaryTravelerData();
    if (travelerData) {
      const parts = [
        travelerData.first_name,
        travelerData.middle_name,
        travelerData.last_name,
      ].filter(Boolean);

      if (parts.length > 0) {
        return parts.join(' ');
      }
    }

    return DEFAULT_TRAVELER_NAME;
  });

  private readonly loadData$ = this.route.params.pipe(
    switchMap((params) => {
      this.selectedPackageIndex.set(0);
      const state = this.hotelBookingStateService.getState();
      if (!state?.roomId) {
        this.routingUtil.navigate('hotels/list');
        return of({
          loading: false,
          error: null,
          hotel: null,
          room: null,
        } as ViewState);
      }
      return this.fetchData(params, state);
    }),
    startWith({
      loading: true,
      error: null,
      hotel: null,
      room: null,
    } as ViewState),
  );

  private readonly state = toSignal(this.loadData$, {
    initialValue: {
      loading: true,
      error: null,
      hotel: null,
      room: null,
    } as ViewState,
  });

  readonly loading = computed(() => this.state()?.loading ?? true);
  readonly error = computed(() => this.state()?.error ?? null);
  readonly hotelDetails = computed(() => this.state()?.hotel ?? null);
  readonly roomDetails = computed(() => this.state()?.room ?? null);
  readonly currency = computed(
    () => this.roomDetails()?.pricing.currency ?? DEFAULT_CURRENCY,
  );

  private readonly queryParams = computed<BookingQueryParams>(() => {
    const state = this.hotelBookingStateService.getState();
    const checkIn = state?.checkInDate ?? '';
    const checkOut = state?.checkOutDate ?? '';
    const rooms = state?.rooms ?? 1;
    const {
      checkInForApi,
      checkOutForApi,
      rooms: roomsNum,
    } = this.ensureDatesForApi(checkIn, checkOut, rooms);
    const adults = state?.adults ?? DEFAULT_ADULTS;
    const children = state?.children ?? DEFAULT_CHILDREN;
    const quantity = state?.rooms ?? roomsNum;
    const guestsDisplay =
      children > 0 ? `${adults} + ${children}` : String(adults);
    const roomName = state?.roomName ?? 'N/A';

    return {
      checkIn,
      checkOut,
      checkInForApi,
      checkOutForApi,
      adults,
      children,
      quantity,
      rooms: roomsNum,
      guestsDisplay,
      roomName,
    };
  });

  readonly bookingDetails = computed<BookingDetail[]>(() => {
    const hotel = this.hotelDetails();
    const room = this.roomDetails();
    const params = this.queryParams();

    const rows: BookingDetail[] = [];

    rows.push({
      key: this.translationKeys.ROOM_DATA,
      value: HotelBookingUtils.formatDisplayDate(params.checkInForApi),
    });

    if (hotel?.hotel?.id) {
      rows.push({
        key: this.translationKeys.HOTEL_ID,
        value: hotel.hotel.id.toString(),
      });
    }

    rows.push({
      key: this.translationKeys.ROOM_TYPE_LABEL,
      value: room?.room?.name ?? params.roomName,
    });

    return rows;
  });

  readonly hotelData = computed(() => {
    const hotel = this.hotelDetails();
    const room = this.roomDetails();
    const params = this.queryParams();
    const selectedPkg = this.selectedPackage();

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
      checkIn: this.formatDisplayDate(params.checkInForApi),
      checkOut: this.formatDisplayDate(params.checkOutForApi),
      policy: room?.room?.cancellationPolicy ?? 'Non-Refundable',
      isRefundable: room?.room?.isRefundable,
      ...(typeof isInPolicy === 'boolean' ? { isInPolicy } : {}),
      image: hotel?.hotel?.images?.[0] ?? DEFAULT_IMAGE,
    };
  });

  readonly selectedPackage = computed(() => {
    const details = this.roomDetails();
    if (!details?.pricing?.packages?.length) return null;
    const packages = details.pricing.packages;
    return packages[this.selectedPackageIndex()] ?? packages[0];
  });

  readonly baseFare = computed(() => {
    this.langChange(); // depend on lang so label updates when language changes
    const selectedPkg = this.selectedPackage();
    const pricing = this.roomDetails()?.pricing;
    if (!selectedPkg) return {};
    const quantity =
      selectedPkg.totalPricing?.quantity ??
      pricing?.quantity ??
      this.queryParams().quantity ??
      1;
    const nights = selectedPkg.totalPricing?.nights ?? pricing?.nights ?? 1;
    const basePrice =
      selectedPkg.totalPricing?.totalBasePrice ??
      selectedPkg.basePricePerNight ??
      0;
    const label = this.translate.instant('HOTEL_BOOKING.ROOM_X_NIGHTS', {
      quantity,
      nights,
    });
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

    const items = [
      { name: 'HOTEL_BOOKING.INSURANCE', amount: fees.insurance },
      { name: 'HOTEL_BOOKING.TAXES_FEES', amount: fees.taxesAndFees },
      { name: 'HOTEL_BOOKING.PLATFORM_FEES', amount: fees.platformFee },
    ].filter((s) => s.amount > 0);
    return items;
  });

  readonly discounts = computed(() => ({ percentage: 0, amount: 0 }));

  readonly totalCost = computed(() => {
    const selectedPkg = this.selectedPackage();
    if (!selectedPkg) return 0;
    return (
      selectedPkg.totalPricing?.grandTotal ?? selectedPkg.totalPerNight ?? 0
    );
  });

  ngOnInit(): void {
    this.fetchTravelers();
  }

  private fetchTravelers(): void {
    this.hotelSearchService
      .getTravelers(
        this.bookingState.corporateId(),
        mapTripBookingTypeToServiceBookingFor(this.bookingState.bookingType()),
      )
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        catchError(() => {
          return of(null);
        }),
      )
      .subscribe({
        next: (response) => {
          if (response?.data && Array.isArray(response.data)) {
            this.travelers.set(response.data);
          }
        },
      });
  }

  /**
   * Opens the update name dialog for traveler details
   */
  openUpdateName(): void {
    this.openUpdateNameDialog.set(true);
  }

  /**
   * Handles fare summary action events
   * @param action - The action type from fare summary component
   */
  onFareAction(
    action: 'continue' | 'book' | 'submit_approval' | 'processing_hold',
  ): void {
    if (action === 'processing_hold') {
      this.handleProcessingHold();
      return;
    }

    const hotelId = this.route.snapshot.params['id'];
    if (!hotelId) {
      this.showErrorNotification('HOTEL_BOOKING.INVALID_HOTEL_ID');
      return;
    }

    const state = this.hotelBookingStateService.getState();
    this.routingUtil.navigate(`hotels/review-booking-payment/${hotelId}`, {
      state: state
        ? this.hotelBookingStateService.stateSnapshot(state)
        : undefined,
    });
  }

  navigateToHotelsList(): void {
    this.routingUtil.navigate('hotels/list');
  }

  /** Preserves previous BookingSummaryCard internal edit navigation */
  onBookingSummaryEditClick(): void {
    this.router.navigate(['/alma/booking-trip/hotels/list']);
  }

  /** @deprecated Use navigateToHotelsList */
  backToHome(): void {
    this.navigateToHotelsList();
  }

  private handleProcessingHold(): void {
    const hotel = this.hotelDetails();
    const room = this.roomDetails();
    const params = this.queryParams();

    if (!hotel || !room) {
      this.showErrorNotification('HOTEL_BOOKING.MISSING_DETAILS');
      return;
    }

    const payload = this.buildHoldBookingPayload(hotel, room, params);

    this.hotelDetailsService
      .holdBooking(payload)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        catchError(() => {
          this.showErrorNotification('HOTEL_BOOKING.HOLD_ERROR');
          return EMPTY;
        }),
      )
      .subscribe({
        next: (response) => {
          if (response?.success) {
            this.bookingService.openBookingModal({
              title: 'FLIGHT_BOOKING.BOOKING_COMPLETED',
              subtitle: 'FLIGHT_BOOKING.BOOKING_SUCCESSFULLY_COMPLETED',
              description: 'FLIGHT_BOOKING.BOOKING_CONFIRMED_DESC',
              icon: '/assets/icons/rihgt.svg',
            });
          } else {
            this.showErrorNotification('HOTEL_BOOKING.HOLD_FAILED');
          }
        },
      });
  }
  private buildHoldBookingPayload(
    hotel: HotelDetailsFullResponse,
    room: RoomDetailsFullResponse,
    params: BookingQueryParams,
  ): Record<string, unknown> {
    const selectedPkg = this.selectedPackage();
    const travelerIds = this.hotelSearchStore.travelerIds();

    if (!travelerIds?.length) {
      throw new Error('At least one traveler is required for booking');
    }

    return {
      hotel_id: hotel.hotel.id,
      booking_for: 'business',
      booking_status: 'hold',
      check_in_date: params.checkInForApi,
      check_out_date: params.checkOutForApi,
      quantity: params.rooms,
      adults: params.adults,
      children: params.children,
      rooms: [
        {
          room_id: room.room.id,
          package_type: selectedPkg?.packageType ?? 'with_breakfast',
          quantity: params.rooms,
          adults: params.adults,
          children: params.children,
        },
      ],
      reason_for_travel: 'Potential business meeting - pending confirmation',
      special_requests: 'Please hold this room, will confirm within 48 hours',
      travelers: travelerIds.map((id) => ({
        traveler_id: Number(id),
        traveler_type: 'user',
      })),
    };
  }

  private fetchData(
    params: Params,
    state: HotelBookingState,
  ): Observable<ViewState> {
    const hotelId = params['id'];
    const roomId = state.roomId;

    if (!hotelId || !roomId) {
      return of({
        loading: false,
        error: 'Hotel ID or Room ID is required',
        hotel: null,
        room: null,
      });
    }

    const hotelIdNum = Number(hotelId);
    const roomIdNum = Number(roomId);

    if (isNaN(hotelIdNum) || isNaN(roomIdNum)) {
      return of({
        loading: false,
        error: 'Invalid Hotel ID or Room ID',
        hotel: null,
        room: null,
      });
    }

    const { checkInForApi, checkOutForApi, rooms } = this.ensureDatesForApi(
      state.checkInDate,
      state.checkOutDate,
      state.rooms,
    );

    const searchPayload = this.hotelSearchStore.buildDetailsRequestPayload({
      check_in_date: checkInForApi,
      check_out_date: checkOutForApi,
      adults: state.adults ?? DEFAULT_ADULTS,
      children: state.children ?? DEFAULT_CHILDREN,
      rooms,
    });

    const hotelDetails$ = this.hotelDetailsService
      .getHotelDetails({
        hotel_id: hotelIdNum,
        ...searchPayload,
      })
      .pipe(
        catchError(() => {
          return of(null);
        }),
      );

    const roomDetails$ = this.hotelDetailsService
      .getRoomDetails({
        hotel_id: hotelIdNum,
        room_id: roomIdNum,
        ...searchPayload,
      })
      .pipe(
        catchError(() => {
          return of(null);
        }),
      );

    return forkJoin({
      hotel: hotelDetails$,
      room: roomDetails$,
    }).pipe(
      map(({ hotel, room }) => ({
        loading: false,
        error: !hotel && !room ? 'Failed to load details' : null,
        hotel,
        room,
      })),
    );
  }

  private ensureDatesForApi(
    checkIn: string,
    checkOut: string,
    roomsVal?: string | number,
  ): { checkInForApi: string; checkOutForApi: string; rooms: number } {
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const toYmd = (d: Date) => d.toISOString().slice(0, 10);

    let rooms = Number(roomsVal);
    if (isNaN(rooms) || rooms < DEFAULT_ROOMS) {
      rooms = DEFAULT_ROOMS;
    }

    if (checkIn && checkOut) {
      const ci = new Date(checkIn);
      const co = new Date(checkOut);
      if (!isNaN(ci.getTime()) && !isNaN(co.getTime()) && ci < co) {
        return {
          checkInForApi: checkIn,
          checkOutForApi: checkOut,
          rooms,
        };
      }
    }

    return {
      checkInForApi: toYmd(today),
      checkOutForApi: toYmd(tomorrow),
      rooms,
    };
  }

  /**
   * Formats ISO date string to readable format
   * @param iso - ISO date string
   * @returns Formatted date string or original if invalid
   */
  private formatDisplayDate(iso: string): string {
    if (!iso) {
      return '';
    }

    try {
      const d = new Date(iso);
      if (isNaN(d.getTime())) {
        return iso;
      }
      return d.toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      });
    } catch {
      return iso;
    }
  }

  private showErrorNotification(messageKey: string): void {
    this.bookingService.openBookingModal({
      title: messageKey,
      subtitle: 'HOTEL_BOOKING.HOLD_FAILED_SUBTITLE',
      description: 'HOTEL_BOOKING.HOLD_FAILED_DESC',
      icon: '/assets/icons/error.svg',
    });
  }
}
