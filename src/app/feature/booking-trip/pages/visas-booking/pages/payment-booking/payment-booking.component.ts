import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  OnInit,
  signal,
  viewChild,
} from '@angular/core';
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
import { CompanyBillingDetailsFormComponent } from 'src/app/shared/components/cards/company-billing-details-form/company-billing-details-form.component';
import {
  CompanyBillingPrefill,
  mapBillingEntityToPrefill,
} from 'src/app/shared/components/cards/company-billing-details-form/company-billing-details.model';
import { PaymentOptionsCardComponent } from 'src/app/shared/components/cards/payment-options-card/payment-options-card.component';
import { BookingSuccessModalComponent } from 'src/app/feature/booking-trip/shared/business/booking-success-modal/booking-success-modal.component';
import { BookingService } from 'src/app/feature/booking-trip/pages/flight-bookings/services/booking.service';
import { BookingTripVisibilityService } from 'src/app/feature/booking-trip/shared/services/booking-trip-visibility.service';
import { RoutingUtil } from 'src/app/feature/booking-trip/utils/routing.util';
import {
  VisaBookingStateService,
  VisaBookingsService,
  VisaDetailsFacade,
  VisaDocumentsStore,
  VisaSearchStore,
} from '../../services';
import { mapFarePreviewToSummary } from '../../utils/visa-search.utils';
import { buildVisaBookingRequest } from '../../utils/visa-booking.utils';

@Component({
  selector: 'app-payment-booking',
  standalone: true,
  imports: [
    CommonModule,
    TranslateModule,
    BookingPageHeadComponent,
    BookingSummaryCardComponent,
    LineDetailsCardComponent,
    FareSummaryComponent,
    CompanyBillingDetailsFormComponent,
    PaymentOptionsCardComponent,
    BookingSuccessModalComponent,
  ],
  templateUrl: './payment-booking.component.html',
  styleUrl: './payment-booking.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PaymentBookingComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly routingUtil = inject(RoutingUtil);
  private readonly detailsFacade = inject(VisaDetailsFacade);
  private readonly searchStore = inject(VisaSearchStore);
  private readonly bookingStateService = inject(VisaBookingStateService);
  private readonly documentsStore = inject(VisaDocumentsStore);
  private readonly bookingsService = inject(VisaBookingsService);
  readonly bookingService = inject(BookingService);
  private readonly bookingTripVisibility = inject(BookingTripVisibilityService);
  private readonly translate = inject(TranslateService);
  private readonly toastr = inject(ToastrService);

  private readonly billingFormComp = viewChild(CompanyBillingDetailsFormComponent);
  private readonly paymentOptionsComp = viewChild(PaymentOptionsCardComponent);

  readonly isBooking = signal(false);
  readonly useCorporateWallet = signal(false);
  readonly pendingAmazonPayUrl = signal<string | null>(null);
  readonly canShowPaymentOptions = this.bookingTripVisibility.canShowPaymentOptions;

  readonly destinationId = computed(() => {
    const id = this.route.snapshot.paramMap.get('id');
    return id ? parseInt(id, 10) : 0;
  });

  readonly destination = this.detailsFacade.destination;
  readonly farePreview = this.detailsFacade.farePreview;
  readonly fareLoading = this.detailsFacade.fareLoading;
  readonly requiresApproval = computed(
    () =>
      this.farePreview()?.policy?.requires_approval ||
      this.destination()?.policy?.requires_approval ||
      false,
  );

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

  readonly billingPrefill = computed<CompanyBillingPrefill | null>(() => {
    const details = this.detailsFacade.destinationDetails();
    if (!details) return null;

    const billingEntity = details.billing_entity;
    const costCenter =
      details.cost_center ?? billingEntity?.cost_center ?? undefined;

    const invoiceProfile = billingEntity?.invoice_profile;
    const billingEntityName =
      invoiceProfile?.billing_entity_name?.trim() ||
      invoiceProfile?.display_name?.trim() ||
      billingEntity?.billing_entity_name?.trim() ||
      billingEntity?.display_name?.trim() ||
      '';

    return mapBillingEntityToPrefill({
      cost_center: costCenter
        ? {
            id: costCenter.id,
            code: costCenter.code,
            name: costCenter.name,
            budget: costCenter.budget,
            amount: costCenter.amount,
          }
        : undefined,
      invoice_profile: billingEntityName
        ? {
            id: invoiceProfile?.id ?? billingEntity?.id,
            billing_entity_name: billingEntityName,
            billing_entity_code:
              invoiceProfile?.billing_entity_code ||
              billingEntity?.billing_entity_code,
            display_name:
              invoiceProfile?.display_name || billingEntity?.display_name,
          }
        : undefined,
    });
  });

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

    const details = this.detailsFacade.destinationDetails();
    if (!details || details.id !== id) {
      this.detailsFacade.loadDestination(id);
      return;
    }

    // Ensure billing fields are present; reload if destination was cached without them.
    if (!details.cost_center && !details.billing_entity) {
      this.detailsFacade.loadDestination(id);
      return;
    }

    const planId =
      this.detailsFacade.selectedPlanId() ?? details.plans?.[0]?.id ?? null;
    if (planId != null && !this.detailsFacade.farePreview()) {
      this.detailsFacade.loadFarePreview(planId, id);
    }
  }

  onBookingSummaryEditClick(): void {
    this.routingUtil.navigate('visas/list');
  }

  onFareAction(
    action: 'continue' | 'book' | 'submit_approval' | 'processing_hold',
  ): void {
    if (action === 'submit_approval' || action === 'book') {
      this.onBook(action === 'submit_approval');
    }
  }

  onBook(forApproval = false): void {
    const billingForm = this.billingFormComp()?.form;
    if (!billingForm) return;

    billingForm.markAllAsTouched();
    if (billingForm.invalid) return;

    const destination = this.destination();
    const planId = this.detailsFacade.selectedPlanId();
    if (!destination || planId == null) return;

    const billingData =
      this.billingFormComp()?.getFormValue() ?? billingForm.getRawValue();
    const isPersonal = this.bookingTripVisibility.isPersonalBooking();
    const useAmazonPay = this.paymentOptionsComp()?.useAmazonPay ?? false;

    let paymentMethod: 'wallet' | 'amazon' = 'wallet';
    if (isPersonal && useAmazonPay) {
      paymentMethod = 'amazon';
    }

    const request = buildVisaBookingRequest({
      searchStore: this.searchStore,
      documentsStore: this.documentsStore,
      bookingState: this.bookingStateService.getState(),
      destinationId: destination.id,
      locationId: destination.location_id,
      visaPlanId: planId,
      bookingStatus: 'confirmed',
      paymentMethod,
      billingEntity: {
        cost_center_id:
          this.detailsFacade.destinationDetails()?.cost_center?.id ??
          this.detailsFacade.destinationDetails()?.billing_entity?.cost_center
            ?.id,
        invoice_profile_id:
          this.detailsFacade.destinationDetails()?.billing_entity
            ?.invoice_profile?.id ??
          this.detailsFacade.destinationDetails()?.billing_entity?.id,
        reason_for_travel: billingData?.reasonForTravel,
        travel_remarks: billingData?.travelerRemarks,
        bill_to_client: billingData?.billToClient ?? false,
      },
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

    this.isBooking.set(true);
    this.bookingsService
      .createBooking(request)
      .pipe(
        finalize(() => this.isBooking.set(false)),
        catchError(() => EMPTY),
      )
      .subscribe((response) => {
        if (!response?.success && response?.success !== undefined) {
          this.showBookingError(response?.message);
          return;
        }

        const outcome = response?.data?.creation_outcome;
        const needsApproval =
          forApproval ||
          outcome === 'pending_approval' ||
          this.requiresApproval();

        if (needsApproval && forApproval) {
          this.bookingService.openApprovalModal({
            title: 'VISA_BOOKING.TRIP_REQUEST',
            icon: '/assets/icons/rihgt.svg',
            subtitle: 'VISA_BOOKING.TRIP_REQUEST_SENT',
            description: 'VISA_BOOKING.TRIP_REQUEST_DESC',
          });
          return;
        }

        const amazonRedirect = response?.data?.amazon_pay?.redirect_url ?? null;
        this.pendingAmazonPayUrl.set(amazonRedirect);

        this.bookingService.openBookingModal({
          title: 'VISA_BOOKING.BOOKING_COMPLETED',
          subtitle: 'VISA_BOOKING.VISA_APPLICATION_SUCCESSFULLY_COMPLETED',
          description: 'VISA_BOOKING.VISA_BOOKING_SUCCESS_DESC',
        });
      });
  }

  private showBookingError(message?: string): void {
    const errorMsg =
      message?.trim() ||
      this.translate.instant('VISA_BOOKING.BOOKING_FAILED');
    this.toastr.error(errorMsg, '', { timeOut: 5000 });
  }
}
