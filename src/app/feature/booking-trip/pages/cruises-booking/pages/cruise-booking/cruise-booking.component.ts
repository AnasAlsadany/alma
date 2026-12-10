import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  effect,
  inject,
} from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { TranslateModule } from '@ngx-translate/core';
import { catchError, finalize, map, of, retry } from 'rxjs';

import { ErrorHandlerService } from 'core/services/error-handler.service';
import { BookingStateService } from '../../../flight-bookings/services/state/booking.state';
import type { TripBookingForType } from '../../../flight-bookings/services/models/booking.model';
import type { CruiseBookingFor } from '../../services/models/cruise-checkout.models';
import { BookingPageHeadComponent } from 'shared/components/booking-page-head/booking-page-head.component';
import type { BookingDetail } from 'shared/components/booking-page-head/booking-page-head.component';
import {
  BookingStepperComponent,
  type BookingStep,
} from 'shared/components/booking-stepper/booking-stepper.component';
import { ToastNotificationService } from 'shared/services/toast-notification.service';

import { BookingSuccessModalComponent } from '../../../../shared/business/booking-success-modal/booking-success-modal.component';
import { FareSummaryComponent } from '../../../../shared/business/fare-summary/fare-summary.component';
import type { BookingAction } from '../../../../shared/business/fare-summary/models/booking-flow.model';
import {
  buildCruiseCheckoutRequest,
  CruiseBookingsService,
  CruiseCheckoutService,
  CruiseSearchFacade,
  CruiseSearchStore,
  resolveCruiseTravelerId,
} from '../../services';
import type { CruiseBookingResponse } from '../../services/models/cruise-booking-request.model';
import type { CruiseBookingRequest } from '../../services/models/cruise-booking-request.model';
import type { CruiseCheckoutContext } from '../../services/models/cruise-checkout.models';
import { CruiseBookingService } from '../../shared/services/cruise-booking.service';
import { CruiseSummaryCardComponent } from '../../shared/components/cruise-summary-card/cruise-summary-card.component';
import { buildCruiseHoldRequest } from '../../utils/cruise-booking-payload.util';

import {
  CHECKOUT_CONTEXT_RETRY,
  CRUISE_BOOKING_DETAIL_KEYS,
  CRUISE_BOOKING_DETAIL_VALUES,
  CRUISE_BOOKING_HEADER_TITLE,
  CRUISE_BOOKING_I18N,
  CRUISE_BOOKING_PAGE_TITLE,
  CRUISE_BOOKING_ROUTE,
  CRUISE_BOOKING_STEP,
  CRUISE_BOOKING_STEPS,
  CRUISE_BOOKING_TYPE,
  CRUISE_SUMMARY_CARD_DEFAULTS,
  GUEST_COUNT_FROM_LABEL_PATTERN,
  HOLD_BOOKING_ERROR_CONTEXT,
} from './constants/cruise-booking.constants';
import type { CruiseSummaryCardViewModel } from './models/cruise-booking-step.model';

@Component({
  selector: 'app-cruise-booking',
  standalone: true,
  imports: [
    CommonModule,
    RouterOutlet,
    TranslateModule,
    FareSummaryComponent,
    BookingSuccessModalComponent,
    BookingPageHeadComponent,
    CruiseSummaryCardComponent,
    BookingStepperComponent,
  ],
  templateUrl: './cruise-booking.component.html',
  styleUrl: './cruise-booking.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CruiseBookingComponent {
  // ---------------------------------------------------------------------------
  // Injected dependencies
  // ---------------------------------------------------------------------------

  readonly bookingService = inject(CruiseBookingService);

  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly checkoutService = inject(CruiseCheckoutService);
  private readonly cruiseBookingsService = inject(CruiseBookingsService);
  private readonly searchStore = inject(CruiseSearchStore);
  private readonly searchFacade = inject(CruiseSearchFacade);
  private readonly toastService = inject(ToastNotificationService);
  private readonly errorHandler = inject(ErrorHandlerService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly bookingState = inject(BookingStateService);

  // ---------------------------------------------------------------------------
  // Signals / state
  // ---------------------------------------------------------------------------

  private readonly itineraryId = toSignal(
    this.route.paramMap.pipe(map((params) => this.parseItineraryId(params.get('id')))),
    { initialValue: this.parseItineraryId(this.route.snapshot.paramMap.get('id')) },
  );

  readonly checkoutSummary = computed(() => this.bookingService.checkoutTripSummary());

  readonly summaryGuestsCount = computed(() =>
    this.extractGuestCountFromLabel(this.checkoutSummary()?.guests_label),
  );

  readonly tripPageTitle = computed(() => this.resolveTripPageTitle());

  readonly bookingDetails = computed(() => this.buildBookingDetails());

  readonly summaryCardViewModel = computed(() => this.buildSummaryCardViewModel());

  readonly showBookingHeader = computed(
    () => this.bookingService.currentStep() !== CRUISE_BOOKING_STEP.PAYMENT,
  );

  readonly showBookingStepper = computed(
    () => this.bookingService.currentStep() <= CRUISE_BOOKING_STEP.CHECKOUT,
  );

  readonly showSummaryCard = computed(
    () => this.bookingService.currentStep() <= CRUISE_BOOKING_STEP.CHECKOUT,
  );

  readonly showStepOneContinueButton = computed(
    () => this.bookingService.currentStep() === CRUISE_BOOKING_STEP.GUEST_INFO,
  );

  readonly showFareSummary = computed(
    () => this.bookingService.currentStep() !== CRUISE_BOOKING_STEP.ROOM_CATEGORY,
  );

  readonly isFareSummaryLoading = computed(
    () => this.bookingService.holdSubmitting() || this.bookingService.isSubmitting(),
  );

  readonly isStateroomSelectionRequired = computed(
    () =>
      this.bookingService.currentStep() === CRUISE_BOOKING_STEP.STATEROOM &&
      !this.bookingService.selectedStateroomId(),
  );

  // ---------------------------------------------------------------------------
  // Public properties
  // ---------------------------------------------------------------------------

  readonly steps: BookingStep[] = CRUISE_BOOKING_STEPS.map((step) => ({
    number: step.number,
    label: step.label,
  }));

  readonly headerTitle = CRUISE_BOOKING_HEADER_TITLE;

  readonly bookingType = CRUISE_BOOKING_TYPE;

  readonly continueLabelKey = CRUISE_BOOKING_I18N.CONTINUE;

  // ---------------------------------------------------------------------------
  // Lifecycle
  // ---------------------------------------------------------------------------

  constructor() {
    this.registerActiveItineraryEffect();
    this.registerCheckoutContextEffect();
    this.registerBookingForSyncEffect();
  }

  // ---------------------------------------------------------------------------
  // Public methods
  // ---------------------------------------------------------------------------

  onFareAction(action: BookingAction): void {
    const currentStep = this.bookingService.currentStep();

    switch (action) {
      case 'continue':
        this.handleContinueAction(currentStep);
        break;
      case 'processing_hold':
        this.handleProcessingHold();
        break;
      case 'submit_approval':
        this.handleSubmitApprovalAction(currentStep);
        break;
      case 'book':
        this.handleBookAction(currentStep);
        break;
    }
  }

  navigateToStep(step: number): void {
    this.bookingService.setStep(step);

    if (step === CRUISE_BOOKING_STEP.COMPLETE) {
      this.navigateToChildRoute(CRUISE_BOOKING_ROUTE.COMPLETE_BOOKING);
      return;
    }

    if (step === CRUISE_BOOKING_STEP.PAYMENT) {
      this.navigateToChildRoute(CRUISE_BOOKING_ROUTE.PAYMENT);
      return;
    }

    const stepDefinition = CRUISE_BOOKING_STEPS.find((item) => item.number === step);
    if (stepDefinition) {
      this.navigateToChildRoute(stepDefinition.path);
    }
  }

  // ---------------------------------------------------------------------------
  // Private methods
  // ---------------------------------------------------------------------------

  private registerActiveItineraryEffect(): void {
    effect(() => {
      const id = this.itineraryId();
      if (id > 0) {
        this.bookingService.setActiveItinerary(id);
      }
    });
  }

  private registerBookingForSyncEffect(): void {
    effect(() => {
      const mapped = this.mapToCruiseBookingFor(this.bookingState.bookingType());
      this.bookingService.setBookingFor(mapped);
    });
  }

  private mapToCruiseBookingFor(tripType: TripBookingForType): CruiseBookingFor {
    switch (tripType) {
      case 'lta':
        return 'lta';
      case 'personal':
      case 'guest':
      case 'direct': // 'direct' has no cruise equivalent → maps to 'personal'
        return 'personal';
      case 'business':
      default:
        return 'business';
    }
  }

  private registerCheckoutContextEffect(): void {
    effect(() => {
      const itineraryId = this.itineraryId();
      this.bookingService.selectedRoomProductId();
      this.bookingService.selectedStateroomId();
      this.bookingService.selectedInsurancePlanId();
      this.searchStore.travelerIds();

      if (itineraryId > 0) {
        this.loadCheckoutContext(itineraryId);
      }
    });
  }

  private handleContinueAction(currentStep: number): void {
    if (currentStep < CRUISE_BOOKING_STEP.CHECKOUT) {
      this.navigateToStep(currentStep + 1);
      return;
    }

    if (currentStep === CRUISE_BOOKING_STEP.CHECKOUT) {
      this.navigateToStep(CRUISE_BOOKING_STEP.COMPLETE);
      return;
    }

    if (currentStep === CRUISE_BOOKING_STEP.COMPLETE) {
      this.navigateToStep(CRUISE_BOOKING_STEP.PAYMENT);
    }
  }

  private handleSubmitApprovalAction(currentStep: number): void {
    if (currentStep === CRUISE_BOOKING_STEP.PAYMENT) {
      this.bookingService.requestApprovalSubmit();
    }
  }

  private handleBookAction(currentStep: number): void {
    if (currentStep === CRUISE_BOOKING_STEP.PAYMENT) {
      this.bookingService.requestPaymentSubmit();
    }
  }

  private handleProcessingHold(): void {
    if (!this.validateHoldPrerequisites()) {
      return;
    }

    const payload = this.buildHoldPayload();
    if (!payload) {
      return;
    }

    this.submitHoldBooking(payload);
  }

  private validateHoldPrerequisites(): boolean {
    const itineraryId = this.itineraryId();
    const roomId = this.bookingService.selectedRoomProductId();

    if (!itineraryId || !roomId) {
      this.toastService.error({ messageKey: CRUISE_BOOKING_I18N.MISSING_BOOKING_DATA });
      return false;
    }

    if (!this.searchStore.travelerIds().length) {
      this.toastService.error({ messageKey: CRUISE_BOOKING_I18N.MISSING_TRAVELERS });
      return false;
    }

    return true;
  }

  private buildHoldPayload(): CruiseBookingRequest | null {
    try {
      return buildCruiseHoldRequest({
        itineraryId: this.itineraryId()!,
        bookingFlow: this.bookingService,
        searchStore: this.searchStore,
        searchFacade: this.searchFacade,
        bookingFor: this.bookingService.bookingFor(),
      });
    } catch {
      this.toastService.error({ messageKey: CRUISE_BOOKING_I18N.MISSING_BOOKING_DATA });
      return null;
    }
  }

  private submitHoldBooking(payload: CruiseBookingRequest): void {
    this.bookingService.holdSubmitting.set(true);

    this.cruiseBookingsService
      .bookCruise(payload)
      .pipe(
        finalize(() => this.bookingService.holdSubmitting.set(false)),
        catchError((error: unknown) => {
          this.handleHoldBookingError(error);
          return of(null);
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((response) => this.handleHoldBookingResponse(response));
  }

  private handleHoldBookingError(error: unknown): void {
    if (error instanceof HttpErrorResponse) {
      this.errorHandler.handleError(error, HOLD_BOOKING_ERROR_CONTEXT, true);
      return;
    }

    this.toastService.error({ messageKey: CRUISE_BOOKING_I18N.HOLD_FAILED });
  }

  private handleHoldBookingResponse(response: CruiseBookingResponse | null): void {
    if (this.isHoldBookingSuccessful(response)) {
      this.openBookingCompletedModal();
      return;
    }

    this.toastService.error({ messageKey: CRUISE_BOOKING_I18N.HOLD_FAILED });
  }

  private isHoldBookingSuccessful(response: CruiseBookingResponse | null): boolean {
    return response?.success !== false;
  }

  private openBookingCompletedModal(): void {
    this.bookingService.openModal({
      title: CRUISE_BOOKING_I18N.BOOKING_COMPLETED,
      subtitle: CRUISE_BOOKING_I18N.BOOKING_SUCCESSFULLY_COMPLETED,
      description: CRUISE_BOOKING_I18N.BOOKING_CONFIRMED_DESC,
    });
  }

  private loadCheckoutContext(itineraryId: number): void {
    const travelerId = resolveCruiseTravelerId(this.searchStore.searchCriteria());

    this.checkoutService
      .getCheckoutContext(this.buildCheckoutContextRequest(itineraryId, travelerId))
      .pipe(
        retry(CHECKOUT_CONTEXT_RETRY),
        takeUntilDestroyed(this.destroyRef),
        catchError(() => of(null)),
      )
      .subscribe((context) => this.applyCheckoutContext(context));
  }

  private buildCheckoutContextRequest(
    itineraryId: number,
    travelerId: number | undefined,
  ): ReturnType<typeof buildCruiseCheckoutRequest> {
    return buildCruiseCheckoutRequest({
      itinerary_id: itineraryId,
      room_id: this.bookingService.selectedRoomProductId(),
      stateroom_id: this.bookingService.selectedStateroomId(),
      stateroom_number: this.bookingService.selectedStateroomNumber(),
      insurance_plan_id: this.bookingService.selectedInsurancePlanId(),
      traveler_id: travelerId,
    });
  }

  private applyCheckoutContext(context: CruiseCheckoutContext | null): void {
    if (context) {
      this.bookingService.setCheckoutContext(context);
    }
  }

  private buildBookingDetails(): BookingDetail[] {
    const departureDate = this.searchStore.departureDate();
    const tripDate = departureDate
      ? this.formatDate(departureDate)
      : CRUISE_BOOKING_DETAIL_VALUES.PLACEHOLDER;

    return [
      {
        key: CRUISE_BOOKING_DETAIL_KEYS.BOOKING_ON_BEHALF,
        value: this.resolveTripPageTitle(),
      },
      { key: CRUISE_BOOKING_DETAIL_KEYS.TRIP_DATE, value: tripDate },
      {
        key: CRUISE_BOOKING_DETAIL_KEYS.TRIP_ID,
        value: CRUISE_BOOKING_DETAIL_VALUES.TRIP_ID,
      },
      {
        key: CRUISE_BOOKING_DETAIL_KEYS.TRIP_TYPE,
        value: CRUISE_BOOKING_DETAIL_VALUES.TRIP_TYPE,
      },
    ];
  }

  private resolveBookingOnBehalfName(): string {
    const travelerIds = this.searchStore.travelerIds();
    const travelers = this.searchFacade.bookableTravelers();
    const firstTraveler = travelers.find((traveler) =>
      travelerIds.some((id) => String(id) === String(traveler.id)),
    );

    return firstTraveler?.name ?? CRUISE_BOOKING_DETAIL_VALUES.PLACEHOLDER;
  }

  private resolveTripPageTitle(): string {
    const summaryName = this.checkoutSummary()?.name;
    if (summaryName) {
      return summaryName;
    }

    const from = this.searchStore.fromCity();
    const to = this.searchStore.toCity();
    if (from && to) {
      return `${from} - ${to}`;
    }

    return CRUISE_BOOKING_PAGE_TITLE;
  }

  private buildSummaryCardViewModel(): CruiseSummaryCardViewModel {
    const summary = this.checkoutSummary();

    return {
      cruiseName: summary?.name ?? CRUISE_SUMMARY_CARD_DEFAULTS.cruiseName,
      cruiseLine: summary?.cruise_line ?? '',
      shipName: summary?.ship_name ?? CRUISE_SUMMARY_CARD_DEFAULTS.shipName,
      location: summary?.departure_port ?? CRUISE_SUMMARY_CARD_DEFAULTS.location,
      dateRange: this.formatSummaryDateRange(summary),
      guestsLabel: summary?.guests_label ?? '',
      roomType: summary?.room_type ?? '',
      roomNumber: summary?.room_number ?? '',
      deck: summary?.deck_label ?? '',
      stateroomLocation: summary?.location_label ?? '',
    };
  }

  private formatSummaryDateRange(
    summary: ReturnType<typeof this.checkoutSummary>,
  ): string {
    if (!summary) {
      return CRUISE_SUMMARY_CARD_DEFAULTS.dateRange;
    }

    return `${summary.departure_date} - ${summary.return_date}`;
  }

  private extractGuestCountFromLabel(guestsLabel: string | undefined): number {
    const match = guestsLabel?.match(GUEST_COUNT_FROM_LABEL_PATTERN);
    return match ? Number(match[1]) : 0;
  }

  private formatDate(dateStr: string): string {
    const date = new Date(dateStr);
    if (Number.isNaN(date.getTime())) {
      return dateStr;
    }

    const day = date.getDate();
    const month = date.toLocaleString('en', { month: 'short' });
    const year = date.getFullYear();
    return `${day} ${month} ${year}`;
  }

  private navigateToChildRoute(path: string): void {
    void this.router.navigate([path], { relativeTo: this.route });
  }

  private parseItineraryId(rawId: string | null): number {
    return Number(rawId) || 0;
  }
}
