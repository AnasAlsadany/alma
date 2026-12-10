import {
  ChangeDetectionStrategy, Component, DestroyRef, OnInit, computed, effect, inject, signal, untracked, viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { EMPTY, catchError, finalize, of, retry } from 'rxjs';
import { BookingDetail, BookingPageHeadComponent } from 'shared/components/booking-page-head/booking-page-head.component';
import { PaymentOptionsCardComponent } from 'shared/components/cards/payment-options-card/payment-options-card.component';
import { LineDetailsCardComponent } from 'shared/components/cards/line-details-card/line-details-card.component';
import { CompanyBillingDetailsFormComponent } from 'src/app/shared/components/cards/company-billing-details-form/company-billing-details-form.component';
import {
  CompanyBillingPrefill,
  mapBillingEntityToPrefill,
} from 'src/app/shared/components/cards/company-billing-details-form/company-billing-details.model';
import { BookingSuccessModalComponent } from 'booking-trip-shared/business/booking-success-modal/booking-success-modal.component';
import { ToastNotificationService } from 'shared/services/toast-notification.service';
import { ErrorHandlerService } from 'core/services/error-handler.service';
import { CruiseBookingService } from '../../../../shared/services/cruise-booking.service';
import {
  CruiseBookingsService, CruiseCheckoutService, CruiseSearchFacade, CruiseSearchStore, buildCruiseCheckoutRequest, resolveCruiseTravelerId,
} from '../../../../services';
import { CruiseBookingRequest } from '../../../../services/models/cruise-booking-request.model';
import { buildCruiseBookingRequest } from '../../../../utils/cruise-booking-payload.util';
import { BookingTripVisibilityService } from 'src/app/feature/booking-trip/shared/services/booking-trip-visibility.service';

interface ApproversForm {
  ahmed: FormControl<boolean>;
  fatima: FormControl<boolean>;
  khalid: FormControl<boolean>;
}

interface PaymentFormControls {
  billToClient: FormControl<boolean>;
  additionalTrNumber: FormControl<string>;
  approvers: FormGroup<ApproversForm>;
  paymentMethod: FormControl<string>;
  selectedCard: FormControl<string>;
}

@Component({
  selector: 'app-step-payment',
  standalone: true,
  imports: [
    TranslateModule,
    ReactiveFormsModule,
    BookingPageHeadComponent,
    PaymentOptionsCardComponent,
    LineDetailsCardComponent,
    CompanyBillingDetailsFormComponent,
    BookingSuccessModalComponent,
  ],
  templateUrl: './step-payment.component.html',
  styleUrls: ['./step-payment.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StepPaymentComponent implements OnInit {
  private readonly paymentOptionsComp = viewChild(PaymentOptionsCardComponent);
  private readonly billingFormComp = viewChild(CompanyBillingDetailsFormComponent);

  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);
  private readonly checkoutService = inject(CruiseCheckoutService);
  private readonly cruiseBookingsService = inject(CruiseBookingsService);
  private readonly searchStore = inject(CruiseSearchStore);
  private readonly searchFacade = inject(CruiseSearchFacade);
  private readonly toastService = inject(ToastNotificationService);
  private readonly errorHandler = inject(ErrorHandlerService);
  private readonly bookingTripVisibility = inject(BookingTripVisibilityService);

  readonly bookingService = inject(CruiseBookingService);

  paymentForm!: FormGroup<PaymentFormControls>;

  bookingDetails: BookingDetail[] = [
    { key: 'Trip Date', value: '22 Jun 2025' },
    { key: 'Trip ID', value: '#1120' },
    { key: 'Trip Type', value: 'Business' },
  ];

  readonly travelerDisplayName = computed(() => {
    const ids = this.searchStore.travelerIds();
    const travelers = this.searchFacade.bookableTravelers();
    const selected = travelers.filter((t) =>
      ids.some((id) => String(id) === String(t.id)),
    );
    if (!selected.length) return 'N/A';
    const first = selected[0].name || selected[0].displayName || 'N/A';
    return selected.length > 1 ? `${first} +${selected.length - 1}` : first;
  });

  readonly billingPrefill = computed<CompanyBillingPrefill | null>(() =>
    mapBillingEntityToPrefill(this.bookingService.checkoutContext()?.billing_entity),
  );

  tripName = 'Caribbean Sea Trip';
  walletBalance = 2300;
  useCorporateWallet = false;
  /** Amazon Pay redirect_url returned for Personal bookings; opened on modal OK. */
  readonly pendingAmazonPayUrl = signal<string | null>(null);

  private lastHandledSubmitTrigger = 0;
  private lastHandledApprovalTrigger = 0;

  constructor() {
    effect(() => {
      const trigger = this.bookingService.paymentSubmitTrigger();
      if (trigger <= this.lastHandledSubmitTrigger) {
        return;
      }
      this.lastHandledSubmitTrigger = trigger;
      untracked(() => this.onBook());
    });

    effect(() => {
      const trigger = this.bookingService.approvalSubmitTrigger();
      if (trigger <= this.lastHandledApprovalTrigger) {
        return;
      }
      this.lastHandledApprovalTrigger = trigger;
      untracked(() => this.onBook({ forApproval: true }));
    });
  }

  ngOnInit(): void {
    this.bookingService.setStep(6);
    this.lastHandledSubmitTrigger = this.bookingService.paymentSubmitTrigger();
    this.lastHandledApprovalTrigger = this.bookingService.approvalSubmitTrigger();
    this.initForm();
    if (!this.searchFacade.travelersLoaded()) {
      this.searchFacade.loadTravelers();
    }
    this.ensureCheckoutContext();
    this.syncHeaderFromCheckout();
  }

  onCorporateWalletChange(checked: boolean): void {
    this.useCorporateWallet = checked;
    this.paymentForm.patchValue({
      paymentMethod: checked ? 'corporate_wallet' : 'card',
    });
  }

  onBook(options?: { forApproval?: boolean }): void {
    if (this.bookingService.isSubmitting()) {
      return;
    }

    const forApproval = options?.forApproval === true;

    if (!this.validateBookingData()) {
      return;
    }

    if (!this.validateForms(forApproval)) {
      return;
    }

    let request: CruiseBookingRequest;
    try {
      request = this.buildBookingRequest(forApproval);
    } catch {
      this.toastService.error({ messageKey: 'CRUISE_BOOKING.BOOKING_FAILED' });
      return;
    }

    this.submitBooking(request, { forApproval });
  }

  private initForm(): void {
    this.paymentForm = this.fb.group({
      billToClient: this.fb.nonNullable.control(false),
      additionalTrNumber: this.fb.nonNullable.control(''),
      approvers: this.fb.group({
        ahmed: this.fb.nonNullable.control(false),
        fatima: this.fb.nonNullable.control(false),
        khalid: this.fb.nonNullable.control(false),
      }),
      paymentMethod: this.fb.nonNullable.control('corporate_wallet', Validators.required),
      selectedCard: this.fb.nonNullable.control(''),
    });
  }

  private validateForms(forApproval = false): boolean {
    const billingForm = this.billingFormComp()?.form;
    billingForm?.markAllAsTouched();
    this.paymentForm.markAllAsTouched();

    if (!billingForm || billingForm.invalid) {
      this.toastService.error({ messageKey: 'ERRORS.FILL_REQUIRED_FIELDS' });
      return false;
    }

    if (this.paymentForm.invalid) {
      this.toastService.error({ messageKey: 'ERRORS.FILL_REQUIRED_FIELDS' });
      return false;
    }

    if (forApproval) {
      return true;
    }

    if (!this.bookingTripVisibility.requiresPaymentValidation()) {
      return true;
    }

    if (!this.useCorporateWallet) {
      const cardForm = this.paymentOptionsComp()?.cardForm;
      cardForm?.markAllAsTouched();
      if (cardForm?.invalid) {
        this.toastService.error({ messageKey: 'ERRORS.FILL_REQUIRED_FIELDS' });
        return false;
      }
    }

    return true;
  }

  private validateBookingData(): boolean {
    const itineraryId = this.getItineraryId();
    const roomId = this.bookingService.selectedRoomProductId();

    if (!itineraryId || !roomId) {
      this.toastService.error({ messageKey: 'CRUISE_BOOKING.MISSING_BOOKING_DATA' });
      return false;
    }

    if (!this.searchStore.travelerIds().length) {
      this.toastService.error({ messageKey: 'CRUISE_BOOKING.MISSING_TRAVELERS' });
      return false;
    }

    return true;
  }

  private buildBookingRequest(forApproval = false): CruiseBookingRequest {
    const isPersonal = this.bookingTripVisibility.isPersonalBooking();
    const useAmazonPay = this.paymentOptionsComp()?.useAmazonPay ?? false;

    return buildCruiseBookingRequest({
      itineraryId: this.getItineraryId(),
      bookingFlow: this.bookingService,
      searchStore: this.searchStore,
      searchFacade: this.searchFacade,
      billingForm: this.billingFormComp()!.form,
      paymentForm: null,
      // For personal: follow the user's wallet selection. For others: util forces use_wallet=true.
      useWallet: isPersonal ? this.useCorporateWallet : true,
      bookingStatus: 'confirmed',
      forApproval,
      bookingFor: 'business',
      isPersonalBooking: isPersonal,
      useAmazonPay,
    });
  }

  private submitBooking(
    request: CruiseBookingRequest,
    options?: { forApproval?: boolean },
  ): void {
    this.bookingService.isSubmitting.set(true);

    this.cruiseBookingsService
      .bookCruise(request)
      .pipe(
        finalize(() => this.bookingService.isSubmitting.set(false)),
        catchError((error: unknown) => {
          if (error instanceof HttpErrorResponse) {
            if (error.status === 0) {
              this.toastService.error({ messageKey: 'CRUISE_BOOKING.BOOKING_FAILED' });
            } else {
              this.errorHandler.handleError(error, 'submitBooking', true);
            }
          } else {
            this.toastService.error({ messageKey: 'CRUISE_BOOKING.BOOKING_FAILED' });
          }
          return EMPTY;
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((response) => {
        if (response) {
          if (options?.forApproval) {
            this.bookingService.openApprovalModal();
            return;
          }

          const amazonRedirect =
            (response as { data?: { amazon_pay?: { redirect_url?: string } } })?.data
              ?.amazon_pay?.redirect_url ?? null;
          this.pendingAmazonPayUrl.set(amazonRedirect);

          this.toastService.success({ messageKey: 'CRUISE_BOOKING.BOOKING_SUCCESS' });
          this.bookingService.openModal({
            title: 'CRUISE_BOOKING.BOOKING_COMPLETED',
            subtitle: 'CRUISE_BOOKING.BOOKING_SUCCESSFULLY_COMPLETED',
            description: 'CRUISE_BOOKING.BOOKING_CONFIRMED_DESC',
          });
        } else {
          this.toastService.error({ messageKey: 'CRUISE_BOOKING.BOOKING_FAILED' });
        }
      });
  }

  private ensureCheckoutContext(): void {
    const itineraryId = this.getItineraryId();
    const roomId = this.bookingService.selectedRoomProductId();
    if (!itineraryId || !roomId || this.bookingService.checkoutContext()?.trip_summary?.name) {
      this.syncHeaderFromCheckout();
      return;
    }

    const travelerId = resolveCruiseTravelerId(this.searchStore.searchCriteria());

    this.checkoutService
      .getCheckoutContext(
        buildCruiseCheckoutRequest({
          itinerary_id: itineraryId,
          room_id: roomId,
          stateroom_id: this.bookingService.selectedStateroomId(),
          stateroom_number: this.bookingService.selectedStateroomNumber(),
          insurance_plan_id: this.bookingService.selectedInsurancePlanId(),
          traveler_id: travelerId,
        }),
      )
      .pipe(
        retry({ count: 2, delay: 1000 }),
        takeUntilDestroyed(this.destroyRef),
        catchError(() => of(null)),
      )
      .subscribe((context) => {
        if (context) {
          this.bookingService.setCheckoutContext(context);
        }
        this.syncHeaderFromCheckout();
      });
  }

  private syncHeaderFromCheckout(): void {
    const summary = this.bookingService.checkoutTripSummary();
    const itineraryId = this.getItineraryId();

    if (summary?.name) {
      this.tripName = summary.name;
    }

    this.bookingDetails = [
      {
        key: 'Trip Date',
        value: summary?.departure_date ?? this.bookingDetails[0].value,
      },
      {
        key: 'Trip ID',
        value: itineraryId ? `#${itineraryId}` : this.bookingDetails[1].value,
      },
      { key: 'Trip Type', value: 'Business' },
    ];
  }

  private getItineraryId(): number {
    return Number(this.route.parent?.snapshot.paramMap.get('id')) || 0;
  }
}
