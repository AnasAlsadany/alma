import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  OnInit,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { catchError, EMPTY, finalize } from 'rxjs';
import { BookingPageHeadComponent, BookingDetail } from 'src/app/shared/components/booking-page-head/booking-page-head.component';
import { BookingSummaryCardComponent } from 'src/app/feature/booking-trip/shared/business/booking-summary-card/booking-summary-card.component';
import { LineDetailsCardComponent } from 'src/app/shared/components/cards/line-details-card/line-details-card.component';
import { FareSummaryComponent } from 'src/app/feature/booking-trip/shared/business/fare-summary/fare-summary.component';
import { CompanyBillingDetailsFormComponent } from 'src/app/shared/components/cards/company-billing-details-form/company-billing-details-form.component';
import {
  CompanyBillingPrefill,
  formatCostCenterDisplay,
} from 'src/app/shared/components/cards/company-billing-details-form/company-billing-details.model';
import { PaymentOptionsCardComponent } from 'src/app/shared/components/cards/payment-options-card/payment-options-card.component';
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
  selector: 'app-review-insurance-booking-payment',
  standalone: true,
  imports: [
    TranslateModule,
    BookingPageHeadComponent,
    BookingSummaryCardComponent,
    LineDetailsCardComponent,
    FareSummaryComponent,
    CompanyBillingDetailsFormComponent,
    PaymentOptionsCardComponent,
    BookingSuccessModalComponent,
  ],
  templateUrl: './review-insurance-booking-payment.component.html',
  styleUrl: './review-insurance-booking-payment.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ReviewInsuranceBookingPaymentComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly routingUtil = inject(RoutingUtil);
  private readonly detailsFacade = inject(InsuranceDetailsFacade);
  private readonly searchStore = inject(InsuranceSearchStore);
  private readonly searchFacade = inject(InsuranceSearchFacade);
  private readonly bookingsService = inject(InsuranceBookingsService);
  private readonly insuranceBookingState = inject(InsuranceBookingStateService);
  readonly bookingService = inject(InsuranceBookingService);
  private readonly bookingTripVisibility = inject(BookingTripVisibilityService);
  private readonly translate = inject(TranslateService);
  private readonly toastr = inject(ToastrService);
  private readonly destroyRef = inject(DestroyRef);

  private readonly billingFormComp = viewChild(CompanyBillingDetailsFormComponent);
  private readonly paymentOptionsComp = viewChild(PaymentOptionsCardComponent);

  readonly isBooking = signal(false);
  readonly pendingAmazonPayUrl = signal<string | null>(null);
  readonly useCorporateWallet = signal(false);
  readonly canShowPaymentOptions = this.bookingTripVisibility.canShowPaymentOptions;

  readonly planId = computed(() => {
    const id = this.route.snapshot.paramMap.get('id');
    return id ? parseInt(id, 10) : 0;
  });

  readonly requiresApproval = this.detailsFacade.requiresApproval;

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

  /** Billing Entity / Cost Center: read-only from POST /api/insurance/plans/:id; "-" when null. */
  readonly billingPrefill = computed<CompanyBillingPrefill>(() => {
    const details = this.detailsFacade.planDetails();
    const billingEntityName =
      details?.billing_entity?.billing_entity_name?.trim() ||
      details?.billing_entity?.name?.trim() ||
      '';
    const costCenter = formatCostCenterDisplay(details?.cost_center ?? undefined);

    return {
      billingEntity: billingEntityName || '-',
      costCenter: costCenter || '-',
    };
  });

  readonly travelerNames = computed(() => {
    const fromState = this.insuranceBookingState
      .getState()
      ?.travelers?.map((traveler) => traveler.name)
      .filter((name): name is string => !!name)
      .join(', ');
    if (fromState) return fromState;

    const ids = new Set(this.searchStore.travelers().map((traveler) => traveler.traveler_id));
    return this.searchFacade
      .travelers()
      .filter((traveler) => ids.has(Number(traveler.id)))
      .map((traveler) => traveler.displayName || traveler.name)
      .join(', ');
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
    } else {
      this.detailsFacade.loadFarePreview(planId);
    }
    this.detailsFacade.loadCheckoutContext(planId);
  }

  onFareAction(action: 'continue' | 'book' | 'submit_approval' | 'processing_hold'): void {
    if (action === 'submit_approval' || action === 'book') {
      this.onBook(action === 'submit_approval');
    }
  }

  onBook(forApproval = false): void {
    if (this.isBooking()) return;

    const billingForm = this.billingFormComp()?.form;
    if (!billingForm) return;

    billingForm.markAllAsTouched();
    if (billingForm.invalid) return;

    const showPayment = this.canShowPaymentOptions();
    const useWallet = showPayment && this.useCorporateWallet();
    const paymentForm = this.paymentOptionsComp()?.cardForm;
    if (showPayment && !useWallet && paymentForm) {
      paymentForm.markAllAsTouched();
      if (paymentForm.invalid) return;
    }

    const request = this.buildBookingRequest(forApproval);
    if (!request) return;

    this.isBooking.set(true);
    this.bookingsService
      .createBooking(request)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.isBooking.set(false)),
        catchError(() => EMPTY),
      )
      .subscribe((response) => {
        const booking = response.data;
        const outcome = booking?.creation_outcome;
        const amazonUrl = booking?.amazon_pay?.redirect_url ?? null;

        if (amazonUrl) {
          this.pendingAmazonPayUrl.set(amazonUrl);
          this.bookingService.openModal({
            title: 'INSURANCE_LIST.BOOKING_COMPLETED',
            subtitle: 'INSURANCE_LIST.AMAZON_PAY_PENDING',
            description: 'INSURANCE_LIST.AMAZON_PAY_PENDING_DESC',
          });
          return;
        }

        if (outcome === 'under_review' || forApproval || this.requiresApproval()) {
          this.bookingService.openApprovalModal({
            title: 'HOTEL_BOOKING.TRIP_REQUEST',
            subtitle: 'HOTEL_BOOKING.TRIP_REQUEST_SENT',
            description: 'HOTEL_BOOKING.TRIP_REQUEST_DESC',
          });
          return;
        }

        if (!booking?.id && response.success === false) {
          this.showBookingError(response.message);
          return;
        }

        const planName = this.insuranceCardData().name;
        this.bookingService.openModal({
          title: 'INSURANCE_LIST.BOOKING_COMPLETED',
          subtitle: 'INSURANCE_LIST.BOOKING_SUCCESSFULLY_COMPLETED',
          description: this.translate.instant('INSURANCE_LIST.BOOKING_CONFIRMED_DESC', {
            planName,
          }),
        });
      });
  }

  onSuccessModalClose(): void {
    const amazonUrl = this.pendingAmazonPayUrl();
    this.bookingService.closeModal();
    if (amazonUrl) {
      window.location.href = amazonUrl;
      return;
    }
    this.routingUtil.navigate('insurances/list');
  }

  /** Preserves previous BookingSummaryCard internal edit navigation */
  onBookingSummaryEditClick(): void {
    this.router.navigate(['/alma/booking-trip/insurances/list']);
  }

  private buildBookingRequest(forApproval = false): InsuranceBookingRequest | null {
    const planId = this.planId();
    const destinationId = this.searchStore.destinationId();
    const travelersFromState = this.insuranceBookingState.getState()?.travelers;
    const travelers = travelersFromState?.length
      ? travelersFromState.map((traveler) => ({
          traveler_type: traveler.traveler_type,
          traveler_id: traveler.traveler_id,
        }))
      : this.searchStore.travelers();

    if (!planId || !destinationId || !travelers.length) return null;

    const bookingFor = this.syncBookingForFromHomeSearch();
    const billingData =
      this.billingFormComp()?.getFormValue?.() ??
      this.billingFormComp()?.form?.getRawValue();
    const isPersonal = this.bookingTripVisibility.isPersonalBooking();
    const useAmazonPay = this.paymentOptionsComp()?.useAmazonPay ?? false;
    const checkoutBilling = this.detailsFacade.checkoutContext()?.billing_entity;

    // Excursion/Insurance API: payment_method is required on confirmed (wallet | amazon).
    const paymentMethod =
      isPersonal && useAmazonPay ? ('amazon' as const) : ('wallet' as const);

    const request: InsuranceBookingRequest = {
      booking_for: bookingFor,
      plan_id: planId,
      destination_id: destinationId,
      start_date: this.searchStore.startDate() || '',
      end_date: this.searchStore.endDate() || '',
      travelers,
      trip_name:
        this.insuranceBookingState.getState()?.tripName || this.detailsFacade.insurance()?.name,
      payment_method: paymentMethod,
      ...(!forApproval ? { booking_status: 'confirmed' as const } : {}),
      // Business/guest/lta: billing_entity required. Personal payload omits it (API sample).
      ...(!isPersonal
        ? {
            billing_entity: {
              cost_center_id: checkoutBilling?.cost_center?.id,
              invoice_profile_id: checkoutBilling?.invoice_profile?.id,
              reason_for_travel: billingData?.reasonForTravel,
              travel_remarks: billingData?.travelerRemarks ?? null,
              bill_to_client: billingData?.billToClient ?? false,
            },
          }
        : {}),
    };

    return request;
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
