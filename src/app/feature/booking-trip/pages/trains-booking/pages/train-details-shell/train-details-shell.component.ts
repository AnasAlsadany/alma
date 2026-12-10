import {
  Component,
  computed,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { RouterOutlet, Router, ActivatedRoute } from '@angular/router';

import { FareSummaryComponent } from '../../../../shared/business/fare-summary/fare-summary.component';
import { BookingSuccessModalComponent } from '../../../../shared/business/booking-success-modal/booking-success-modal.component';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';

import { TrainBookingFacade } from '../../services/state/train-booking.facade';
import { TrainsSearchFacade } from '../../services/state/trains-search.facade';
import { TrainBookingState } from '../../services/state/train-booking.state';
import { TrainBookingRequest, TrainSearchCriteria, TrainSearchTraveler } from '../../services/models/train.model';
import { RoutingUtil } from '../../../../utils/routing.util';
import { BookingStateService } from '../../../flight-bookings/services/state/booking.state';
import { parseSearchTravelersFromQueryParams } from '../../../../utils/helpers/search-travelers.util';
import { DialogComponent } from '../../../../shared/ui/dialog/dialog.component';
import { TrainReviewDetailsDialogComponent } from '../../components/train-review-details-dialog/train-review-details-dialog.component';

@Component({
  selector: 'app-train-details-shell',
  standalone: true,
  imports: [
    RouterOutlet,
    FareSummaryComponent,
    BookingSuccessModalComponent,
    TranslateModule,
    DialogComponent,
    TrainReviewDetailsDialogComponent,
  ],
  template: `
    <div class="row g-4">
      <div class="col-12 col-lg-9">
        <router-outlet></router-outlet>
      </div>

      <div class="col-12 col-lg-3">
        <div class="sticky-wrapper">
          <app-fare-summary
            [currentStep]="currentStep()"
            [requiresApproval]="requiresApproval()"
            [bookingType]="'train'"
            [currency]="fareSummary().currency"
            [baseFare]="fareSummary().baseFare"
            [otherServices]="fareSummary().lineItems"
            [discounts]="{ percentage: 0, amount: 0 }"
            [totalCost]="fareSummary().total"
            [isLoading]="isSubmitting()"
            [isBookDisabled]="isTrainBookDisabled()"
            (action)="onFareAction($event)"
          ></app-fare-summary>
        </div>
      </div>
    </div>

    <!-- Book Now success -->
    <app-booking-success-modal
      [open]="bookNowModalOpen()"
      [title]="'FLIGHT_BOOKING.BOOKING_COMPLETED'"
      [icon]="'/assets/icons/rihgt.svg'"
      [subtitle]="'FLIGHT_BOOKING.BOOKING_SUCCESSFULLY_COMPLETED'"
      [description]="'FLIGHT_BOOKING.BOOKING_CONFIRMED_DESC'"
      [okExternalUrl]="pendingAmazonPayUrl()"
      (close)="onBookNowModalClose()">
    </app-booking-success-modal>

    <!-- Processing Hold success -->
    <app-booking-success-modal
      [open]="processHoldModalOpen()"
      [title]="'ESIM_BOOKING.PROCESSING_HOLD_TITLE'"
      [icon]="'/assets/icons/rihgt.svg'"
      [subtitle]="'ESIM_BOOKING.PROCESSING_HOLD_SUBTITLE'"
      [description]="'ESIM_BOOKING.PROCESSING_HOLD_DESCRIPTION'"
      (close)="onProcessHoldModalClose()">
    </app-booking-success-modal>

    <!-- Submit Approval success -->
    <app-booking-success-modal
      [open]="approvalModalOpen()"
      [title]="'FLIGHT_BOOKING.TRIP_REQUEST'"
      [icon]="'/assets/icons/rihgt.svg'"
      [subtitle]="'FLIGHT_BOOKING.APPROVAL_SUBMITTED_SUBTITLE'"
      [description]="'FLIGHT_BOOKING.APPROVAL_SUBMITTED_DESC'"
      (close)="onApprovalModalClose()">
    </app-booking-success-modal>

    <app-dialog
      [open]="isOpenReviewDetails()"
      (close)="isOpenReviewDetails.set(false)"
      [width]="'590px'">
      <app-train-review-details-dialog
        [travelerId]="firstTravelerId()"
        [travelerType]="firstTravelerType()"
        (closeDialog)="isOpenReviewDetails.set(false)"
        (continue)="onReviewDetailsContinue()"
      />
    </app-dialog>
  `,
  styles: [
    `
      .sticky-wrapper {
        position: sticky;
        top: 30px;
        width: 100%;
      }
    `,
  ],
})
export class TrainDetailsShellComponent implements OnInit {
  private readonly trainBookingFacade = inject(TrainBookingFacade);
  private readonly trainBookingState = inject(TrainBookingState);
  private readonly trainsSearchFacade = inject(TrainsSearchFacade);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly routingUtil = inject(RoutingUtil);
  /** Same value as home-search `bookingType` (persisted in `BookingStateService`). */
  private readonly bookingState = inject(BookingStateService);
  private readonly toastr = inject(ToastrService);
  private readonly translate = inject(TranslateService);

  readonly currentStep = this.trainBookingFacade.currentStep;
  readonly fareSummary = this.trainBookingFacade.fareSummary;
  readonly isSubmitting = this.trainBookingFacade.isSubmitting;
  readonly requiresApproval = this.trainBookingFacade.requiresApproval;

  readonly bookNowModalOpen = signal(false);
  readonly processHoldModalOpen = signal(false);
  readonly approvalModalOpen = signal(false);
  readonly isOpenReviewDetails = signal(false);
  private readonly pendingBookingId = signal<number | null>(null);
  /** Amazon Pay redirect_url returned for Personal bookings; opened on modal OK. */
  readonly pendingAmazonPayUrl = signal<string | null>(null);

  readonly firstTravelerId = computed(() => this.resolveFirstTravelerId());
  readonly firstTravelerType = computed((): 'user' | 'family_member' =>
    this.resolveFirstTravelerType(),
  );

  readonly isTrainBookDisabled = computed(
    () =>
      this.trainBookingFacade.currentStep() === 4 &&
      (!this.trainBookingFacade.canSubmitTrainPayment() ||
        !this.trainBookingFacade.isBillingValid()),
  );

  ngOnInit(): void {
    this.restoreCriteriaFromQueryParamsIfNeeded();
    this.loadTrainFromRoute(this.resolveTrainIdFromRoute());
    this.route.paramMap.subscribe(() => {
      this.loadTrainFromRoute(this.resolveTrainIdFromRoute());
    });
    this.trainBookingFacade.setCurrentStep(1);
  }

  /** After refresh, URL query params may be the only copy of search criteria. */
  private restoreCriteriaFromQueryParamsIfNeeded(): void {
    if (this.trainsSearchFacade.criteria()?.departure_date) {
      return;
    }
    const params = this.route.snapshot.queryParams;
    if (!params['departure_date'] && !params['from_city_id']) {
      return;
    }
    const travelers = parseSearchTravelersFromQueryParams(
      params as Record<string, unknown>,
    );
    const criteria: TrainSearchCriteria = {
      search_type: (params['search_type'] as TrainSearchCriteria['search_type']) || 'one_way',
      from_city_id: params['from_city_id'] ? Number(params['from_city_id']) : null,
      to_city_id: params['to_city_id'] ? Number(params['to_city_id']) : null,
      departure_date: params['departure_date'] || new Date().toISOString().split('T')[0],
      return_date: params['return_date'] || undefined,
      class: params['class'] || 'economy',
      booking_for: travelers[0]?.traveler_id,
      travelers: travelers.length ? travelers : undefined,
    };
    if (params['segments']) {
      try {
        criteria.segments = JSON.parse(params['segments']);
      } catch {
        /* ignore invalid segments */
      }
    }
    this.trainsSearchFacade.setCriteria(criteria);
  }

  private resolveTrainIdFromRoute(): number | null {
    let current: ActivatedRoute | null = this.route;
    while (current) {
      const idParam = current.snapshot.paramMap.get('id');
      if (idParam) {
        const trainId = Number(idParam);
        if (!Number.isNaN(trainId) && trainId > 0) {
          return trainId;
        }
      }
      current = current.parent;
    }
    return null;
  }

  private loadTrainFromRoute(trainId: number | null): void {
    if (trainId == null) {
      return;
    }
    this.trainBookingFacade.setSelectedTrainId(trainId);
    this.trainBookingFacade.loadTripDetails(trainId);
  }

  onFareAction(action: 'continue' | 'book' | 'submit_approval' | 'processing_hold'): void {
    const step = this.trainBookingFacade.currentStep();

    if (action === 'continue') {
      if (step === 1) {
        this.isOpenReviewDetails.set(true);
      } else if (step === 2) {
        this.router.navigate(['confirmation'], { relativeTo: this.route });
      } else if (step === 3) {
        this.router.navigate(['payment'], { relativeTo: this.route });
      }
    } else if (action === 'processing_hold') {
      this.submitBooking({ processingHold: true, forApproval: false });
    } else if (action === 'book') {
      this.submitBooking({ processingHold: false, forApproval: false });
    } else if (action === 'submit_approval') {
      this.submitBooking({ processingHold: false, forApproval: true });
    }
  }

  onBookNowModalClose(): void {
    this.bookNowModalOpen.set(false);
    const bookingId = this.pendingBookingId();
    const hadAmazonRedirect = this.pendingAmazonPayUrl() != null;
    this.pendingBookingId.set(null);
    this.pendingAmazonPayUrl.set(null);
    this.trainBookingState.clearBookingSessionForNewSearch();
    // Amazon Pay opened its checkout in a new tab; skip the e-ticket tab.
    if (!hadAmazonRedirect && bookingId != null && Number.isFinite(bookingId) && bookingId > 0) {
      const eTicketPath = this.routingUtil.buildRoute(`trains/e-ticket/${bookingId}`);
      window.open(`${window.location.origin}${eTicketPath}`, '_blank', 'noopener,noreferrer');
    }
    void this.routingUtil.navigate('train');
  }

  onProcessHoldModalClose(): void {
    this.processHoldModalOpen.set(false);
    this.trainBookingState.clearBookingSessionForNewSearch();
    void this.routingUtil.navigate('train');
  }

  onApprovalModalClose(): void {
    this.approvalModalOpen.set(false);
    this.trainBookingState.clearBookingSessionForNewSearch();
    void this.routingUtil.navigate('train');
  }

  onReviewDetailsContinue(): void {
    this.isOpenReviewDetails.set(false);
    this.trainBookingFacade.setCurrentStep(2);
    void this.router.navigate(['seats'], {
      relativeTo: this.route,
      queryParamsHandling: 'merge',
    });
  }

  private resolveFirstTravelerId(): number | null {
    const travelers = this.bookingTravelers();
    const firstUser = travelers.find(
      (t) => (t.traveler_id ?? 0) > 0 && t.traveler_type !== 'family_member',
    );
    if (firstUser?.traveler_id) {
      return firstUser.traveler_id;
    }
    const bookingFor = this.trainsSearchFacade.criteria()?.booking_for;
    if (bookingFor) {
      return bookingFor;
    }
    const first = travelers.find((t) => (t.traveler_id ?? 0) > 0);
    return first?.traveler_id ?? null;
  }

  private resolveFirstTravelerType(): 'user' | 'family_member' {
    const travelers = this.bookingTravelers();
    const firstUser = travelers.find(
      (t) => (t.traveler_id ?? 0) > 0 && t.traveler_type !== 'family_member',
    );
    if (firstUser) {
      return 'user';
    }
    const first = travelers.find((t) => (t.traveler_id ?? 0) > 0);
    if (first) {
      return first.traveler_type === 'family_member' ? 'family_member' : 'user';
    }
    return 'user';
  }

  private bookingTravelers(): TrainSearchTraveler[] {
    const draft = this.trainBookingFacade.bookingDraft();
    const fromDraft = draft.travelers ?? [];
    if (fromDraft.length > 0) {
      return fromDraft.map((t) => ({
        traveler_id: t.traveler_id,
        traveler_type: t.traveler_type,
      }));
    }
    return this.trainsSearchFacade.criteria()?.travelers ?? [];
  }

  private submitBooking(options: { processingHold: boolean; forApproval: boolean }): void {
    const selectedTrainId = this.trainBookingFacade.selectedTrainId();
    if (!selectedTrainId) {
      return;
    }

    if (!options.processingHold && !this.trainBookingFacade.isBillingValid()) {
      const validationError = this.trainBookingFacade.billingValidationError();
      this.toastr.error(
        this.translate.instant(validationError ?? 'REASON_FOR_TRAVEL_REQUIRED'),
        '',
        { timeOut: 5000 },
      );
      return;
    }

    if (!options.processingHold && !this.trainBookingFacade.isPaymentValid()) {
      this.toastr.error(
        this.translate.instant('FLIGHT_BOOKING.PAYMENT_ERROR.SELECT_PAYMENT_METHOD'),
        '',
        { timeOut: 5000 },
      );
      return;
    }

    const draft = this.trainBookingFacade.bookingDraft();
    const is_hold = options.processingHold;
    const paymentMethod = this.trainBookingFacade.buildPaymentMethod(is_hold);
    const payment = paymentMethod ? { payment_method: paymentMethod } : undefined;

    const bookingPayload: Omit<TrainBookingRequest, 'payment_method'> = {
      is_hold,
      booking_type: this.bookingState.bookingType(),
      train_trip_id: selectedTrainId,
      trip_name: draft.trip_name?.trim() || 'Train booking',
      travelers: draft.travelers,
      segments: draft.segments.map((segment) => ({
        train_trip_id: segment.train_trip_id,
        travelers: segment.travelers.map((traveler) => ({
          traveler_index: traveler.traveler_index,
          seat: traveler.seat,
          meals: traveler.meals.length ? traveler.meals : undefined,
        })),
      })),
      insurance: draft.insurance,
      upgrades: draft.upgrades.length ? draft.upgrades : undefined,
    };

    if (!is_hold) {
      bookingPayload.billing_entity = this.trainBookingFacade.buildBillingEntity();
    }

    this.trainBookingFacade
      .submitBooking(bookingPayload, payment)
      .subscribe({
        next: (response) => {
          if (!response.status) {
            const msg =
              response.message?.trim() ||
              this.translate.instant('FLIGHT_BOOKING.BOOKING_FAILED');
            this.toastr.error(msg, '', { timeOut: 5000 });
            return;
          }

          if (options.forApproval) {
            this.approvalModalOpen.set(true);
            return;
          }

          if (options.processingHold) {
            this.processHoldModalOpen.set(true);
            return;
          }

          const bookingId = response.data?.id;
          if (bookingId != null) {
            const id = Number(bookingId);
            if (Number.isFinite(id) && id > 0) {
              this.pendingBookingId.set(id);
            }
          }
          const amazonRedirect =
            (response.data as { amazon_pay?: { redirect_url?: string } } | undefined)
              ?.amazon_pay?.redirect_url ?? null;
          this.pendingAmazonPayUrl.set(amazonRedirect);
          this.bookNowModalOpen.set(true);
        },
        error: (err: unknown) => {
          const errorMsg =
            (err as { error?: { message?: string }; message?: string })?.error
              ?.message ??
            (err as { message?: string })?.message ??
            this.translate.instant('FLIGHT_BOOKING.BOOKING_ERROR');
          this.toastr.error(errorMsg, '', { timeOut: 5000 });
        },
      });
  }
}
