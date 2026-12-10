import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { catchError, EMPTY, finalize } from 'rxjs';
import { BookingPageHeadComponent, BookingDetail } from 'src/app/shared/components/booking-page-head/booking-page-head.component';
import { FareSummaryComponent } from 'src/app/feature/booking-trip/shared/business/fare-summary/fare-summary.component';
import { LineDetailsCardComponent } from 'shared/components/cards/line-details-card/line-details-card.component';
import { BookingSummaryCardComponent } from 'booking-trip-shared/business/booking-summary-card/booking-summary-card.component';
import { BookingSuccessModalComponent } from 'src/app/feature/booking-trip/shared/business/booking-success-modal/booking-success-modal.component';
import { BookingTripVisibilityService } from 'src/app/feature/booking-trip/shared/services/booking-trip-visibility.service';
import { InsuranceBookingService } from '../../shared/services/insurance-booking.service';
import { RoutingUtil } from '../../../../utils/routing.util';
import {
  InsuranceBookingRequest,
  InsuranceBookingStateService,
  InsuranceBookingsService,
  InsuranceDetailsFacade,
  InsuranceSearchFacade,
  InsuranceSearchStore,
} from '../../services';
import {
  formatDateForDisplay,
  formatInsuranceBookingForLabel,
  mapFarePreviewToSummary,
  mapInsuranceBookingFor,
  mapPlanDetailsToCard,
} from '../../utils/insurance-search.utils';

@Component({
  selector: 'app-complete-insurance-booking',
  standalone: true,
  imports: [
    TranslateModule,
    BookingPageHeadComponent,
    FareSummaryComponent,
    LineDetailsCardComponent,
    BookingSummaryCardComponent,
    BookingSuccessModalComponent,
  ],
  templateUrl: './complete-insurance-booking.component.html',
  styleUrl: './complete-insurance-booking.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CompleteInsuranceBookingComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly routingUtil = inject(RoutingUtil);
  readonly detailsFacade = inject(InsuranceDetailsFacade);
  private readonly searchStore = inject(InsuranceSearchStore);
  private readonly searchFacade = inject(InsuranceSearchFacade);
  private readonly bookingStateService = inject(InsuranceBookingStateService);
  private readonly bookingsService = inject(InsuranceBookingsService);
  private readonly bookingTripVisibility = inject(BookingTripVisibilityService);
  private readonly destroyRef = inject(DestroyRef);
  readonly bookingService = inject(InsuranceBookingService);
  private readonly translate = inject(TranslateService);
  private readonly toastr = inject(ToastrService);

  readonly isHolding = signal(false);

  readonly planId = computed(() => {
    const id = this.route.snapshot.paramMap.get('id');
    return id ? parseInt(id, 10) : 0;
  });

  readonly fareSummary = computed(() =>
    mapFarePreviewToSummary(this.detailsFacade.farePreview(), this.searchStore.travelerCount()),
  );

  readonly insuranceCardData = computed(() =>
    mapPlanDetailsToCard(
      this.detailsFacade.planDetails(),
      this.searchStore.startDate(),
      this.searchStore.endDate(),
    ),
  );

  readonly liveBookingFor = computed(() =>
    mapInsuranceBookingFor(this.bookingTripVisibility.bookingType()),
  );

  readonly bookingDetails = computed<BookingDetail[]>(() => [
    {
      key: 'INSURANCE_DETAILS.TRIP_DATE',
      value: formatDateForDisplay(this.searchStore.startDate()),
    },
    {
      key: 'INSURANCE_DETAILS.TRIP_ID',
      value: this.planId() ? `#${this.planId()}` : '',
    },
    {
      key: 'INSURANCE_DETAILS.TRIP_TYPE',
      value: formatInsuranceBookingForLabel(this.liveBookingFor()),
    },
  ]);

  readonly travelerNames = computed(() => {
    const fromState = this.bookingStateService
      .getState()
      ?.travelers?.map((traveler) => traveler.name)
      .filter((name): name is string => !!name);
    if (fromState?.length) {
      return formatTravelerSummary(fromState);
    }

    const ids = new Set(this.searchStore.travelers().map((traveler) => traveler.traveler_id));
    const names = this.searchFacade
      .travelers()
      .filter((traveler) => ids.has(Number(traveler.id)))
      .map((traveler) => traveler.displayName || traveler.name)
      .filter((name): name is string => !!name);

    return formatTravelerSummary(names);
  });

  ngOnInit(): void {
    this.syncBookingForFromHomeSearch();

    const planId = this.planId();
    if (!planId || !this.searchStore.hasValidSearch()) {
      this.routingUtil.navigate('insurances/list');
      return;
    }

    if (!this.detailsFacade.planDetails()) {
      this.detailsFacade.loadPlan(planId);
      return;
    }
    this.detailsFacade.loadFarePreview(planId);
  }

  onFareAction(action: 'continue' | 'book' | 'submit_approval' | 'processing_hold'): void {
    if (action === 'processing_hold') {
      this.handleProcessingHold();
      return;
    }

    if (action !== 'continue' && action !== 'book') return;

    const planId = this.planId();
    const destinationId = this.searchStore.destinationId();
    if (!planId || !destinationId) return;

    const bookingFor = this.syncBookingForFromHomeSearch();
    const previous = this.bookingStateService.getState();
    const travelers =
      previous?.travelers ??
      this.searchStore.travelers().map((traveler) => {
        const match = this.searchFacade
          .travelers()
          .find((item) => Number(item.id) === traveler.traveler_id);
        return {
          traveler_type: traveler.traveler_type,
          traveler_id: traveler.traveler_id,
          name: match?.displayName || match?.name,
        };
      });

    const state = this.bookingStateService.stateSnapshot({
      planId,
      destinationId,
      startDate: this.searchStore.startDate() || '',
      endDate: this.searchStore.endDate() || '',
      bookingFor,
      tripName: previous?.tripName || this.detailsFacade.insurance()?.name,
      travelers,
    });

    this.routingUtil.navigate(`insurances/review-booking-payment/${planId}`, { state });
  }

  backToHome(): void {
    this.routingUtil.navigate('insurances/list');
  }

  onHoldSuccessClose(): void {
    this.bookingService.closeModal();
    this.routingUtil.navigate('insurance');
  }

  /** Preserves previous BookingSummaryCard internal edit navigation */
  onBookingSummaryEditClick(): void {
    this.router.navigate(['/alma/booking-trip/insurances/list']);
  }

  private handleProcessingHold(): void {
    const request = this.buildHoldBookingRequest();
    if (!request) return;

    this.isHolding.set(true);
    this.bookingsService
      .createBooking(request)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.isHolding.set(false)),
        catchError(() => EMPTY),
      )
      .subscribe((response) => {
        const booking = response.data ?? (response as { id?: number });
        if (!booking || (!('id' in booking) && !response.success)) {
          this.showBookingError(response.message);
          return;
        }

        this.bookingService.openModal({
          title: 'INSURANCE_LIST.BOOKING_COMPLETED',
          subtitle: 'INSURANCE_LIST.BOOKING_SUCCESSFULLY_COMPLETED',
          description: 'INSURANCE_LIST.BOOKING_HOLD_DESC',
        });
      });
  }

  private buildHoldBookingRequest(): InsuranceBookingRequest | null {
    const planId = this.planId();
    const destinationId = this.searchStore.destinationId();
    const travelers = this.searchStore.travelers();
    if (!planId || !destinationId || !travelers.length) return null;

    const bookingFor = this.syncBookingForFromHomeSearch();

    return {
      booking_for: bookingFor,
      plan_id: planId,
      destination_id: destinationId,
      start_date: this.searchStore.startDate() || '',
      end_date: this.searchStore.endDate() || '',
      travelers,
      booking_status: 'hold',
      special_requests: 'Please hold this insurance plan, will confirm within 48 hours',
      billing_entity: {
        bill_to_client: false,
        reason_for_travel: 'Potential business trip - pending confirmation',
      },
    };
  }

  private syncBookingForFromHomeSearch() {
    const bookingFor = mapInsuranceBookingFor(this.bookingTripVisibility.bookingType());
    if (this.searchStore.bookingFor() !== bookingFor) {
      this.searchStore.updateState({ bookingFor });
    }
    return bookingFor;
  }

  private showBookingError(message?: string): void {
    const errorMsg =
      message?.trim() || this.translate.instant('INSURANCE_LIST.BOOKING_FAILED');
    this.toastr.error(errorMsg, '', { timeOut: 5000 });
  }
}

function formatTravelerSummary(names: string[]): string {
  const first = names[0]?.trim();
  if (!first) return '';
  if (names.length === 1) return first;
  return `${first} +${names.length - 1}`;
}
