import { Component, inject, ViewChild, OnInit, computed, signal, DestroyRef } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { ActivatedRoute, Router } from '@angular/router';
import { toSignal, takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { map } from 'rxjs/operators';
import { catchError, of } from 'rxjs';

import { BookingPageHeadComponent } from 'src/app/shared/components/booking-page-head/booking-page-head.component';
import { BookingSummaryCardComponent } from 'src/app/feature/booking-trip/shared/business/booking-summary-card/booking-summary-card.component';
import { LineDetailsCardComponent } from 'src/app/shared/components/cards/line-details-card/line-details-card.component';
import { FareSummaryComponent } from 'src/app/feature/booking-trip/shared/business/fare-summary/fare-summary.component';
import { CompanyBillingDetailsFormComponent } from 'src/app/shared/components/cards/company-billing-details-form/company-billing-details-form.component';
import {
  mapBillingEntityToPrefill,
  type BillingEntityApiDto,
  type CompanyBillingPrefill,
} from 'src/app/shared/components/cards/company-billing-details-form/company-billing-details.model';
import { PaymentOptionsCardComponent } from 'src/app/shared/components/cards/payment-options-card/payment-options-card.component';
import { BookingSuccessModalComponent } from 'src/app/feature/booking-trip/shared/business/booking-success-modal/booking-success-modal.component';

import { ToastNotificationService } from 'src/app/shared/services/toast-notification.service';
import { BookingTripVisibilityService } from 'src/app/feature/booking-trip/shared/services/booking-trip-visibility.service';
import { HotelSearchFacade } from 'src/app/feature/booking-trip/pages/hotel-booking/services/state/hotel-search.facade';
import { HotelSearchService } from 'src/app/feature/booking-trip/pages/hotel-booking/services/api/hotel-search.service';
import { BookingStateService } from 'src/app/feature/booking-trip/pages/flight-bookings/services/state/booking.state';
import { mapTripBookingTypeToServiceBookingFor } from 'src/app/feature/booking-trip/shared/utils/trip-booking-type.util';
import { Traveler } from 'src/app/feature/booking-trip/pages/hotel-booking/services/models/hotel-search.models';
import { RoutingUtil } from 'src/app/feature/booking-trip/utils/routing.util';

import { ExcursionBookingService } from '../../services/excursion-booking.service';
import { ExcursionBookingStore } from '../../state/excursion-booking.store';
import { asRecord, toExcursionCardData } from '../../utils/excursion.util';

@Component({
  selector: 'app-review-excursion-booking-payment',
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
  templateUrl: './review-excursion-booking-payment.component.html',
  styleUrl: './review-excursion-booking-payment.component.css',
})
export class ReviewExcursionBookingPaymentComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly routingUtil = inject(RoutingUtil);
  private readonly destroyRef = inject(DestroyRef);
  private readonly toastService = inject(ToastNotificationService);
  private readonly hotelSearchFacade = inject(HotelSearchFacade);
  private readonly hotelSearchService = inject(HotelSearchService);
  private readonly bookingState = inject(BookingStateService);
  private readonly bookingTripVisibility = inject(BookingTripVisibilityService);

  readonly bookingService = inject(ExcursionBookingService);
  readonly bookingStore = inject(ExcursionBookingStore);

  @ViewChild(CompanyBillingDetailsFormComponent) billingFormComp?: CompanyBillingDetailsFormComponent;
  @ViewChild(PaymentOptionsCardComponent) paymentOptions?: PaymentOptionsCardComponent;

  readonly canShowPaymentOptions = this.bookingTripVisibility.canShowPaymentOptions;
  readonly isPersonalBooking = this.bookingTripVisibility.isPersonalBooking;

  readonly useCorporateWallet = signal(false);
  readonly pendingAmazonPayUrl = signal<string | null>(null);
  readonly travelers = signal<Traveler[]>([]);

  readonly id = toSignal(this.route.paramMap.pipe(map((p) => p.get('id'))), {
    initialValue: null as string | null,
  });

  readonly bookingDetails = this.bookingService.bookingDetails;
  readonly baseFare = this.bookingService.baseFare;
  readonly baseFareParams = this.bookingService.baseFareParams;
  readonly otherServices = this.bookingService.otherServices;
  readonly discounts = this.bookingService.discounts;
  readonly totalCost = this.bookingService.totalCost;
  readonly currency = this.bookingService.currency;

  readonly excursionCardData = computed(() =>
    toExcursionCardData(this.bookingService.reviewExcursionData()),
  );

  /** Prefill billing entity + cost center from activity details API. */
  readonly billingPrefill = computed<CompanyBillingPrefill | null>(() => {
    const details = this.bookingStore.details();
    if (!details) {
      return null;
    }

    const billingEntity = asRecord(details['billing_entity']) as BillingEntityApiDto;
    const topLevelCostCenter = asRecord(details['cost_center']);
    const hasTopLevelCostCenter = Object.keys(topLevelCostCenter).length > 0;

    return mapBillingEntityToPrefill({
      cost_center: hasTopLevelCostCenter
        ? (topLevelCostCenter as BillingEntityApiDto['cost_center'])
        : billingEntity.cost_center,
      invoice_profile: billingEntity.invoice_profile,
    });
  });

  readonly primaryTraveler = computed(() => this.travelers()[0] ?? null);

  readonly primaryTravelerName = computed(() => {
    const traveler = this.primaryTraveler() as (Traveler & { data?: any }) | null;
    if (traveler?.name) return traveler.name;

    const data = traveler?.data as
      | { first_name?: string; middle_name?: string; last_name?: string }
      | undefined;
    const parts = [data?.first_name, data?.middle_name, data?.last_name].filter(Boolean);
    if (parts.length) return parts.join(' ');

    return 'N/A';
  });

  /** After booking / approval → home-search Excursion tab (not list). */
  readonly homeRedirectPath = computed(() => this.routingUtil.buildRoute('excursion'));

  readonly approvalRedirectPath = computed(() => this.homeRedirectPath());

  ngOnInit(): void {
    this.bookingService.setStep(3);
    this.fetchTravelers();
    const id = Number(this.id());
    if (id) {
      const type = this.route.snapshot.queryParamMap.get('type');
      this.bookingStore.hydrateForActivity(
        id,
        type === 'dining' ? 'dining' : type === 'movie' ? 'movie' : undefined,
      );
      if (!this.bookingStore.details()) {
        this.bookingStore.loadDetails();
      }
      if (type !== 'movie') {
        this.bookingStore.loadFarePreview();
      } else {
        // Paint the persisted quote first, then let the API confirm the amount
        // the traveler is about to pay.
        const travelerCount =
          this.bookingStore.context()?.travelers?.length ||
          this.bookingStore.context()?.adults ||
          1;
        this.bookingService.ensureMovieFare(travelerCount);
        this.bookingStore.loadMovieFarePreview();
      }
    }
  }

  /** Preserves previous BookingSummaryCard internal edit navigation */
  onBookingSummaryEditClick(): void {
    this.router.navigate(['/alma/booking-trip/hotels/list']);
  }

  onFareAction(action: 'continue' | 'book' | 'submit_approval' | 'processing_hold'): void {
    if (this.bookingStore.bookingLoading()) {
      return;
    }
    if (action === 'processing_hold') {
      this.submitBooking({ bookingStatus: 'hold' });
      return;
    }
    if (action === 'submit_approval') {
      this.submitBooking({ forApproval: true });
      return;
    }
    if (action === 'book') {
      this.submitBooking();
    }
  }

  onBook(): void {
    this.submitBooking();
  }

  onApprovalModalClose(): void {
    this.bookingService.closeApprovalModal();
  }

  private fetchTravelers(): void {
    this.hotelSearchService
      .getTravelers(
        this.bookingState.corporateId(),
        mapTripBookingTypeToServiceBookingFor(this.bookingState.bookingType()),
      )
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        catchError(() => of(null)),
      )
      .subscribe((response) => {
        if (response?.data && Array.isArray(response.data)) {
          this.travelers.set(response.data as Traveler[]);
        }
      });
  }

  private submitBooking(
    options: { forApproval?: boolean; bookingStatus?: 'hold' } = {},
  ): void {
    // Central guard for onBook / onFareAction so a second click cannot start
    // another POST /bookings while the first request is still in flight.
    if (this.bookingStore.bookingLoading()) {
      return;
    }

    const billingForm = this.billingFormComp?.form;

    if (!billingForm) return;

    billingForm.markAllAsTouched();

    if (billingForm.invalid) {
      this.toastService.error({ messageKey: 'HOTEL_BOOKING.BILLING_FORM_INVALID' });
      return;
    }

    const bookingFor = this.bookingStore.context()?.bookingFor;
    const useAmazonPay = this.paymentOptions?.useAmazonPay === true;
    const isHold = options.bookingStatus === 'hold';

    this.bookingStore
      .createBooking({
        bookingStatus: isHold ? 'hold' : undefined,
        paymentMethod:
          isHold
            ? undefined
            : bookingFor === 'personal' && useAmazonPay
              ? 'amazon'
              : 'wallet',
      })
      .subscribe((booking) => {
        if (!booking) {
          return;
        }

        if (options.forApproval || this.bookingService.isApprovalRequired()) {
          this.bookingService.openApprovalModal({
            title: 'HOTEL_BOOKING.TRIP_REQUEST',
            icon: '/assets/icons/rihgt.svg',
            subtitle: 'HOTEL_BOOKING.TRIP_REQUEST_SENT',
            description: 'HOTEL_BOOKING.TRIP_REQUEST_DESC',
          });
          return;
        }

        const amazonRedirect =
          (booking as Record<string, unknown>)?.['amazon_pay'] != null
            ? String(
                (
                  (booking as Record<string, unknown>)['amazon_pay'] as Record<
                    string,
                    unknown
                  >
                )?.['redirect_url'] ?? '',
              ) || null
            : null;
        this.pendingAmazonPayUrl.set(amazonRedirect);

        const tripName = this.bookingService.reviewExcursionData().name;
        this.bookingService.openBookingModal({
          title: 'HOTEL_BOOKING.BOOKING_COMPLETED',
          subtitle: 'HOTEL_BOOKING.BOOKING_SUCCESSFULLY_COMPLETED',
          description: `Your '${tripName}' trip has been booked. We're thrilled to have you on board and look forward to you enjoying a smooth and enjoyable travel experience.`,
        });
      });
  }
}
