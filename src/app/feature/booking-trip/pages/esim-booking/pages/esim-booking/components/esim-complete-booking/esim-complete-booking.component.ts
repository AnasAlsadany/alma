import { ChangeDetectionStrategy, Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { BookingPageHeadComponent } from 'src/app/shared/components/booking-page-head/booking-page-head.component';
import { FareSummaryComponent } from 'src/app/feature/booking-trip/shared/business/fare-summary/fare-summary.component';
import {
  LineDetailsCardComponent,
} from 'src/app/shared/components/cards/line-details-card/line-details-card.component';
import {
  BookingSuccessModalComponent,
} from 'src/app/feature/booking-trip/shared/business/booking-success-modal/booking-success-modal.component';
import { EsimSummaryCardComponent } from '../../../../shared/components/esim-summary-card/esim-summary-card.component';
import { ActivatedRoute } from '@angular/router';
import { RoutingUtil } from 'src/app/feature/booking-trip/utils/routing.util';
import { EsimBookingStateService } from '../../../../shared/state/esim-booking-state.service';
import { createEsimBookingDetails, mapEsimBookingFor } from '../../../../shared/utils/esim-booking.util';
import { buildEsimCreateBookingRequest } from '../../../../shared/utils/esim-create-booking.util';
import { EsimBookingsApiService } from '../../../../shared/api/esim-bookings-api.service';
import { buildEsimFareSummary } from '../../../../shared/utils/esim-fare-summary.util';
import { BookingStateService } from '../../../../../../pages/flight-bookings/services/state/booking.state';
import { EsimCheckoutHydrationService } from '../../../../shared/services/esim-checkout-hydration.service';
import { Destination, EsimBookingFor } from '../../../../shared/models/esim-catalog.model';
import { resolveEsimCreatePaymentMethod } from '../../../../shared/utils/esim-payment.util';

@Component({
  selector: 'app-esim-complete-booking',
  standalone: true,
  imports: [
    TranslateModule,
    BookingPageHeadComponent,
    FareSummaryComponent,
    LineDetailsCardComponent,
    EsimSummaryCardComponent,
    BookingSuccessModalComponent,
  ],
  templateUrl: './esim-complete-booking.component.html',
  styleUrl: './esim-complete-booking.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EsimCompleteBookingComponent implements OnInit {
  readonly stateService = inject(EsimBookingStateService);
  private readonly routingUtil = inject(RoutingUtil);
  private readonly route = inject(ActivatedRoute);
  private readonly bookingsApi = inject(EsimBookingsApiService);
  private readonly bookingState = inject(BookingStateService);
  private readonly hydration = inject(EsimCheckoutHydrationService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly translate = inject(TranslateService);

  readonly isCreating = signal(false);
  readonly isHydrating = signal(true);

  readonly travelerDetails = this.stateService.travelerDetails;

  readonly bookingFor = computed<EsimBookingFor>(
    () =>
      this.stateService.searchContext()?.booking_for ??
      mapEsimBookingFor(this.bookingState.bookingType()),
  );

  readonly tripName = computed(() => {
    const destinationName =
      this.stateService.searchResult()?.destination?.name ??
      this.stateService.selectedDestination()?.name ??
      this.bookingState.tripName() ??
      '';
    const trimmed = destinationName.trim();
    if (!trimmed) {
      return '';
    }
    return /trip$/i.test(trimmed) ? trimmed : `${trimmed} Trip`;
  });

  readonly bookingDetails = computed(() => {
    const planId =
      this.stateService.selectedApiPlan()?.id ??
      Number(this.route.snapshot.paramMap.get('id'));
    return createEsimBookingDetails({
      tripDate: this.stateService.searchContext()?.trip_date,
      tripType: this.bookingFor(),
      tripName: this.tripName(),
      tripId: Number.isFinite(planId) && planId > 0 ? planId : null,
    });
  });

  readonly fareSummary = computed(() =>
    buildEsimFareSummary(this.stateService.farePreview()),
  );
  readonly baseFare = computed(() => this.fareSummary().baseFare);
  readonly otherServices = computed(() => this.fareSummary().otherServices);
  readonly discounts = computed(() => this.fareSummary().discounts);
  readonly totalCost = computed(() => this.fareSummary().totalCost);
  readonly travelerDisplayName = this.stateService.apiTravelerDisplayName;

  readonly summaryDestination = computed<Destination | null>(
    () =>
      this.stateService.searchResult()?.destination ??
      this.stateService.selectedDestination() ??
      this.stateService.selectedApiProduct()?.destination ??
      null,
  );

  readonly bookingTravelers = computed(() =>
    this.stateService.resolveBookingTravelers(),
  );

  readonly actionsDisabled = computed<boolean>(
    () =>
      this.isHydrating() ||
      !this.bookingTravelers().length ||
      !this.stateService.farePreview(),
  );

  readonly fareGateError = computed<string | null>(() => {
    if (this.isHydrating()) {
      return null;
    }
    if (!this.bookingTravelers().length) {
      return this.translate.instant(
        'ESIM_BOOKING.SELECT_AT_LEAST_ONE_TRAVELER',
      );
    }
    if (!this.stateService.farePreview()) {
      return this.translate.instant('ESIM_BOOKING.FARE_NOT_AVAILABLE');
    }
    return null;
  });

  ngOnInit(): void {
    const planId = Number(this.route.snapshot.paramMap.get('id'));
    this.hydration
      .hydrate(planId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((result) => {
        this.isHydrating.set(false);
        if (result === 'redirect-list' || result === 'error') {
          this.routingUtil.navigate('esim/list');
          return;
        }
        if (result === 'redirect-details') {
          if (Number.isFinite(planId) && planId > 0) {
            this.routingUtil.navigate(`esim/details-booking/${planId}`);
          } else {
            this.routingUtil.navigate('esim/list');
          }
        }
      });
  }

  onFareAction(
    action: 'continue' | 'book' | 'submit_approval' | 'processing_hold',
  ): void {
    if (this.actionsDisabled()) return;
    if (action === 'continue') {
      const id = this.route.snapshot.paramMap.get('id') ?? '';
      this.routingUtil.navigate(`esim/review-booking-payment/${id}`);
    } else if (action === 'processing_hold') {
      this.submitHold();
    }
  }

  private submitHold(): void {
    if (this.isCreating()) return;

    const planId =
      Number(this.route.snapshot.paramMap.get('id')) ||
      this.stateService.selectedApiPlan()?.id ||
      0;
    const context = this.stateService.searchContext();
    const travelers = this.stateService.resolveBookingTravelers();
    if (!planId || !travelers.length) return;

    const bookingFor = this.bookingFor();
    const paymentMethod = resolveEsimCreatePaymentMethod({
      bookingFor,
      useAmazonPay: false,
      paymentOptions: null,
    });
    if (!paymentMethod) {
      return;
    }

    const request = buildEsimCreateBookingRequest({
      bookingFor,
      planId,
      travelers,
      hold: true,
      paymentMethod,
      tripDate: context?.trip_date,
    });

    this.isCreating.set(true);
    this.bookingsApi
      .createBooking(request)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (booking) => {
          this.isCreating.set(false);
          if (!booking) {
            return;
          }
          this.stateService.setLastCreatedBooking(booking);
          this.stateService.openSuccessModal({
            title: 'ESIM_BOOKING.PROCESSING_HOLD_TITLE',
            icon: '/assets/icons/rihgt.svg',
            subtitle: 'ESIM_BOOKING.HOLD_REQUEST_SENT',
            description: 'ESIM_BOOKING.HOLD_REQUEST_DESC',
          });
        },
        error: () => {
          this.isCreating.set(false);
        },
      });
  }

  onTravelerEdit(): void {
    const planId =
      this.route.snapshot.paramMap.get('id') ||
      this.stateService.selectedApiPlan()?.id;
    if (planId) {
      this.routingUtil.navigate(`esim/details-booking/${planId}`);
      return;
    }
    this.routingUtil.navigate('esim/list');
  }

  onSummaryEdit(): void {
    const productId = this.stateService.selectedApiProduct()?.id;
    if (productId) {
      this.routingUtil.navigate(`esim/details/${productId}`);
      return;
    }
    this.routingUtil.navigate('esim/list');
  }

  onAddMoreServices(): void {
    this.routingUtil.navigate('');
  }

  backToHome(): void {
    this.routingUtil.navigate('esim');
  }

  readonly ordersRedirectPath = this.routingUtil.buildRoute('esim');
}
