import {
  Component,
  signal,
  inject,
  computed,
  ChangeDetectionStrategy,
  OnInit,
  DestroyRef,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterModule, ActivatedRoute, Params } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { toSignal } from '@angular/core/rxjs-interop';
import { catchError, map, of, forkJoin, switchMap, startWith, Observable, retry } from 'rxjs';

import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { BookingPageHeadComponent, BookingDetail } from 'src/app/shared/components/booking-page-head/booking-page-head.component';
import { FareSummaryComponent } from 'src/app/feature/booking-trip/shared/business/fare-summary/fare-summary.component';
import { DrawerComponent } from 'src/app/feature/booking-trip/shared/ui/drawer/drawer.component';
import { TravelarDetailsComponent } from 'booking-trip-shared/business/travelar-details/travelar-details.component';

import { RoutingUtil } from '../../../../utils/routing.util';
import { HotelBookingUtils } from '../../utils/hotel-booking.utils';
import { HotelDetailsService, HotelDetailsFullResponse } from '../../services/api/hotel-details.service';
import { TravelersService } from '../../services/api/travelers.service';
import { HotelSearchService } from '../../services/api/hotel-search.service';
import { BookingStateService } from '../../../flight-bookings/services/state/booking.state';
import { mapTripBookingTypeToServiceBookingFor } from '../../../../shared/utils/trip-booking-type.util';
import { Traveler } from '../../services/models/hotel-search.models';
import { RoomDetailsFullResponse, InsurancePlan, CancellationPolicy } from '../../services/models/hotel-details.models';
import { HotelBookingStateService } from '../../services/state/hotel-booking-state.service';
import type { HotelBookingState } from '../../services/models/hotel-booking-state.model';
import { createDefaultHotelBookingState } from '../../services/models/hotel-booking-state.model';
import {
  type TravelerFormItem,
  HotelTravelersDetailsRequest,
  mapApiTravelersResponseToFormItems,
  isTravelerDetailsResponseOk,
} from '../../services/models/hotel-travelers-details.model';
import { HotelSearchStore } from '../../services/state/hotel-search.store';
import { ToastNotificationService } from 'src/app/shared/services/toast-notification.service';

import {
  ViewState,
  BookingQueryParams,
  OtherServiceItem,
  DiscountInfo,
  CoverageItemDisplay,
  BookingAction,
  INITIAL_VIEW_STATE,
  DEFAULT_FALLBACK_FEES,
  DEFAULT_DISCOUNT_INFO,
} from './models/hotel-details-booking.models';

import {
  HOTEL_BOOKING_TRANSLATION_KEYS,
  UI_CONFIG,
  DEFAULTS,
  ARIA_LABELS,
  formatCoverageItem,
} from './constants/hotel-details-booking.constants';
import { HotelBookingCardDetailsPageComponent } from './components/hotel-booking-card-details-page/hotel-booking-card-details-page.component';
import { ImportantInfoHotelDetailsComponent } from './components/important-info-hotel-details/important-info-hotel-details.component';
import { CancellationHotelDrawerComponent } from './components/cansllation-hotel-drawer/cansllation-hotel-drawer.component';


@Component({
  selector: 'app-hotel-details-booking',
  standalone: true,
  imports: [
    CommonModule,
    TranslateModule,
    ReactiveFormsModule,
    RouterModule,
    BookingPageHeadComponent,
    FareSummaryComponent,
    HotelBookingCardDetailsPageComponent,
    ImportantInfoHotelDetailsComponent,
    DrawerComponent,
    CancellationHotelDrawerComponent,
    TravelarDetailsComponent,
  ],
  templateUrl: './hotel-details-booking.component.html',
  styleUrl: './hotel-details-booking.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HotelDetailsBookingComponent implements OnInit {


  private readonly route = inject(ActivatedRoute);
  private readonly fb = inject(FormBuilder);
  private readonly routingUtil = inject(RoutingUtil);
  private readonly hotelDetailsService = inject(HotelDetailsService);
  private readonly travelersService = inject(TravelersService);
  private readonly hotelSearchService = inject(HotelSearchService);
  private readonly bookingState = inject(BookingStateService);
  private readonly translate = inject(TranslateService);
  private readonly hotelBookingStateService = inject(HotelBookingStateService);
  private readonly hotelSearchStore = inject(HotelSearchStore);
  private readonly destroyRef = inject(DestroyRef);
  private readonly toastService = inject(ToastNotificationService);

 
  readonly travelersDetails = signal<TravelerFormItem[]>([]);

  readonly travelersDetailsLoading = signal<boolean>(false);

  readonly travelersDetailsError = signal<string | null>(null);

  readonly travelers = signal<Traveler[]>([]);

  readonly primaryTraveler = computed(() => this.travelers()[0] ?? null);

 
  readonly primaryTravelerName = computed(() => {
    const traveler = this.primaryTraveler();

    if (traveler?.name) {
      return traveler.name;
    }

    const travelerData = traveler?.data as
      | { first_name?: string; middle_name?: string; last_name?: string }
      | undefined;

    if (travelerData) {
      const fullName = [
        travelerData.first_name,
        travelerData.middle_name,
        travelerData.last_name,
      ]
        .filter(Boolean)
        .join(' ');

      if (fullName) {
        return fullName;
      }
    }

    return 'N/A';
  });


  readonly openUpdateNameDialog = signal(false);

  readonly openCancellationDrawer = signal(false);

  readonly selectedPackageIndex = signal<number>(0);

  readonly insuranceSelected = signal<boolean>(true);


  readonly translationKeys = HOTEL_BOOKING_TRANSLATION_KEYS;
  readonly ariaLabels = ARIA_LABELS;
  readonly uiConfig = UI_CONFIG;

 
  readonly roomForm: FormGroup = this.fb.group({
    roomName: [null, [Validators.required]],
  });


  private readonly langChange = toSignal(
    this.translate.onLangChange.pipe(startWith(null)),
    { initialValue: null },
  );


  private readonly loadData$ = this.route.params.pipe(
    switchMap((params) => {
      this.selectedPackageIndex.set(0);

      const bookingState = this.resolveBookingState(params);
      if (!bookingState) {
        this.routingUtil.navigate('hotels/list');
        return of(INITIAL_VIEW_STATE);
      }

      return this.fetchHotelAndRoomDetails(params, bookingState);
    }),
    startWith(INITIAL_VIEW_STATE),
  );

  private readonly state = toSignal(this.loadData$, {
    initialValue: INITIAL_VIEW_STATE,
  });

  private readonly routeParams = toSignal(this.route.params, {
    initialValue: this.route.snapshot.params,
  });

  readonly loading = computed(() => this.state()?.loading ?? true);

  readonly error = computed(() => this.state()?.error ?? null);

  readonly hotelDetails = computed(() => this.state()?.hotel ?? null);

  readonly roomDetails = computed(() => this.state()?.room ?? null);

  readonly currency = computed(
    () => this.roomDetails()?.pricing.currency ?? DEFAULTS.CURRENCY,
  );

  readonly roomNameDisplay = computed(() => this.roomDetails()?.room?.name ?? '');


  private readonly queryParams = computed<BookingQueryParams>(() => {
    const state = this.hotelBookingStateService.getState();
    const { checkInForApi, checkOutForApi } = HotelBookingUtils.ensureDatesForApi(
      state?.checkInDate ?? '',
      state?.checkOutDate ?? '',
    );
    const roomName = state?.roomName ?? DEFAULTS.ROOM_NAME;

    return { checkInForApi, checkOutForApi, roomName };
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

  readonly selectedPackage = computed(() => {
    const details = this.roomDetails();
    if (!details?.pricing?.packages?.length) return null;
    const packages = details.pricing.packages;
    return packages[this.selectedPackageIndex()] ?? packages[0];
  });


  readonly baseFare = computed<Record<string, number>>(() => {
    this.langChange();
    const selectedPkg = this.selectedPackage();
    const pricing = this.roomDetails()?.pricing;

    if (!selectedPkg) return {};

    const quantity = selectedPkg.totalPricing?.quantity
      ?? pricing?.quantity
      ?? this.hotelBookingStateService.getState()?.rooms
      ?? UI_CONFIG.DEFAULT_ROOMS;

    const nights = selectedPkg.totalPricing?.nights
      ?? pricing?.nights
      ?? UI_CONFIG.DEFAULT_NIGHTS;

    const basePrice = selectedPkg.totalPricing?.totalBasePrice
      ?? selectedPkg.basePricePerNight
      ?? 0;

    const label = this.translate.instant(this.translationKeys.ROOM_X_NIGHTS, {
      quantity,
      nights,
    });

    return { [label]: basePrice };
  });

  readonly otherServices = computed<OtherServiceItem[]>(() => {
    const selectedPkg = this.selectedPackage();
    if (!selectedPkg) return [];

    const fees = selectedPkg.totalPricing
      ? {
          taxesAndFees: selectedPkg.fees.taxesAndFees,
          platformFee: selectedPkg.fees.platformFee,
          insurance: selectedPkg.fees.insurance,
        }
      : (selectedPkg.fees ?? DEFAULT_FALLBACK_FEES);

    return [
      { name: this.translationKeys.INSURANCE, amount: fees.insurance },
      { name: this.translationKeys.TAXES_FEES, amount: fees.taxesAndFees },
      { name: this.translationKeys.PLATFORM_FEES, amount: fees.platformFee },
    ].filter((s) => s.amount > 0);
  });

  readonly discounts = computed<DiscountInfo>(() => DEFAULT_DISCOUNT_INFO);

  readonly totalCost = computed<number>(() => {
    const selectedPkg = this.selectedPackage();
    if (!selectedPkg) return 0;
    return selectedPkg.totalPricing?.grandTotal ?? selectedPkg.totalPerNight ?? 0;
  });

  readonly insurancePlan = computed<InsurancePlan | null>(() => {
    const plan = this.hotelDetails()?.hotel?.insurancePlan;
    return plan?.planName ? plan : null;
  });

  readonly insurancePrice = computed<number>(() => {
    const insurance = this.insurancePlan();
    const total = this.totalCost();

    if (!insurance || total === 0) return 0;

    return insurance.calculationType === 'percentage'
      ? (insurance.rate / 100) * total
      : insurance.rate;
  });

  readonly formattedCoverageItems = computed<CoverageItemDisplay[]>(() => {
    const insurance = this.insurancePlan();
    return insurance
      ? insurance.coverageItems.map(formatCoverageItem)
      : [];
  });

  readonly cancellationPolicy = computed<CancellationPolicy | null>(() => {
    const policy = this.hotelDetails()?.hotel?.cancellationPolicy;
    return policy?.policyName ? policy : null;
  });

  readonly checkInDateForCancellation = computed(() => this.queryParams().checkInForApi);

  readonly roomInclusions = computed<ReadonlyArray<string>>(() => {
    const pkg = this.selectedPackage();
    if (!pkg?.includes?.length) return [];
    return pkg.includes.filter((inc) => inc !== 'Room accommodation');
  });

  readonly modificationFeeDisplay = computed<string>(() =>
    this.cancellationPolicy()?.modificationPolicy.feeDisplay ?? DEFAULTS.ROOM_NAME
  );

  readonly showContent = computed<boolean>(() =>
    !this.loading() && !this.error() && this.roomDetails() !== null
  );

  readonly hasRoomIdError = computed<boolean>(() =>
    this.error()?.includes('Room ID') ?? false
  );


  ngOnInit(): void {
    this.loadTravelerDisplayName();
    this.loadTravelerDetails();
  }

  toggleInsurance(): void {
    this.insuranceSelected.update((v) => !v);
  }

  openUpdateName(): void {
    this.openUpdateNameDialog.set(true);
  }

  onSaveName(): void {
    if (this.roomForm.valid) {
      this.openUpdateNameDialog.set(false);
    }
  }

  /** Navigates back to the hotel listing page. */
  goBack(): void {
    this.routingUtil.navigate('hotels/list');
  }

  goBackToHotelDetails(): void {
    const hotelId = this.routeParams()['id'];
    const state = this.hotelBookingStateService.getState();

    if (!hotelId) {
      this.goBack();
      return;
    }

    const stateToPass = state
      ? { ...state, roomId: undefined, roomName: undefined }
      : undefined;

    this.routingUtil.navigate(`hotels/details/${hotelId}`, {
      state: stateToPass
        ? this.hotelBookingStateService.stateSnapshot(stateToPass)
        : undefined,
    });
  }

  /** Handles fare-summary actions (continue/book) and navigates to the booking completion page. */
  onFareAction(action: BookingAction): void {
    const hotelId = this.routeParams()['id'];
    const state = this.hotelBookingStateService.getState();

    if (!hotelId || !state) return;

    this.routingUtil.navigate(`hotels/complete-booking/${hotelId}`, {
      state: this.hotelBookingStateService.stateSnapshot(state),
    });
  }

  onCancellationDrawerChange(visible: boolean): void {
    this.openCancellationDrawer.set(visible);
  }

  openCancellationPolicy(): void {
    this.openCancellationDrawer.set(true);
  }

  /** Remove a traveler from the displayed list by id (client-side only). */
  onTravelerDelete(travelerId: number): void {
    this.travelersDetails.update((list) =>
      list.filter((t) => t.id !== travelerId)
    );
  }

  private resolveBookingState(params: Params): HotelBookingState | null {
    const navState = this.hotelBookingStateService.getState();
    const roomIdFromParams = params['room_id'] ? Number(params['room_id']) : null;
    const roomId = navState?.roomId ?? roomIdFromParams;

    if (!roomId) {
      return null;
    }

    if (navState) {
      return navState.roomId ? navState : { ...navState, roomId };
    }

    return { ...createDefaultHotelBookingState(), roomId };
  }

  private fetchHotelAndRoomDetails(
    params: Params,
    state: HotelBookingState,
  ): Observable<ViewState> {
    const hotelId = params['id'];
    const roomId = state.roomId;

    if (!hotelId || !roomId) {
      return of({
        loading: false,
        error: this.translate.instant(this.translationKeys.ERROR_LOAD_DETAILS),
        hotel: null,
        room: null,
      });
    }

    const { checkInForApi, checkOutForApi } = HotelBookingUtils.ensureDatesForApi(
      state.checkInDate,
      state.checkOutDate,
    );

    const searchPayload = this.hotelSearchStore.buildDetailsRequestPayload({
      check_in_date: checkInForApi,
      check_out_date: checkOutForApi,
      adults: state.adults,
      children: state.children,
      rooms: state.rooms,
    });

    const hotelDetails$ = this.hotelDetailsService
      .getHotelDetails({
        hotel_id: Number(hotelId),
        ...searchPayload,
      })
      .pipe(
        retry({ count: 2, delay: 1000 }),
        catchError(() => of(null)),
      );

    const roomDetails$ = this.hotelDetailsService
      .getRoomDetails({
        hotel_id: Number(hotelId),
        room_id: Number(roomId),
        ...searchPayload,
      })
      .pipe(
        retry({ count: 2, delay: 1000 }),
        catchError(() => of(null)),
      );

    return forkJoin({ hotel: hotelDetails$, room: roomDetails$ }).pipe(
      map(({ hotel, room }) => ({
        loading: false,
        error: !hotel && !room ? this.translate.instant(this.translationKeys.ERROR_LOAD_DETAILS) : null,
        hotel,
        room,
      })),
    );
  }


  private loadTravelerDisplayName(): void {
    this.hotelSearchService
      .getTravelers(
        this.bookingState.corporateId(),
        mapTripBookingTypeToServiceBookingFor(this.bookingState.bookingType()),
      )
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        catchError(() => of(null)),
      )
      .subscribe((response) => {
        if (response?.data && Array.isArray(response.data)) {
          this.travelers.set(response.data);
        }
      });
  }


  private loadTravelerDetails(): void {
    const travelerIds = this.hotelSearchStore.travelerIds();

    if (!travelerIds?.length) {
      this.travelersDetails.set([]);
      return;
    }

    const payload: HotelTravelersDetailsRequest = {
      traveler_ids: travelerIds.map((id) => ({ type: 'user' as const, id: Number(id) })),
    };

    this.travelersDetailsLoading.set(true);
    this.travelersDetailsError.set(null);

    this.travelersService
      .getTravelersDetails(payload)
      .pipe(
        retry({ count: 2, delay: 1000 }),
        takeUntilDestroyed(this.destroyRef),
        catchError((err) => {
          this.travelersDetailsLoading.set(false);
          const errorMessage = err?.message ?? this.translate.instant(this.translationKeys.ERROR_LOAD_TRAVELERS);
          this.travelersDetailsError.set(errorMessage);
          this.travelersDetails.set([]);
          return of(null);
        }),
      )
      .subscribe((res) => {
        this.travelersDetailsLoading.set(false);

        if (res && isTravelerDetailsResponseOk(res) && res.data?.travelers) {
          this.travelersDetails.set(mapApiTravelersResponseToFormItems(res));
          this.travelersDetailsError.set(null);
        } else {
          const errorMessage = res?.message
            ?? (res === null ? this.translate.instant(this.translationKeys.ERROR_LOAD_TRAVELERS) : 'No traveler data');
          this.travelersDetailsError.set(errorMessage);
          this.travelersDetails.set([]);
        }
      });
  }
}
