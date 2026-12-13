import { Component, computed, DestroyRef, inject, model, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { filter, finalize, map, take } from 'rxjs';
import { BookingPageHeadComponent } from 'src/app/shared/components/booking-page-head/booking-page-head.component';
import { GroundServiceDetailsCardComponent } from 'src/app/shared/components/cards/ground-service-details-card/ground-service-details-card.component';
import { PersonalTipDetailsCardComponent } from 'src/app/feature/booking-trip/pages/flight-bookings/pages/step-trip-details/personal-tip-details-card/personal-tip-details-card.component';
import { HotelGroundServiceCardComponent } from 'src/app/feature/bookings/ground-service/hotel-ground-service-feature/hotel-ground-details/components/hotel-ground-service-card/hotel-ground-service-card.component';
import { CabCompleateCardComponent } from 'src/app/feature/booking-trip/shared/business/cab-compleate-card/cab-compleate-card.component';
import { TrainGroundServiceCardComponent } from 'src/app/feature/bookings/ground-service/train-ground-service-feature/train-ground-details/components/train-ground-service-card/train-ground-service-card.component';
import { CruiseGroundServiceCardComponent } from 'src/app/feature/bookings/ground-service/cruise-ground-service-feature/cruise-ground-details/components/cruise-ground-service-card/cruise-ground-service-card.component';
import { BookingSummaryCardComponent } from 'src/app/feature/booking-trip/shared/business/booking-summary-card/booking-summary-card.component';
import { EsimSummaryCardComponent } from 'src/app/feature/booking-trip/pages/esim-booking/shared/components/esim-summary-card/esim-summary-card.component';
import { FarsCardDetailsComponent } from 'src/app/shared/components/cards/fars-card-details/fars-card-details.component';
import { CancellationRequestGroundPopupComponent } from 'src/app/feature/bookings/ground-service/components/cancellation-request-ground-popup/cancellation-request-ground-popup.component';
import type { PrimaryTraveller } from 'src/app/shared/components/cards/ground-service-details-card/ground-service-details-card.model';
import type { BaseFare } from 'src/app/shared/components/cards/fars-card-details/fars-card-details.component';
import { BookingDetailsService } from '../services/api/booking-details.service';
import { BookingInvoiceDownloadService } from '../services/api/booking-invoice-download.service';
import { BookingDetailsStore } from '../services/store/booking-details.store';
import type { MyTripDetailsViewModel } from '../services/model/booking-details-ui.model';
import type { TripBookingData } from '../mock/my-trip-booking.mock';
import { getStatusKey } from '../services/utils/shared/mytrips-format.util';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-my-trips-details',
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
    CancellationRequestGroundPopupComponent,
  ],
  templateUrl: './my-trips-details.component.html',
  styleUrl: './my-trips-details.component.css',
})
export class MyTripsDetailsComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly bookingDetailsService = inject(BookingDetailsService);
  private readonly bookingInvoiceDownload = inject(BookingInvoiceDownloadService);
  readonly store = inject(BookingDetailsStore);

  readonly showViewRequestDrawer = model<boolean>(false);
  readonly showCancelConfirmPopup = signal(false);
  readonly cancelSubmitting = signal(false);
  readonly cancelError = signal<string | null>(null);
  readonly invoiceDownloading = signal(false);

  readonly pageTitleKey = computed(() =>
    this.store.changeMode() ? 'MY_TRIPS.BOOKING.BOOKING_DETAILS' : 'MY_TRIPS.DETAILS.TICKET_DETAILS',
  );

  readonly loadingMessageKey = computed(() =>
    this.store.changeMode() ? 'MY_TRIPS.BOOKING.LOADING' : 'MY_TRIPS.DETAILS.LOADING',
  );

  readonly emptyMessageKey = computed(() =>
    this.store.changeMode() ? 'MY_TRIPS.BOOKING.NO_DETAILS' : 'MY_TRIPS.DETAILS.NO_DETAILS',
  );

  readonly bookingDetailsHead = computed((): { key: string; value: string }[] => {
    const d = this.store.details();
    if (!d) {
      return [];
    }
    return [
      { key: 'TRIP_DATE', value: d.tripDate },
      { key: 'TRIP_ID', value: d.tripId },
      { key: 'TRIP_TYPE', value: d.tripType },
    ];
  });

  readonly primaryTraveller = computed((): PrimaryTraveller | undefined => {
    const first = this.store.details()?.travellers[0];
    if (!first?.role) {
      return undefined;
    }
    return { name: first.name, role: first.role, avatarUrl: first.avatarUrl };
  });

  readonly travellerItems = computed((): { label: string; value: string | number | null }[] => {
    const travellers = this.store.details()?.travellers ?? [];
    const start = this.primaryTraveller() ? 1 : 0;
    return travellers.slice(start).map((t) => ({ label: t.label, value: t.name }));
  });

  readonly bookingDetailItems = computed((): { label: string; value: string | number | null }[] => {
    return (this.store.details()?.bookingDetails ?? []).map((d) => ({
      label: d.label,
      value: d.value,
    }));
  });

  readonly companyBillingItems = computed((): { label: string; value: string | number | null }[] => {
    return (this.store.details()?.companyBillingDetails ?? []).map((d) => ({
      label: d.label,
      value: d.value,
    }));
  });

  readonly additionalInfoItems = computed((): { label: string; value: string | number | null }[] => {
    return (this.store.details()?.additionalInfo ?? []).map((d) => ({
      label: d.label,
      value: d.value,
    }));
  });

  readonly baseFare = computed((): BaseFare => {
    const d = this.store.details();
    if (!d) {
      return {};
    }

    if (this.store.changeMode()) {
      const fs = d.fareSummary;
      const fare: BaseFare = { flight: fs.baseFareFlight ?? fs.baseFareAdult ?? 0 };
      if (fs.baseFareRoom) {
        fare['room'] = fs.baseFareRoom;
      }
      return fare;
    }

    return { adult: d.fareSummary.baseFareAdult ?? d.fareSummary.baseFareFlight ?? 0 };
  });

  readonly fareSummaryCommon = computed(() => this.store.details()?.fareSummary ?? null);

  readonly fareTitleKey = computed(() => {
    const serviceType = this.store.details()?.serviceType;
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

  readonly bookingActions = computed(() => {
    const d = this.store.details();
    return d && this.store.changeMode() ? d.actions : null;
  });

  readonly cancelledRefundInfo = computed(() => this.store.details()?.cancelledRefund ?? null);

  /** Pending bookings, or completed trips still upcoming (e.g. confirmed hotel before check-in). */
  readonly showCancelRequest = computed(() => {
    if (this.store.changeMode()) {
      return true;
    }

    const d = this.store.details();
    if (!d) {
      return false;
    }

    const statusKey = getStatusKey(d.status);
    if (statusKey === 'pending') {
      return true;
    }


    return statusKey === 'completed' && d.is_upcoming === true || statusKey === 'upcoming';
  });

  readonly showFareActionButtons = computed(() => {
    const statusKey = getStatusKey(this.store.details()?.status);
    if (statusKey === 'pending' || statusKey === 'cancelled') {
      return false;
    }
    return statusKey === 'completed' || statusKey === 'upcoming';
  });

  readonly primaryFareButtonKey = computed(() => {
    if (this.store.changeMode()) {
      return 'MY_TRIPS.BOOKING.MODIFY_REQUEST';
    }
    const d = this.store.details();
    const statusKey = getStatusKey(d?.status);
    if (statusKey === 'upcoming' || (statusKey === 'completed' && d?.is_upcoming)) {
      if (
        d?.serviceType === 'visa' ||
        d?.serviceType === 'insurance' ||
        d?.serviceType === 'esim' ||
        d?.serviceType === 'excursion'
      ) {
        return 'MY_TRIPS.DETAILS.DOWNLOAD_INVOICE';
      }
      return 'MY_TRIPS.DETAILS.DOWNLOAD_TICKET';
    }
    return 'MY_TRIPS.DETAILS.DOWNLOAD_INVOICE';
  });

  readonly viewRequestTrip = computed((): TripBookingData | null => {
    const d = this.store.details();
    const flight = d?.flights?.[0] ?? d?.flight;

    if (!flight || !d?.actions) {
      return null;
    }

    return this.toTripBookingData(d, flight);
  });

  ngOnInit(): void {
    this.route.queryParamMap
      .pipe(
        map((query) => query.get('trip_id') ?? ''),
        filter((bookingId) => bookingId.length > 0),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((bookingId) => {
        if (!this.store.restoreNavigationContext(bookingId)) {
          this.router.navigate(['..'], { relativeTo: this.route });
          return;
        }

        this.store.loadDetails(bookingId);
      });
  }

  onDownloadTicket(): void {
    const d = this.store.details();
    const bookingId = d?.bookingId || d?.tripId;
    const serviceType = this.store.serviceType()?.toLowerCase() ?? '';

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
    const d = this.store.details();
    const serviceType = this.store.serviceType()?.trim();
    const bookingId = d?.bookingId || d?.tripId;
    if (!bookingId || !serviceType || this.invoiceDownloading()) {
      return;
    }

    this.invoiceDownloading.set(true);
    this.bookingInvoiceDownload
      .download({
        tripId: bookingId,
        invoiceId: d.invoiceId,
        serviceType,
      })
      .pipe(
        take(1),
        finalize(() => this.invoiceDownloading.set(false)),
      )
      .subscribe();
  }

  onPrimaryFareAction(): void {
    if (this.store.changeMode()) {
      this.onModifyRequest();
      return;
    }

    const d = this.store.details();
    const statusKey = getStatusKey(d?.status);
    if (statusKey === 'upcoming' || (statusKey === 'completed' && d?.is_upcoming)) {
      this.onDownloadTicket();
      return;
    }

    this.onDownloadInvoice();
  }

  onModifyRequest(): void {
    const bookingId = this.route.snapshot.queryParamMap.get('trip_id');

    if (bookingId) {
      this.router.navigate(['details/modify'], {
        relativeTo: this.route.parent ?? this.route,
        queryParams: { trip_id: bookingId },
      });
    }
  }

  onViewRequest(): void {
    this.showViewRequestDrawer.set(true);
  }

  onCancelRequest(): void {
    this.cancelError.set(null);
    this.showCancelConfirmPopup.set(true);
  }

  onCancelPopupDismiss(): void {
    this.showCancelConfirmPopup.set(false);
  }

  onCancelPopupConfirm(): void {
    const bookingId = this.route.snapshot.queryParamMap.get('trip_id');
    const serviceType = this.store.serviceType();

    if (!bookingId || !serviceType || this.cancelSubmitting()) {
      return;
    }

    this.cancelSubmitting.set(true);
    this.cancelError.set(null);

    this.bookingDetailsService
      .cancelBooking(bookingId, serviceType)
      .pipe(
        finalize(() => this.cancelSubmitting.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: () => {
          this.showCancelConfirmPopup.set(false);
          this.store.loadDetails(bookingId);
        },
        error: () => {
          this.cancelError.set('MY_TRIPS.DETAILS.ERROR_CANCELLING');
        },
      });
  }

  onBack(): void {
    this.store.clearNavigationContext();
    this.router.navigate(['..'], { relativeTo: this.route });
  }

  private toTripBookingData(
    d: MyTripDetailsViewModel,
    flight: NonNullable<MyTripDetailsViewModel['flight']>,
  ): TripBookingData {
    return {
      tripDate: d.tripDate,
      tripId: d.tripId,
      tripType: d.tripType,
      tripName: d.tripName,
      status: d.status,
      flight,
      hotel: d.hotel,
      cancelledRefund: d.cancelledRefund,
      travellers: d.travellers,
      bookingDetails: d.bookingDetails,
      companyBillingDetails: d.companyBillingDetails,
      additionalInfo: d.additionalInfo,
      fareSummary: {
        baseFareFlight: d.fareSummary.baseFareFlight ?? d.fareSummary.baseFareAdult ?? 0,
        baseFareRoom: d.fareSummary.baseFareRoom,
        otherServices: d.fareSummary.otherServices,
        taxesAndFees: d.fareSummary.taxesAndFees,
        platformFees: d.fareSummary.platformFees,
        discounts: d.fareSummary.discounts,
        totalFare: d.fareSummary.totalFare,
        currency: d.fareSummary.currency,
      },
      actions: d.actions ?? {
        canModify: false,
        canViewRequest: false,
        canCancelRequest: false,
      },
    };
  }
}
