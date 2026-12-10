import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { catchError, EMPTY, finalize } from 'rxjs';
import {
  BookingPageHeadComponent,
  BookingDetail,
} from 'src/app/shared/components/booking-page-head/booking-page-head.component';
import { BookingSummaryCardComponent } from 'src/app/feature/booking-trip/shared/business/booking-summary-card/booking-summary-card.component';
import { LineDetailsCardComponent } from 'src/app/shared/components/cards/line-details-card/line-details-card.component';
import { FareSummaryComponent } from 'src/app/feature/booking-trip/shared/business/fare-summary/fare-summary.component';
import { StepConformationMultiServiceCardComponent } from 'src/app/feature/booking-trip/shared/business/step-confirmation-multi-service-card/step-conformation-multi-service-card.component';
import { BookingSuccessModalComponent } from 'src/app/feature/booking-trip/shared/business/booking-success-modal/booking-success-modal.component';
import { BookingService } from 'src/app/feature/booking-trip/pages/flight-bookings/services/booking.service';
import { RoutingUtil } from 'src/app/feature/booking-trip/utils/routing.util';
import {
  VisaBookingStateService,
  VisaBookingsService,
  VisaDetailsFacade,
  VisaDocumentsStore,
  VisaSearchFacade,
  VisaSearchStore,
} from '../../services';
import { mapFarePreviewToSummary } from '../../utils/visa-search.utils';
import { buildVisaBookingRequest } from '../../utils/visa-booking.utils';

@Component({
  selector: 'app-review-booking',
  standalone: true,
  imports: [
    CommonModule,
    TranslateModule,
    BookingPageHeadComponent,
    BookingSummaryCardComponent,
    LineDetailsCardComponent,
    FareSummaryComponent,
    // StepConformationMultiServiceCardComponent,
    BookingSuccessModalComponent,
  ],
  templateUrl: './review-booking.component.html',
  styleUrl: './review-booking.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ReviewBookingComponent implements OnInit {
  private readonly routingUtil = inject(RoutingUtil);
  private readonly route = inject(ActivatedRoute);
  private readonly detailsFacade = inject(VisaDetailsFacade);
  private readonly searchStore = inject(VisaSearchStore);
  private readonly searchFacade = inject(VisaSearchFacade);
  private readonly bookingStateService = inject(VisaBookingStateService);
  private readonly documentsStore = inject(VisaDocumentsStore);
  private readonly bookingsService = inject(VisaBookingsService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly translate = inject(TranslateService);
  private readonly toastr = inject(ToastrService);
  readonly bookingService = inject(BookingService);

  readonly isHolding = signal(false);

  readonly destinationId = computed(() => {
    const id = this.route.snapshot.paramMap.get('id');
    return id ? parseInt(id, 10) : 0;
  });

  readonly destination = this.detailsFacade.destination;
  readonly farePreview = this.detailsFacade.farePreview;
  readonly fareLoading = this.detailsFacade.fareLoading;

  readonly bookingDetails = computed<BookingDetail[]>(() => [
    { key: 'Trip Date', value: this.searchStore.departureDate() || '' },
    {
      key: 'Trip ID',
      value: this.destination()?.id ? `#${this.destination()?.id}` : '',
    },
    { key: 'Trip Type', value: this.searchStore.bookingFor() },
    {
      key: 'Trip Name',
      value:
        this.bookingStateService.getState()?.tripName ||
        this.destination()?.name ||
        '',
    },
  ]);

  readonly visaSummaryHotelData = computed(() => {
    const destination = this.destination();
    const isInPolicy = !!this.farePreview()?.is_in_policy;
    return {
      name: destination?.name || '',
      location: destination?.name || '',
      checkIn: this.searchStore.departureDate() || '',
      checkOut: this.searchStore.returnDate() || '',
      policy: 'Non-Refundable',
      isInPolicy,
      policyStatus: isInPolicy ? 'In Policy' : 'Out of Policy',
      image: destination?.flag_url || '',
    };
  });

  readonly travelerNames = computed(() => {
    const fromState = this.bookingStateService
      .getState()
      ?.travelers?.map((traveler) => traveler.name)
      .filter((name): name is string => !!name)
      .join(', ');
    if (fromState) return fromState;
    return (this.farePreview()?.policy?.travelers ?? [])
      .map((traveler) => traveler.user_name)
      .join(', ');
  });

  readonly fareSummary = computed(() =>
    mapFarePreviewToSummary(this.farePreview(), this.searchStore.effectiveAdults()),
  );

  /** Absolute path back to the visa search tab after a successful hold. */
  readonly holdRedirectPath = computed(() => this.routingUtil.buildRoute('visa'));

  ngOnInit(): void {
    const id = this.destinationId();
    if (!id || !this.searchStore.hasValidSearch()) {
      this.routingUtil.navigate('visas/list');
      return;
    }

    if (!this.documentsStore.allUploaded()) {
      this.routingUtil.navigate(`visas/complete-booking/${id}`);
      return;
    }

    if (!this.detailsFacade.destinationDetails()) {
      this.detailsFacade.loadDestination(id);
    }
  }

  onFareAction(
    action: 'continue' | 'book' | 'submit_approval' | 'processing_hold',
  ): void {
    if (action === 'processing_hold') {
      this.handleProcessingHold();
      return;
    }

    if (action === 'continue') {
      const destination = this.destination();
      if (!destination) return;
      const previous = this.bookingStateService.getState();
      const state = this.bookingStateService.stateSnapshot({
        destinationId: destination.id,
        locationId: destination.location_id,
        visaPlanId: this.detailsFacade.selectedPlanId(),
        departureDate: this.searchStore.departureDate() || '',
        returnDate: this.searchStore.returnDate(),
        visaType: this.searchStore.visaType() || destination.visa_type || undefined,
        entryType: this.searchStore.entryType(),
        tripName: previous?.tripName || destination.name,
        travelers: previous?.travelers,
      });
      this.routingUtil.navigate(`visas/payment-booking/${destination.id}`, { state });
    }
  }

  backToHome(): void {
    this.routingUtil.navigate('visa');
  }

  onBookingSummaryEditClick(): void {
    this.routingUtil.navigate('visas/list');
  }

  private handleProcessingHold(): void {
    const destination = this.destination();
    const planId = this.detailsFacade.selectedPlanId();
    if (!destination || planId == null) return;

    const request = buildVisaBookingRequest({
      searchStore: this.searchStore,
      documentsStore: this.documentsStore,
      bookingState: this.bookingStateService.getState(),
      destinationId: destination.id,
      locationId: destination.location_id,
      visaPlanId: planId,
      bookingStatus: 'hold',
    });

    if (!request) {
      this.toastr.error(
        this.translate.instant('VISA_BOOKING.DOCUMENTS_REQUIRED'),
        '',
        { timeOut: 4000 },
      );
      this.routingUtil.navigate(`visas/complete-booking/${destination.id}`);
      return;
    }

    this.isHolding.set(true);
    this.bookingsService
      .createBooking(request)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.isHolding.set(false)),
        catchError(() => EMPTY),
      )
      .subscribe((response) => {
        if (!response?.success && response?.success !== undefined) {
          this.showBookingError(response?.message);
          return;
        }

        this.bookingService.openBookingModal({
          title: 'VISA_BOOKING.HOLD_SUCCESS_TITLE',
          subtitle: 'VISA_BOOKING.HOLD_SUCCESS_SUBTITLE',
          description: 'VISA_BOOKING.HOLD_SUCCESS_DESC',
          icon: 'assets/icons/rihgt.svg',
        });
      });
  }

  onHoldModalClose(): void {
    this.clearVisaSession();
    this.bookingService.closeModal();
  }

  /** Clears in-memory documents, details, and search session after a successful hold. */
  private clearVisaSession(): void {
    this.documentsStore.reset();
    this.detailsFacade.reset();
    this.searchStore.reset();
    this.searchFacade.reset();
  }

  private showBookingError(message?: string): void {
    const errorMsg =
      message?.trim() ||
      this.translate.instant('VISA_BOOKING.BOOKING_FAILED');
    this.toastr.error(errorMsg, '', { timeOut: 5000 });
  }
}
