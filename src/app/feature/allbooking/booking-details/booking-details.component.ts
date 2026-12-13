import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  model,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { combineLatest, filter, finalize, map, switchMap, take } from 'rxjs';

import { BookingDetailsService } from '../../my-trips-feature/services/api/booking-details.service';
import { BookingInvoiceDownloadService } from '../../my-trips-feature/services/api/booking-invoice-download.service';
import { mapBookingDetails } from '../../my-trips-feature/services/utils/mapper/details/booking-details.mapper';
import type { MyTripDetailsViewModel } from '../../my-trips-feature/services/model/booking-details-ui.model';
import type { TripBookingData } from '../../my-trips-feature/mock/my-trip-booking.mock';
import { MyTripsViewRequestComponent } from '../../my-trips-feature/my-trips-details/my-trips-view-request/my-trips-view-request.component';
import { getStatusKey } from '../../my-trips-feature/services/utils/shared/mytrips-format.util';
import {
  BookingDetail,
  BookingPageHeadComponent,
} from '../../../shared/components/booking-page-head/booking-page-head.component';
import { GroundServiceDetailsCardComponent } from '../../../shared/components/cards/ground-service-details-card/ground-service-details-card.component';
import type { PrimaryTraveller } from '../../../shared/components/cards/ground-service-details-card/ground-service-details-card.model';
import { PersonalTipDetailsCardComponent } from '../../booking-trip/pages/flight-bookings/pages/step-trip-details/personal-tip-details-card/personal-tip-details-card.component';
import { HotelGroundServiceCardComponent } from '../../bookings/ground-service/hotel-ground-service-feature/hotel-ground-details/components/hotel-ground-service-card/hotel-ground-service-card.component';
import { CabCompleateCardComponent } from '../../booking-trip/shared/business/cab-compleate-card/cab-compleate-card.component';
import { TrainGroundServiceCardComponent } from '../../bookings/ground-service/train-ground-service-feature/train-ground-details/components/train-ground-service-card/train-ground-service-card.component';
import { CruiseGroundServiceCardComponent } from '../../bookings/ground-service/cruise-ground-service-feature/cruise-ground-details/components/cruise-ground-service-card/cruise-ground-service-card.component';
import { BookingSummaryCardComponent } from '../../booking-trip/shared/business/booking-summary-card/booking-summary-card.component';
import { EsimSummaryCardComponent } from '../../booking-trip/pages/esim-booking/shared/components/esim-summary-card/esim-summary-card.component';
import {
  BaseFare,
  FarsCardDetailsComponent,
} from '../../../shared/components/cards/fars-card-details/fars-card-details.component';
import { DEFAULT_SERVICE_TYPE } from '../constants/booking-details.constants';
import { mapTableServiceToApiServiceType } from '../utils/booking-details';

interface BookingRouteParams {
  readonly tripId: string;
  readonly serviceType: string;
}

@Component({
  selector: 'app-booking-details',
  standalone: true,
  imports: [
    TranslateModule,
    BookingPageHeadComponent,
    GroundServiceDetailsCardComponent,
    PersonalTipDetailsCardComponent,
    HotelGroundServiceCardComponent,
    CabCompleateCardComponent,
    TrainGroundServiceCardComponent,
    CruiseGroundServiceCardComponent,
    BookingSummaryCardComponent,
    EsimSummaryCardComponent,
    FarsCardDetailsComponent,
    MyTripsViewRequestComponent,
  ],
  templateUrl: './booking-details.component.html',
  styleUrl: './booking-details.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BookingDetailsComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly bookingDetailsService = inject(BookingDetailsService);
  private readonly bookingInvoiceDownload = inject(BookingInvoiceDownloadService);
  private readonly destroyRef = inject(DestroyRef);

  readonly details = signal<MyTripDetailsViewModel | null>(null);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly serviceType = signal<string>(DEFAULT_SERVICE_TYPE);
  readonly showViewRequest = model(false);
  readonly invoiceDownloading = signal(false);

  readonly bookingDetailsHead = computed((): BookingDetail[] => {
    const details = this.details();
    if (!details) {
      return [];
    }

    return [
      { key: 'TRIP_DATE', value: details.tripDate },
      { key: 'TRIP_ID', value: details.tripId },
      { key: 'TRIP_TYPE', value: details.tripType },
    ];
  });

  readonly primaryTraveller = computed((): PrimaryTraveller | undefined => {
    const first = this.details()?.travellers[0];
    if (!first?.role) {
      return undefined;
    }

    return { name: first.name, role: first.role, avatarUrl: first.avatarUrl };
  });

  readonly travellerItems = computed(
    (): { label: string; value: string | number | null }[] => {
      const travellers = this.details()?.travellers ?? [];
      const start = this.primaryTraveller() ? 1 : 0;
      return travellers.slice(start).map((traveller) => ({
        label: traveller.label,
        value: traveller.name,
      }));
    },
  );

  readonly bookingDetailItems = computed(
    (): { label: string; value: string | number | null }[] => {
      return (this.details()?.bookingDetails ?? []).map((item) => ({
        label: item.label,
        value: item.value,
      }));
    },
  );

  readonly companyBillingItems = computed(
    (): { label: string; value: string | number | null }[] => {
      return (this.details()?.companyBillingDetails ?? []).map((item) => ({
        label: item.label,
        value: item.value,
      }));
    },
  );

  readonly additionalInfoItems = computed(
    (): { label: string; value: string | number | null }[] => {
      return (this.details()?.additionalInfo ?? []).map((item) => ({
        label: item.label,
        value: item.value,
      }));
    },
  );

  readonly baseFare = computed((): BaseFare => {
    const details = this.details();
    if (!details) {
      return {};
    }

    return {
      adult:
        details.fareSummary.baseFareAdult ?? details.fareSummary.baseFareFlight ?? 0,
    };
  });

  readonly fareSummaryCommon = computed(() => this.details()?.fareSummary ?? null);

  readonly fareTitleKey = computed(() => {
    const serviceType = this.details()?.serviceType;
    if (serviceType === 'visa') {
      return 'VISAS_BOOKING.E_VISA';
    }
    if (serviceType === 'insurance') {
      return 'INSURANCE_DETAILS.INSURANCE_SUMMARY';
    }
    if (serviceType === 'esim') {
      return 'ESIM_BOOKING.ESIM_SUMMARY';
    }
    if (serviceType === 'excursion') {
      return 'HOTEL_BOOKING.EXCURSION_SUMMARY';
    }
    return 'FARE_SUMMARY';
  });

  readonly isBooked = computed(() => {
    const statusKey = getStatusKey(this.details()?.status);
    return statusKey === 'completed' || statusKey === 'booked' || statusKey === 'confirmed';
  });

  readonly cancelledRefundInfo = computed(() => {
    const details = this.details();
    const statusKey = getStatusKey(details?.status);
    if (!details || (statusKey !== 'cancelled' && statusKey !== 'canceled')) {
      return null;
    }

    return details.cancelledRefund ?? null;
  });

  readonly showViewRequestLink = computed(() =>
    this.isPendingOrInProcess(this.details()?.status),
  );

  readonly viewRequestTrip = computed((): TripBookingData | null => {
    const details = this.details();
    if (!details) {
      return null;
    }

    return this.toTripBookingData(details);
  });

  readonly showFareActionButtons = computed(() =>
    this.canDownloadForStatus(this.details()?.status),
  );

  readonly primaryFareButtonKey = computed(() => {
    const details = this.details();
    const statusKey = this.normalizeStatusKey(details?.status);

    if (
      statusKey === 'pending' ||
      statusKey === 'in_progress' ||
      statusKey === 'cancelled'
    ) {
      return 'MY_TRIPS.DETAILS.DOWNLOAD_INVOICE';
    }

    if (
      statusKey === 'upcoming' ||
      ((statusKey === 'completed' || statusKey === 'booked' || statusKey === 'confirmed') &&
        details?.is_upcoming)
    ) {
      if (
        details?.serviceType === 'visa' ||
        details?.serviceType === 'insurance' ||
        details?.serviceType === 'esim' ||
        details?.serviceType === 'excursion'
      ) {
        return 'MY_TRIPS.DETAILS.DOWNLOAD_INVOICE';
      }
      return 'MY_TRIPS.DETAILS.DOWNLOAD_TICKET';
    }

    return 'MY_TRIPS.DETAILS.DOWNLOAD_INVOICE';
  });

  constructor() {
    this.loadBookingFromRoute();
  }

  onDownloadTicket(): void {
    const details = this.details();
    const bookingId = details?.bookingId || details?.tripId;
    const serviceType = this.serviceType().toLowerCase();

    if (!bookingId) {
      return;
    }

    if (serviceType === 'flight') {
      const url = this.router.serializeUrl(
        this.router.createUrlTree(['/alma/booking-trip/flights/e-ticket', bookingId]),
      );
      window.open(url, '_blank');
      return;
    }

    if (serviceType === 'train') {
      const url = this.router.serializeUrl(
        this.router.createUrlTree(['/view-train-invoice', bookingId]),
      );
      window.open(url, '_blank');
      return;
    }

    this.onDownloadInvoice();
  }

  onDownloadInvoice(): void {
    const details = this.details();
    const bookingId = details?.bookingId || details?.tripId;
    const serviceType = this.serviceType()?.trim();

    if (!bookingId || !serviceType || this.invoiceDownloading()) {
      return;
    }

    this.invoiceDownloading.set(true);
    this.bookingInvoiceDownload
      .download({
        tripId: bookingId,
        invoiceId: details.invoiceId,
        serviceType,
      })
      .pipe(
        take(1),
        finalize(() => this.invoiceDownloading.set(false)),
      )
      .subscribe();
  }

  onPrimaryFareAction(): void {
    const details = this.details();
    const statusKey = this.normalizeStatusKey(details?.status);

    if (
      statusKey === 'pending' ||
      statusKey === 'in_progress' ||
      statusKey === 'cancelled'
    ) {
      this.onDownloadInvoice();
      return;
    }

    if (
      statusKey === 'upcoming' ||
      ((statusKey === 'completed' || statusKey === 'booked' || statusKey === 'confirmed') &&
        details?.is_upcoming)
    ) {
      this.onDownloadTicket();
      return;
    }

    this.onDownloadInvoice();
  }

  private canDownloadForStatus(status: string | undefined): boolean {
    const statusKey = this.normalizeStatusKey(status);
    return (
      statusKey === 'pending' ||
      statusKey === 'in_progress' ||
      statusKey === 'completed' ||
      statusKey === 'booked' ||
      statusKey === 'confirmed' ||
      statusKey === 'upcoming' ||
      statusKey === 'cancelled'
    );
  }

  onViewRequest(): void {
    if (!this.showViewRequestLink()) {
      return;
    }

    this.showViewRequest.set(true);
  }

  private toTripBookingData(details: MyTripDetailsViewModel): TripBookingData {
    return {
      tripDate: details.tripDate,
      tripId: details.tripId,
      tripType: details.tripType,
      tripName: details.tripName,
      status: details.status,
      flight: details.flights?.[0] ?? details.flight,
      hotel: details.hotel,
      cancelledRefund: details.cancelledRefund,
      travellers: details.travellers,
      bookingDetails: details.bookingDetails,
      companyBillingDetails: details.companyBillingDetails,
      additionalInfo: details.additionalInfo,
      fareSummary: {
        baseFareFlight:
          details.fareSummary.baseFareFlight ?? details.fareSummary.baseFareAdult ?? 0,
        baseFareRoom: details.fareSummary.baseFareRoom,
        otherServices: details.fareSummary.otherServices,
        taxesAndFees: details.fareSummary.taxesAndFees,
        platformFees: details.fareSummary.platformFees,
        discounts: details.fareSummary.discounts,
        totalFare: details.fareSummary.totalFare,
        currency: details.fareSummary.currency,
      },
      actions: details.actions ?? {
        canModify: false,
        canViewRequest: false,
        canCancelRequest: false,
      },
    };
  }

  private isPendingOrInProcess(status: string | undefined): boolean {
    const statusKey = this.normalizeStatusKey(status);
    return (
      statusKey === 'pending' ||
      statusKey === 'in_progress' ||
      statusKey === 'inprogress' ||
      statusKey === 'in_process' ||
      statusKey === 'inprocess'
    );
  }

  private normalizeStatusKey(status: string | undefined): string {
    return getStatusKey(status).replace(/[\s-]+/g, '_');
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
          return this.bookingDetailsService.getDetails(tripId, serviceType);
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (response) => {
          this.loading.set(false);

          if (!response) {
            this.handleLoadFailure();
            return;
          }

          this.details.set(mapBookingDetails(response));
          this.error.set(null);
        },
        error: () => {
          this.handleLoadFailure();
        },
      });
  }

  private loadDetails(tripId: string, serviceType: string): void {
    this.beginLoading(serviceType);

    this.bookingDetailsService
      .getDetails(tripId, serviceType)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (response) => {
          this.loading.set(false);

          if (!response) {
            this.handleLoadFailure();
            return;
          }

          this.details.set(mapBookingDetails(response));
          this.error.set(null);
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
    const rawServiceType =
      query.get('service_type') ?? query.get('service') ?? DEFAULT_SERVICE_TYPE;

    return {
      tripId: params.get('id') ?? '',
      serviceType: mapTableServiceToApiServiceType(rawServiceType) || DEFAULT_SERVICE_TYPE,
    };
  }

  private beginLoading(serviceType: string): void {
    this.loading.set(true);
    this.error.set(null);
    this.serviceType.set(serviceType);
    this.details.set(null);
    this.showViewRequest.set(false);
  }

  private handleLoadFailure(): void {
    this.loading.set(false);
    this.error.set('MY_TRIPS.DETAILS.ERROR_LOADING');
    this.details.set(null);
  }
}
