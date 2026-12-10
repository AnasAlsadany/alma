import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { combineLatest, filter, finalize, map, switchMap, take } from 'rxjs';
import { CancellationRequestGroundPopupComponent } from '../../bookings/ground-service/components/cancellation-request-ground-popup/cancellation-request-ground-popup.component';
import { BookingDetailsService } from '../../my-trips-feature/services/api/booking-details.service';
import { BookingInvoiceDownloadService } from '../../my-trips-feature/services/api/booking-invoice-download.service';

import {
  BookingDetail,
  BookingPageHeadComponent,
} from '../../../shared/components/booking-page-head/booking-page-head.component';
import {
  BaseFare,
  FarsCardDetailsComponent,
} from '../../../shared/components/cards/fars-card-details/fars-card-details.component';
import type { CabCardData } from '../../booking-trip/shared/business/cab-compleate-card/cab-compleate-card.component';
import type { BookingCardData } from '../../booking-trip/shared/business/booking-summary-card/booking-summary-card.component';
import type { ViewPnrFlightData } from 'src/app/feature/bookings/import-pnr-feature/mock/view-pnr.mock';
import type {
  BookingDetailsCruiseView,
  BookingDetailsHotelView,
  BookingDetailsPageState,
  BookingDetailsTrainView,
} from '../models/booking-details.models';
import {
  isCabBookingDetails,
  isCruiseBookingDetails,
  isExcursionBookingDetails,
  isHolidayBookingDetails,
  isHotelBookingDetails,
  isInsuranceBookingDetails,
  isTrainBookingDetails,
  isVisaBookingDetails,
} from '../models/booking-details.models';
import { AuthService } from '../../Auth/auth.service';
import { ProfileService } from '../../profile/profile.service';
import { AllBookingApiService } from '../services/allbooking-api.service';
import type { PrimaryTraveller } from '../../../shared/components/cards/ground-service-details-card/ground-service-details-card.model';
import {
  asBookingViewModel,
  buildAdditionalInfoItemsForService,
  buildAdditionalTravellerItemsForService,
  buildBookingDetailItemsForService,
  buildCompanyBillingItemsForService,
  isApiBookedBookingStatus,
  isApiCancelledBookingStatus,
  isApiDraftBookingStatus,
  isGroundBookingServiceType,
  mapBookingDetailsApiToPageState,
  mapTableServiceToApiServiceType,
  normalizeApiBookingStatus,
  parseBaseFare,
  parseFareSummary,
  resolveCabServiceSubtype,
  resolveDraftActionLabel,
  resolveFareCurrency,
  resolveUserRole,
  toDisplayValue,
} from '../utils/booking-details';
import {
  DEFAULT_SERVICE_TYPE,
  FARE_SUMMARY_TITLE_KEYS,
  LOAD_ERROR_MESSAGE,
  SERVICE_TYPES,
} from '../constants/booking-details.constants';
import type {
  BookingDetailsCancelledRefundView,
  BookingDetailsFareCardViewModel,
  BookingDetailsViewModel,
} from '../models/booking-details.view-model';
import { resolveBookingStatusClass } from '../utils/allbooking-shared';
import { BookingDetailsSummarySectionComponent } from './components/booking-details-summary-section/booking-details-summary-section.component';
import { BookingDetailsInfoSectionComponent } from './components/booking-details-info-section/booking-details-info-section.component';

interface BookingRouteParams {
  readonly tripId: string;
  readonly serviceType: string;
}

@Component({
  selector: 'app-booking-details',
  standalone: true,
  imports: [
    CommonModule,
    TranslateModule,
    BookingPageHeadComponent,
    FarsCardDetailsComponent,
    BookingDetailsSummarySectionComponent,
    BookingDetailsInfoSectionComponent,
    CancellationRequestGroundPopupComponent,
  ],
  templateUrl: './booking-details.component.html',
  styleUrl: './booking-details.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BookingDetailsComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly translate = inject(TranslateService);
  private readonly authService = inject(AuthService);
  private readonly profileService = inject(ProfileService);
  private readonly allBookingApi = inject(AllBookingApiService);
  private readonly bookingDetailsService = inject(BookingDetailsService);
  private readonly bookingInvoiceDownload = inject(BookingInvoiceDownloadService);
  private readonly destroyRef = inject(DestroyRef);

  readonly showCancelConfirmPopup = signal(false);
  readonly cancelSubmitting = signal(false);
  readonly cancelError = signal<string | null>(null);
  readonly invoiceDownloading = signal(false);

  readonly bookingData = signal<BookingDetailsViewModel>({});
  readonly flightSegments = signal<ViewPnrFlightData[]>([]);
  readonly hotelSummary = signal<BookingDetailsHotelView | null>(null);
  readonly cabSummary = signal<CabCardData | null>(null);
  readonly trainSummary = signal<BookingDetailsTrainView | null>(null);
  readonly cruiseSummary = signal<BookingDetailsCruiseView | null>(null);
  readonly holidaySummary = signal<BookingCardData | null>(null);
  readonly visaSummary = signal<BookingCardData | null>(null);
  readonly insuranceSummary = signal<BookingCardData | null>(null);
  readonly excursionSummary = signal<BookingCardData | null>(null);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly isAdmin = signal(false);
  readonly isCorporate = signal(false);
  readonly tripName = signal('');
  readonly status = signal('');
  readonly rawStatus = signal('');
  readonly action = signal('');
  readonly serviceType = signal<string>(DEFAULT_SERVICE_TYPE);

  readonly isDraft = computed(() => isApiDraftBookingStatus(this.rawStatus()));
  readonly isBooked = computed(() => isApiBookedBookingStatus(this.rawStatus()));
  readonly isCancelled = computed(() =>
    isApiCancelledBookingStatus(this.rawStatus()),
  );
  readonly statusBadgeClass = computed(() =>
    resolveBookingStatusClass(this.rawStatus()),
  );
  readonly isFlightService = computed(
    () => this.serviceType() === SERVICE_TYPES.FLIGHT,
  );
  readonly isFlightDraft = computed(() => this.isFlightService() && this.isDraft());
  readonly isHotelService = computed(() => isHotelBookingDetails(this.serviceType()));
  readonly isCabService = computed(() => isCabBookingDetails(this.serviceType()));
  readonly isTrainService = computed(() => isTrainBookingDetails(this.serviceType()));
  readonly isCruiseService = computed(() => isCruiseBookingDetails(this.serviceType()));
  readonly isHolidayService = computed(() => isHolidayBookingDetails(this.serviceType()));
  readonly isVisaService = computed(() => isVisaBookingDetails(this.serviceType()));
  readonly isInsuranceService = computed(() =>
    isInsuranceBookingDetails(this.serviceType()),
  );
  readonly isExcursionService = computed(() =>
    isExcursionBookingDetails(this.serviceType()),
  );
  readonly isGroundBookingService = computed(() =>
    isGroundBookingServiceType(this.serviceType()),
  );
  readonly cabServiceSubtype = computed(() =>
    resolveCabServiceSubtype(this.bookingData()),
  );
  readonly fallbackServiceType = computed(() =>
    toDisplayValue(this.bookingData().service),
  );
  readonly draftTravelerName = computed(() =>
    toDisplayValue(this.bookingData().traveler_name),
  );

  readonly bookingDetailsHead = computed((): BookingDetail[] => {
    const booking = this.bookingData();
    return [
      { key: 'BOOKING_ON_BEHALF', value: toDisplayValue(booking.requestedBy) },
      { key: 'TRIP_DATE', value: toDisplayValue(booking.trip_date) },
      { key: 'TRIP_ID', value: toDisplayValue(booking.trip_id) },
      { key: 'TRIP_TYPE', value: toDisplayValue(booking.trip_type) },
    ];
  });

  readonly cancelledRefundInfo = computed((): BookingDetailsCancelledRefundView | null => {
    if (!this.isCancelled()) {
      return null;
    }

    const booking = this.bookingData();
    return {
      refundAmount: `${toDisplayValue(booking.refundAmount)} SAR`,
      cancelledOn: toDisplayValue(booking.cancelledOn),
    };
  });

  readonly primaryTraveller = computed((): PrimaryTraveller | undefined => {
    const booking = this.bookingData();
    const primary = booking._primaryTraveller;

    if (primary?.name) {
      return { name: primary.name, role: primary.role ?? '' };
    }

    const name = toDisplayValue(booking.traveler_name);
    const role = toDisplayValue(booking.role);

    if (!name) {
      return undefined;
    }

    return { name, role: role || '' };
  });

  readonly seatsAndMealLine = computed(() =>
    toDisplayValue(this.bookingData()._seatsAndMealLine),
  );

  readonly additionalTravellerItems = computed(() =>
    buildAdditionalTravellerItemsForService(
      this.isGroundBookingService(),
      this.bookingData(),
    ),
  );

  readonly bookingDetailItems = computed(() =>
    buildBookingDetailItemsForService(
      this.isGroundBookingService(),
      this.bookingData(),
    ),
  );

  readonly companyBillingItems = computed(() =>
    buildCompanyBillingItemsForService(
      this.isGroundBookingService(),
      this.bookingData(),
    ),
  );

  readonly additionalInfoItems = computed(() =>
    buildAdditionalInfoItemsForService(
      this.isGroundBookingService(),
      this.bookingData(),
    ),
  );

  readonly fareSummary = computed(() => parseFareSummary(this.bookingData()));

  readonly baseFare = computed((): BaseFare => parseBaseFare(this.fareSummary()));

  readonly bookingStatusKey = computed(() =>
    normalizeApiBookingStatus(this.rawStatus() || this.status()),
  );

  readonly isBookingUpcoming = computed(() => Boolean(this.bookingData().is_upcoming));

  /** Pending, or completed + upcoming only. */
  readonly showCancelRequest = computed(() => {
    const statusKey = this.bookingStatusKey();
    if (statusKey === 'cancelled') {
      return false;
    }
    if (statusKey === 'pending') {
      return true;
    }
    return statusKey === 'completed' && this.isBookingUpcoming();
  });

  /** Download on completed only; hidden for pending and cancelled. */
  readonly showFareActionButtons = computed(() => {
    const statusKey = this.bookingStatusKey();
    if (statusKey === 'cancelled' || statusKey === 'pending') {
      return false;
    }
    return statusKey === 'completed';
  });

  readonly primaryFareButtonKey = computed(() => {
    const statusKey = this.bookingStatusKey();
    if (statusKey === 'upcoming' || (statusKey === 'completed' && this.isBookingUpcoming())) {
      return 'MY_TRIPS.DETAILS.DOWNLOAD_TICKET';
    }
    return 'MY_TRIPS.DETAILS.DOWNLOAD_INVOICE';
  });

  readonly fareCardViewModel = computed((): BookingDetailsFareCardViewModel | null => {
    const summary = this.fareSummary();
    if (!summary) {
      return null;
    }

    const booking = this.bookingData();
    const isGround = this.isGroundBookingService();

    return {
      titleKey: isGround
        ? FARE_SUMMARY_TITLE_KEYS.GROUND
        : FARE_SUMMARY_TITLE_KEYS.FLIGHT,
      groundService: isGround,
      bookings: booking.bookings ?? [],
      baseFare: this.baseFare(),
      otherServices: summary.otherServices ?? [],
      totalTaxes: summary.taxesAndFees ?? 0,
      platformFees: summary.platformFees ?? 0,
      discounts: summary.discounts,
      totalCost: summary.total ?? 0,
      currency: resolveFareCurrency(summary.currency),
    };
  });

  constructor() {
    this.initializeUserRole();
    this.loadBookingFromRoute();
  }

  onActionClick(): void {
    // Preserved from AllbookingDetailsComponent
  }

  onDownloadTicket(): void {
    const tripId = this.bookingData().trip_id;
    const serviceType = this.serviceType().toLowerCase();

    if (!tripId) {
      return;
    }

    if (serviceType === SERVICE_TYPES.FLIGHT) {
      const url = this.router.serializeUrl(
        this.router.createUrlTree(['/alma/booking-trip/flights/e-ticket', tripId]),
      );
      window.open(url, '_blank');
      return;
    }

    if (serviceType === SERVICE_TYPES.TRAIN) {
      const url = this.router.serializeUrl(
        this.router.createUrlTree(['/view-train-invoice', tripId]),
      );
      window.open(url, '_blank');
      return;
    }

    this.onDownloadInvoice();
  }

  onDownloadInvoice(): void {
    const booking = this.bookingData();
    const tripId = booking.trip_id;
    const serviceType = this.serviceType()?.trim();
    if (!tripId || !serviceType || this.invoiceDownloading()) {
      return;
    }

    this.invoiceDownloading.set(true);
    this.bookingInvoiceDownload
      .download({
        tripId,
        serviceType,
      })
      .pipe(
        take(1),
        finalize(() => this.invoiceDownloading.set(false)),
      )
      .subscribe();
  }

  onPrimaryFareAction(): void {
    const statusKey = this.bookingStatusKey();
    if (statusKey === 'upcoming' || (statusKey === 'completed' && this.isBookingUpcoming())) {
      this.onDownloadTicket();
      return;
    }

    this.onDownloadInvoice();
  }

  onCancelRequest(): void {
    this.cancelError.set(null);
    this.showCancelConfirmPopup.set(true);
  }

  onCancelPopupDismiss(): void {
    this.showCancelConfirmPopup.set(false);
  }

  onCancelPopupConfirm(): void {
    const tripId = this.route.snapshot.paramMap.get('id') ?? '';
    const serviceType = this.serviceType();

    if (!tripId || !serviceType || this.cancelSubmitting()) {
      return;
    }

    this.cancelSubmitting.set(true);
    this.cancelError.set(null);

    this.bookingDetailsService
      .cancelBooking(tripId, serviceType)
      .pipe(finalize(() => this.cancelSubmitting.set(false)))
      .subscribe({
        next: () => {
          this.showCancelConfirmPopup.set(false);
          this.reloadCurrentBooking();
        },
        error: () => {
          this.cancelError.set('MY_TRIPS.DETAILS.ERROR_CANCELLING');
        },
      });
  }

  private reloadCurrentBooking(): void {
    const tripId = this.route.snapshot.paramMap.get('id') ?? '';
    const serviceType = this.serviceType();

    if (!tripId) {
      return;
    }

    this.beginLoading(serviceType);
    this.allBookingApi
      .getBookingDetails({ trip_id: tripId, service_type: serviceType })
      .subscribe({
        next: (response) => {
          this.loading.set(false);

          if (!response?.success || !response.data) {
            this.handleLoadFailure();
            return;
          }

          this.applyPageState(mapBookingDetailsApiToPageState(response));
        },
        error: () => {
          this.handleLoadFailure();
        },
      });
  }

  private initializeUserRole(): void {
    const user = this.authService.getCurrentUser();
    this.applyUserRole(user);

    if (!user) {
      this.profileService
        .getProfile()
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
          next: (response) => {
            this.applyUserRole(response.user ?? response);
          },
        });
    }
  }

  private applyUserRole(user: { role?: string } | null | undefined): void {
    const roleState = resolveUserRole(user);
    this.isAdmin.set(roleState.isAdmin);
    this.isCorporate.set(roleState.isCorporate);
  }

  private loadBookingFromRoute(): void {
    combineLatest({
      params: this.route.paramMap,
      query: this.route.queryParamMap,
    })
      .pipe(
        map(({ params, query }) => this.parseRouteParams(params, query)),
        filter(({ tripId }) => tripId.length > 0),
        switchMap(({ tripId, serviceType }) => {
          this.beginLoading(serviceType);
          return this.allBookingApi.getBookingDetails({
            trip_id: tripId,
            service_type: serviceType,
          });
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (response) => {
          this.loading.set(false);

          if (!response?.success || !response.data) {
            this.handleLoadFailure();
            return;
          }

          this.applyPageState(mapBookingDetailsApiToPageState(response));
        },
        error: () => {
          this.handleLoadFailure();
        },
      });
  }

  private parseRouteParams(
    params: { get(name: string): string | null },
    query: { get(name: string): string | null },
  ): BookingRouteParams {
    return {
      tripId: params.get('id') ?? '',
      serviceType:
        query.get('service_type') ??
        mapTableServiceToApiServiceType(query.get('service') ?? '') ??
        DEFAULT_SERVICE_TYPE,
    };
  }

  private beginLoading(serviceType: string): void {
    this.loading.set(true);
    this.error.set(null);
    this.serviceType.set(serviceType);
  }

  private handleLoadFailure(): void {
    this.loading.set(false);
    this.error.set(LOAD_ERROR_MESSAGE);
    this.clearSummaries();
  }

  private applyPageState(pageState: BookingDetailsPageState): void {
    this.bookingData.set(asBookingViewModel(pageState.bookingData));
    this.flightSegments.set(pageState.flightSegments);
    this.hotelSummary.set(pageState.hotelSummary);
    this.cabSummary.set(pageState.cabSummary);
    this.trainSummary.set(pageState.trainSummary);
    this.cruiseSummary.set(pageState.cruiseSummary);
    this.holidaySummary.set(pageState.holidaySummary ?? null);
    this.visaSummary.set(pageState.visaSummary ?? null);
    this.insuranceSummary.set(pageState.insuranceSummary ?? null);
    this.excursionSummary.set(pageState.excursionSummary ?? null);
    this.serviceType.set(pageState.serviceType);

    const viewModel = asBookingViewModel(pageState.bookingData);

    this.tripName.set(toDisplayValue(viewModel.trip_name));
    this.rawStatus.set(toDisplayValue(viewModel.raw_status ?? viewModel.status));
    this.status.set(toDisplayValue(viewModel.status));
    this.action.set(
      resolveDraftActionLabel(
        this.rawStatus(),
        this.translate.instant('DELETE_TRIP'),
      ),
    );
  }

  private clearSummaries(): void {
    this.bookingData.set({});
    this.flightSegments.set([]);
    this.hotelSummary.set(null);
    this.cabSummary.set(null);
    this.trainSummary.set(null);
    this.cruiseSummary.set(null);
    this.holidaySummary.set(null);
    this.visaSummary.set(null);
    this.insuranceSummary.set(null);
    this.excursionSummary.set(null);
  }

}
