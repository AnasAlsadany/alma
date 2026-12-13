import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  OnInit,
  ViewChild,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { switchMap } from 'rxjs/operators';
import { of } from 'rxjs';
import { BookingPageHeadComponent } from 'src/app/shared/components/booking-page-head/booking-page-head.component';
import {
  LineDetailsCardComponent,
} from 'src/app/shared/components/cards/line-details-card/line-details-card.component';
import { FareSummaryComponent } from 'src/app/feature/booking-trip/shared/business/fare-summary/fare-summary.component';
import {
  CompanyBillingDetailsFormComponent,
} from 'src/app/shared/components/cards/company-billing-details-form/company-billing-details-form.component';
import {
  CompanyBillingPrefill,
  formatCostCenterDisplay,
} from 'src/app/shared/components/cards/company-billing-details-form/company-billing-details.model';
import {
  AdditionalBookingInformationFormComponent,
} from 'src/app/shared/components/cards/additional-booking-information-form/additional-booking-information-form.component';
import {
  PaymentOptionsCardComponent,
} from 'src/app/shared/components/cards/payment-options-card/payment-options-card.component';
import {
  BookingSuccessModalComponent,
} from 'src/app/feature/booking-trip/shared/business/booking-success-modal/booking-success-modal.component';
import { ActivatedRoute } from '@angular/router';
import { EsimSummaryCardComponent } from '../../../../shared/components/esim-summary-card/esim-summary-card.component';
import { EsimBookingStateService } from '../../../../shared/state/esim-booking-state.service';
import { createEsimBookingDetails, mapEsimBookingFor } from '../../../../shared/utils/esim-booking.util';
import { buildEsimCreateBookingRequest } from '../../../../shared/utils/esim-create-booking.util';
import { buildEsimFareSummary } from '../../../../shared/utils/esim-fare-summary.util';
import { EsimBookingsApiService } from '../../../../shared/api/esim-bookings-api.service';
import { EsimBillingEntityRequest, EsimBooking } from '../../../../shared/models/esim-bookings.model';
import { RoutingUtil } from 'src/app/feature/booking-trip/utils/routing.util';
import { BookingStateService } from '../../../../../../pages/flight-bookings/services/state/booking.state';
import { EsimCheckoutHydrationService } from '../../../../shared/services/esim-checkout-hydration.service';
import { EsimBookingFor } from '../../../../shared/models/esim-catalog.model';
import {
  BookingTripVisibilityService,
} from 'src/app/feature/booking-trip/shared/services/booking-trip-visibility.service';
import {
  esimPaymentOptionsAllowAmazon,
  normalizeEsimPaymentOptions,
  resolveEsimCreatePaymentMethod,
} from '../../../../shared/utils/esim-payment.util';

@Component({
  selector: 'app-esim-review-booking-payment',
  standalone: true,
  imports: [
    CommonModule,
    TranslateModule,
    BookingPageHeadComponent,
    LineDetailsCardComponent,
    FareSummaryComponent,
    CompanyBillingDetailsFormComponent,
    PaymentOptionsCardComponent,
    EsimSummaryCardComponent,
    BookingSuccessModalComponent,
  ],
  templateUrl: './esim-review-booking-payment.component.html',
  styleUrl: './esim-review-booking-payment.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EsimReviewBookingPaymentComponent implements OnInit {
  readonly stateService = inject(EsimBookingStateService);
  private readonly route = inject(ActivatedRoute);
  private readonly routingUtil = inject(RoutingUtil);
  private readonly bookingsApi = inject(EsimBookingsApiService);
  private readonly bookingState = inject(BookingStateService);
  private readonly hydration = inject(EsimCheckoutHydrationService);
  private readonly bookingTripVisibility = inject(BookingTripVisibilityService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly translate = inject(TranslateService);

  readonly isCreating = signal(false);
  readonly isHydrating = signal(true);
  readonly useAmazonPay = signal(false);
  readonly useCorporateWallet = signal(false);
  readonly paymentError = signal<string | null>(null);
  readonly pendingAmazonPayUrl = signal<string | null>(null);
  readonly isCompletedBooking = computed(() => {
    const booking = this.stateService.lastCreatedBooking();
    if (!booking) {
      return false;
    }
    return booking.creation_outcome
      ? booking.creation_outcome === 'completed'
      : booking.status === 'confirmed';
  });
  readonly ordersRedirectPath = computed(() => {
    const booking = this.stateService.lastCreatedBooking();
    if (this.isCompletedBooking() && booking) {
      return this.routingUtil.buildRoute(`esim/order-success/${booking.id}`);
    }
    return this.routingUtil.buildRoute('esim');
  });
  readonly ordersOkText = computed(() =>
    this.isCompletedBooking() ? 'ESIM_BOOKING.GO_TO_MY_ORDER' : 'OK',
  );

  @ViewChild(CompanyBillingDetailsFormComponent)
  billingFormComp?: CompanyBillingDetailsFormComponent;
  @ViewChild(AdditionalBookingInformationFormComponent)
  additionalFormComp?: AdditionalBookingInformationFormComponent;
  @ViewChild(PaymentOptionsCardComponent)
  paymentOptionsComp?: PaymentOptionsCardComponent;

  readonly bookingFor = computed<EsimBookingFor>(
    () =>
      this.stateService.searchContext()?.booking_for ??
      mapEsimBookingFor(this.bookingState.bookingType()),
  );
  readonly isBusinessBooking = computed(() => this.bookingFor() === 'business');
  readonly requiresApproval = this.stateService.requiresApproval;
  readonly canShowPaymentOptions =
    this.bookingTripVisibility.canShowPaymentOptions;

  readonly checkoutContext = this.stateService.checkoutContext;
  readonly checkoutContextLoading = this.stateService.checkoutContextLoading;

  /** Billing Entity / Cost Center from the eSIM plan; "-" when the plan omits them. */
  readonly billingPrefill = computed<CompanyBillingPrefill>(() => {
    const planBilling = this.stateService.planBilling();
    const planEntity = planBilling?.billingEntity;
    const context = this.checkoutContext();
    const contextEntity = context?.billing_entity;
    const billingEntityName =
      planEntity?.billing_entity_name?.trim() ||
      planEntity?.display_name?.trim() ||
      contextEntity?.billing_entity_name?.trim() ||
      contextEntity?.name?.trim() ||
      contextEntity?.invoice_profile?.billing_entity_name?.trim() ||
      contextEntity?.invoice_profile?.display_name?.trim() ||
      '';
    const costCenter = formatCostCenterDisplay(
      planBilling?.costCenter ??
        context?.cost_center ??
        contextEntity?.cost_center ??
        undefined,
    );

    return {
      billingEntity: billingEntityName || '-',
      costCenter: costCenter || '-',
    };
  });

  readonly paymentOptions = computed(
    () =>
      normalizeEsimPaymentOptions(this.checkoutContext()?.payment_options) ??
      null,
  );

  readonly amazonAllowed = computed(() =>
    esimPaymentOptionsAllowAmazon(this.paymentOptions()),
  );

  readonly walletBalance = computed(() => {
    const wallet = this.checkoutContext()?.paying_wallet;
    if (wallet?.found && wallet.is_active) {
      return wallet.balance;
    }
    return 0;
  });

  readonly walletCurrency = computed(() => {
    const wallet = this.checkoutContext()?.paying_wallet;
    return wallet?.currency || this.fareSummary().currency || 'SAR';
  });

  readonly tripName = computed(() => {
    const destinationName =
      this.stateService.searchResult()?.destination?.name ??
      this.stateService.selectedDestination()?.name ??
      this.checkoutContext()?.destination?.name ??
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
      this.checkoutContext()?.plan?.id ??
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

  readonly bookingTravelers = computed(() =>
    this.stateService.resolveBookingTravelers(),
  );

  readonly actionsDisabled = computed<boolean>(
    () =>
      this.isHydrating() ||
      this.checkoutContextLoading() ||
      !this.bookingTravelers().length ||
      !this.stateService.farePreview(),
  );

  readonly fareGateError = computed<string | null>(() => {
    if (this.isHydrating() || this.checkoutContextLoading()) {
      return null;
    }
    if (this.paymentError()) {
      return this.paymentError();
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

  constructor() {
    effect(() => {
      if (!this.amazonAllowed() && this.useAmazonPay()) {
        this.useAmazonPay.set(false);
      }
    });
  }

  ngOnInit(): void {
    const planId = Number(this.route.snapshot.paramMap.get('id'));
    this.hydration
      .hydrate(planId)
      .pipe(
        switchMap((result) => {
          if (result !== 'ready') {
            return of(result);
          }
          return this.hydration.loadCheckoutContext(planId).pipe(
            switchMap(() => this.hydration.loadPlanBilling(planId)),
            switchMap(() => of(result)),
          );
        }),
        takeUntilDestroyed(this.destroyRef),
      )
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

  onAmazonPayChange(enabled: boolean): void {
    if (enabled && !this.amazonAllowed()) {
      this.useAmazonPay.set(false);
      return;
    }
    this.useAmazonPay.set(enabled);
    if (enabled) {
      this.useCorporateWallet.set(false);
    }
  }

  onCorporateWalletChange(enabled: boolean): void {
    this.useCorporateWallet.set(enabled);
    if (enabled) {
      this.useAmazonPay.set(false);
    }
  }

  onFareAction(
    action: 'continue' | 'book' | 'submit_approval' | 'processing_hold',
  ): void {
    if (action === 'book' || action === 'submit_approval') {
      this.submitCreate();
    }
  }

  onBook(): void {
    this.submitCreate();
  }

  private submitCreate(): void {
    this.paymentError.set(null);
    if (this.isCreating() || this.actionsDisabled() || !this.validateForms()) {
      return;
    }

    const planId =
      Number(this.route.snapshot.paramMap.get('id')) ||
      this.stateService.selectedApiPlan()?.id ||
      0;
    const context = this.stateService.searchContext();
    const travelers = this.stateService.resolveBookingTravelers();
    if (!planId || !travelers.length) return;

    const bookingFor = this.bookingFor();
    const useAmazonPay =
      this.canShowPaymentOptions() &&
      (this.paymentOptionsComp?.useAmazonPay ?? this.useAmazonPay());

    const paymentMethod = resolveEsimCreatePaymentMethod({
      bookingFor,
      useAmazonPay,
      paymentOptions: this.paymentOptions(),
    });

    if (!paymentMethod) {
      this.paymentError.set(
        'Selected payment method is not available for this booking.',
      );
      return;
    }

    const request = buildEsimCreateBookingRequest({
      bookingFor,
      planId,
      travelers,
      paymentMethod,
      tripDate: context?.trip_date,
      trNumber: this.readTrNumber(),
      billingEntity: this.buildBillingEntity(bookingFor),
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
          this.handleCreatedBooking(booking);
        },
        error: () => {
          this.isCreating.set(false);
        },
      });
  }

  onSuccessModalClose(): void {
    this.pendingAmazonPayUrl.set(null);
    this.stateService.closeSuccessModal();
  }

  private handleCreatedBooking(booking: EsimBooking): void {
    if (!booking) {
      return;
    }

    if (booking.creation_outcome === 'amazon_pay_pending') {
      const redirectUrl = booking.amazon_pay?.redirect_url;
      const safeRedirectUrl = this.safeExternalUrl(redirectUrl);
      this.pendingAmazonPayUrl.set(safeRedirectUrl);
      this.stateService.openSuccessModal({
        title: 'ESIM_BOOKING.AMAZON_PAY_PENDING_TITLE',
        icon: '/assets/icons/rihgt.svg',
        subtitle: 'ESIM_BOOKING.AMAZON_PAY_PENDING_SUBTITLE',
        description: safeRedirectUrl
          ? 'ESIM_BOOKING.AMAZON_PAY_PENDING_DESC'
          : 'ESIM_BOOKING.AMAZON_PAY_UNAVAILABLE_DESC',
      });
      return;
    }

    if (
      booking.creation_outcome === 'under_review' ||
      booking.status === 'pending_approval'
    ) {
      this.stateService.openSuccessModal({
        title: 'HOTEL_BOOKING.TRIP_REQUEST',
        icon: '/assets/icons/rihgt.svg',
        subtitle: 'HOTEL_BOOKING.TRIP_REQUEST_SENT',
        description: 'HOTEL_BOOKING.TRIP_REQUEST_DESC',
      });
      return;
    }

    if (booking.creation_outcome === 'hold' || booking.status === 'on_hold') {
      this.stateService.openSuccessModal({
        title: 'ESIM_BOOKING.PROCESSING_HOLD_TITLE',
        icon: '/assets/icons/rihgt.svg',
        subtitle: 'ESIM_BOOKING.HOLD_REQUEST_SENT',
        description: 'ESIM_BOOKING.HOLD_REQUEST_DESC',
      });
      return;
    }

    this.stateService.openSuccessModal({
      title: 'ESIM_BOOKING.BOOKING_CONFIRMED_TITLE',
      icon: '/assets/icons/rihgt.svg',
      subtitle: 'ESIM_BOOKING.BOOKING_SUCCESSFUL_SUBTITLE',
      description: 'ESIM_BOOKING.BOOKING_CONFIRMED_DESC',
    });
  }

  private safeExternalUrl(url: string | null | undefined): string | null {
    if (!url) return null;
    try {
      const parsed = new URL(url);
      return parsed.protocol === 'https:' || parsed.protocol === 'http:'
        ? url
        : null;
    } catch {
      return null;
    }
  }

  private readTrNumber(): string | undefined {
    const value = this.additionalFormComp?.form
      .get('additionalTrNumber')
      ?.value as string | null | undefined;
    const trimmed = value?.trim();
    return trimmed ? trimmed : undefined;
  }

  private buildBillingEntity(
    bookingFor: string,
  ): EsimBillingEntityRequest | undefined {
    if (bookingFor !== 'business' || !this.billingFormComp) return undefined;
    const raw = this.billingFormComp.getFormValue();
    const entity: EsimBillingEntityRequest = {
      bill_to_client: !!raw.billToClient,
    };
    if (raw.reasonForTravel?.trim()) {
      entity.reason_for_travel = raw.reasonForTravel.trim();
    }
    if (raw.travelerRemarks?.trim()) {
      entity.travel_remarks = raw.travelerRemarks.trim();
    }
    return entity;
  }

  onSummaryEdit(): void {
    const productId = this.stateService.selectedApiProduct()?.id;
    if (productId) {
      this.routingUtil.navigate(`esim/details/${productId}`);
      return;
    }
    this.routingUtil.navigate('esim/list');
  }

  private validateForms(): boolean {
    if (this.isBusinessBooking()) {
      const billingForm = this.billingFormComp?.form;
      if (!billingForm) {
        return false;
      }
      billingForm.markAllAsTouched();
      if (billingForm.invalid) {
        return false;
      }
    }

    const additionalForm = this.additionalFormComp?.form;
    if (additionalForm) {
      additionalForm.markAllAsTouched();
      if (additionalForm.invalid) {
        return false;
      }
    }

    return true;
  }
}
