import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  OnInit,
  signal,
  viewChild,
} from '@angular/core';
import { ActivatedRoute } from '@angular/router';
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
  mapBillingEntityToPrefill,
} from 'src/app/shared/components/cards/company-billing-details-form/company-billing-details.model';
import { PaymentOptionsCardComponent } from 'src/app/shared/components/cards/payment-options-card/payment-options-card.component';
import { BookingSuccessModalComponent } from 'src/app/feature/booking-trip/shared/business/booking-success-modal/booking-success-modal.component';
import { BookingService } from 'src/app/feature/booking-trip/pages/flight-bookings/services/booking.service';
import { BookingTripVisibilityService } from 'src/app/feature/booking-trip/shared/services/booking-trip-visibility.service';
import { RoutingUtil } from '../../../../utils/routing.util';
import {
  HolidayBookingStateService,
  HolidayBookingsService,
  HolidayBookingRequest,
  HolidayDetailsFacade,
  HolidaySearchStore,
} from '../../services';
import {
  mapFarePreviewToSummary,
  mapPackageHeaderToCard,
  resolveDefaultInsurancePlanId,
} from '../../utils/holiday-search.utils';

@Component({
  selector: 'app-review-holiday-booking-payment',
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
  templateUrl: './review-holiday-booking-payment.component.html',
  styleUrl: './review-holiday-booking-payment.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ReviewHolidayBookingPaymentComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly routingUtil = inject(RoutingUtil);
  private readonly detailsFacade = inject(HolidayDetailsFacade);
  private readonly searchStore = inject(HolidaySearchStore);
  private readonly bookingsService = inject(HolidayBookingsService);
  private readonly holidayBookingState = inject(HolidayBookingStateService);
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

  readonly holidayId = computed(() => {
    const id = this.route.snapshot.paramMap.get('id');
    return id ? parseInt(id, 10) : 0;
  });

  readonly header = this.detailsFacade.header;
  readonly gallery = this.detailsFacade.gallery;
  readonly farePreview = this.detailsFacade.farePreview;
  readonly fareLoading = this.detailsFacade.fareLoading;
  readonly requiresApproval = computed(
    () => this.header()?.requires_approval || this.farePreview()?.policy?.requires_approval || false,
  );

  readonly bookingDetails = computed<BookingDetail[]>(() => {
    const header = this.header();
    return [
      { key: 'HOLIDAY_DETAILS.TRIP_DATE', value: header?.date_range?.from_label || '' },
      { key: 'HOLIDAY_DETAILS.TRIP_ID', value: header?.id ? `#${header.id}` : '' },
      { key: 'HOLIDAY_DETAILS.TRIP_TYPE', value: this.searchStore.bookingFor() },
    ];
  });

  readonly fareSummary = computed(() =>
    mapFarePreviewToSummary(this.farePreview(), this.searchStore.effectiveAdults()),
  );
  readonly hotelCardData = computed(() =>
    mapPackageHeaderToCard(this.header(), this.gallery()),
  );
  readonly billingPrefill = computed<CompanyBillingPrefill | null>(() => {
    const details = this.detailsFacade.packageDetails();
    if (!details) return null;

    const billingEntity = details.billing_entity;
    const costCenter = details.cost_center ?? billingEntity?.cost_center ?? undefined;
    const invoiceProfile =
      billingEntity?.invoice_profile ??
      (billingEntity?.billing_entity_name ? billingEntity : undefined);

    return mapBillingEntityToPrefill({
      cost_center: costCenter ?? undefined,
      invoice_profile: invoiceProfile
        ? {
            billing_entity_name: invoiceProfile.billing_entity_name,
            billing_entity_code: invoiceProfile.billing_entity_code,
            display_name: invoiceProfile.display_name,
          }
        : undefined,
    });
  });
  readonly travelerNames = computed(() => {
    const fromState = this.holidayBookingState
      .getState()
      ?.travelers?.map((traveler) => traveler.name)
      .filter((name): name is string => !!name)
      .join(', ');
    if (fromState) return fromState;
    return (this.farePreview()?.policy?.travelers ?? [])
      .map((traveler) => traveler.user_name)
      .join(', ');
  });

  ngOnInit(): void {
    const packageId = this.holidayId();
    if (!packageId || !this.searchStore.hasValidSearch()) {
      this.routingUtil.navigate('holidays/list');
      return;
    }

    if (!this.detailsFacade.packageDetails()) {
      this.detailsFacade.loadPackage(packageId);
      return;
    }

    const insuranceId =
      this.detailsFacade.selectedInsurancePlanId() ??
      resolveDefaultInsurancePlanId(this.detailsFacade.insurancePlans());
    if (insuranceId != null) {
      this.detailsFacade.loadFarePreview(packageId, insuranceId);
    }
  }

  onFareAction(action: 'continue' | 'book' | 'submit_approval' | 'processing_hold'): void {
    if (action === 'submit_approval' || action === 'book') {
      this.onBook(action === 'submit_approval');
    }
  }

  goToHolidayList(): void {
    this.routingUtil.navigate('holidays/list');
  }

  onBook(forApproval = false): void {
    const billingForm = this.billingFormComp()?.form;
    if (!billingForm) return;

    billingForm.markAllAsTouched();
    if (billingForm.invalid) return;

    const header = this.header();
    const insurancePlanId = this.detailsFacade.selectedInsurancePlanId();
    if (!header || insurancePlanId == null) return;

    const billingData = this.billingFormComp()?.getFormValue() ?? billingForm.getRawValue();
    const isPersonal = this.bookingTripVisibility.isPersonalBooking();
    const useAmazonPay = this.paymentOptionsComp()?.useAmazonPay ?? false;

    let paymentMethod: 'wallet' | 'amazon' = 'wallet';
    if (isPersonal && useAmazonPay) {
      paymentMethod = 'amazon';
    }

    const storedTravelers = this.holidayBookingState.getState()?.travelers;
    const travelers = storedTravelers?.length
      ? storedTravelers.map((traveler) => ({
          traveler_type: traveler.traveler_type,
          traveler_id: traveler.traveler_id,
        }))
      : this.searchStore.travelerIds().map((id) => ({
          traveler_type: 'user' as const,
          traveler_id: Number(id),
        }));

    const request: HolidayBookingRequest = {
      booking_for: this.searchStore.bookingFor(),
      holiday_package_id: header.id,
      traveler_id: travelers[0]?.traveler_id ?? this.searchStore.travelerId() ?? undefined,
      departure_date: this.searchStore.checkInDate() || header.date_range.from,
      adults: this.searchStore.effectiveAdults(),
      children: this.searchStore.children(),
      travelers,
      has_insurance: true,
      insurance_plan_id: insurancePlanId,
      billing_entity: {
        reason_for_travel: billingData?.reasonForTravel,
        travel_remarks: billingData?.travelerRemarks,
        bill_to_client: billingData?.billToClient ?? false,
      },
      payment_method: paymentMethod,
      booking_status: 'confirmed',
    };

    this.isBooking.set(true);
    this.bookingsService
      .createBooking(request)
      .pipe(
        finalize(() => this.isBooking.set(false)),
        catchError(() => EMPTY),
      )
      .subscribe((response) => {
        if (!response?.success) {
          this.showBookingError(response?.message);
          return;
        }

        if (forApproval) {
          this.bookingService.openApprovalModal({
            title: 'HOLIDAY_DETAILS.TRIP_REQUEST',
            icon: '/assets/icons/rihgt.svg',
            subtitle: 'HOLIDAY_DETAILS.TRIP_REQUEST_SENT',
            description: 'HOLIDAY_DETAILS.TRIP_REQUEST_DESC',
          });
          return;
        }

        const amazonRedirect = response.data?.amazon_pay?.redirect_url ?? null;
        this.pendingAmazonPayUrl.set(amazonRedirect);

        this.bookingService.openBookingModal({
          title: 'HOLIDAY_DETAILS.BOOKING_COMPLETED',
          subtitle: 'HOLIDAY_DETAILS.BOOKING_SUCCESSFULLY_COMPLETED',
          description: 'HOLIDAY_DETAILS.BOOKING_CONFIRMED_DESC',
        });
      });
  }

  private showBookingError(message?: string): void {
    const errorMsg =
      message?.trim() ||
      this.translate.instant('HOLIDAY_DETAILS.BOOKING_FAILED');
    this.toastr.error(errorMsg, '', { timeOut: 5000 });
  }
}
