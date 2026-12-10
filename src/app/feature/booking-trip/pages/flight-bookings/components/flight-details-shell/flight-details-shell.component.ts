import { Component, inject, computed, signal, OnInit, OnDestroy, effect } from '@angular/core';
import { RouterOutlet, Router, ActivatedRoute } from '@angular/router';
import { FareSummaryComponent } from '../../../../shared/business/fare-summary/fare-summary.component';
import { BookingService } from '../../services/booking.service';
import { BookingSuccessModalComponent } from '../../../../shared/business/booking-success-modal/booking-success-modal.component';
import { BookingFacade } from '../../services/state/booking.facade';
import { FlightDetailsFacade } from '../../services/state/flight-details.facade';
import { DialogComponent } from '../../../../shared/ui/dialog/dialog.component';
import { SessionExpiredDialogComponent } from '../session-expired-dialog/session-expired-dialog.component';
import { RoutingUtil } from '../../../../utils/routing.util';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { BookingTripVisibilityService } from '../../../../shared/services/booking-trip-visibility.service';

@Component({
    selector: 'app-flight-details-shell',
    standalone: true,
    imports: [
        RouterOutlet,
        FareSummaryComponent,
        BookingSuccessModalComponent,
        DialogComponent,
        SessionExpiredDialogComponent
    ],
    template: `
    <div class="row g-4">
      <div class="col-12 col-lg-9">
        <router-outlet></router-outlet>
      </div>

      <div class="col-12 col-lg-3">
        <div class="sticky-wrapper">
          <app-fare-summary
            [currentStep]="bookingService.currentStep()"
            [bookingType]="'flight'"
            [titleKey]="'FLIGHT_BOOKING.FARE_SUMMARY_CARD_TITLE'"
            [baseFareTranslateParams]="bookingFacade.fareSummaryBaseFareTranslateParams()"
            [requiresApproval]="requiresApproval()"
            [baseFare]="bookingFacade.baseFare()"
            [otherServices]="bookingFacade.otherServices()"
            [discounts]="{ percentage: 0, amount: 0 }"
            [totalCost]="fareTotal()"
            [currency]="bookingFacade.currency()"
            [isBookDisabled]="isBookDisabled()"
            [isLoading]="isLoading()"
            [errorMessage]="errorMessage()"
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

    <!-- Session Expired Dialog -->
    <app-dialog
      [open]="bookingService.isSessionExpired()"
      (close)="onSessionExpiredClose()"
      [width]="'520px'">
      <app-session-expired-dialog
        (newSearch)="onSessionExpiredNewSearch()"
        (refresh)="onSessionExpiredRefresh()">
      </app-session-expired-dialog>
    </app-dialog>
  `,
    styles: [`
    .sticky-wrapper {
      position: sticky;
      top: 192px !important;
      width: 100%;
    }
  `]
})
export class FlightDetailsShellComponent implements OnInit, OnDestroy {
    bookingService = inject(BookingService);
    router = inject(Router);
    route = inject(ActivatedRoute);
    readonly bookingFacade = inject(BookingFacade);
    private readonly flightDetailsFacade = inject(FlightDetailsFacade);
    private readonly routingUtil = inject(RoutingUtil);
    private readonly toastr = inject(ToastrService);
    private readonly translate = inject(TranslateService);
    private readonly bookingTripVisibility = inject(BookingTripVisibilityService);

    isLoading = signal<boolean>(false);
    errorMessage = signal<string | null>(null);
    readonly fareTotal = this.bookingFacade.fareSummaryTotal;
    readonly requiresApproval = this.flightDetailsFacade.requiresApproval;

    readonly bookNowModalOpen = signal(false);
    readonly processHoldModalOpen = signal(false);
    readonly approvalModalOpen = signal(false);
    private readonly pendingBookingId = signal<number | null>(null);
    /** Amazon Pay redirect_url returned by the API for Personal bookings. */
    readonly pendingAmazonPayUrl = signal<string | null>(null);

    isBookDisabled = computed(() => {
        const currentStep = this.bookingService.currentStep();
        if (currentStep === 4) {
            if (!this.bookingFacade.isBillingValid()) {
                return true;
            }
            if (this.bookingTripVisibility.requiresPaymentValidation() && !this.bookingFacade.isPaymentValid()) {
                return true;
            }
            return false;
        }
        return false;
    });

    private readonly syncApprovalRequired = effect(() => {
        this.bookingService.isApprovalRequired.set(this.requiresApproval());
    });

    ngOnInit(): void {
        this.bookingService.startSessionCheck();
        this.loadFlightFromRoute(this.resolveFlightIdFromRoute());
        this.route.parent?.paramMap.subscribe(() => {
            this.loadFlightFromRoute(this.resolveFlightIdFromRoute());
        });
    }

    private resolveFlightIdFromRoute(): number | null {
        let current: ActivatedRoute | null = this.route;
        while (current) {
            const idParam = current.snapshot.paramMap.get('id');
            if (idParam) {
                const flightId = Number(idParam);
                if (!Number.isNaN(flightId) && flightId > 0) {
                    return flightId;
                }
            }
            current = current.parent;
        }
        return null;
    }

    private loadFlightFromRoute(flightId: number | null): void {
        if (flightId == null) {
            return;
        }
        this.flightDetailsFacade.loadFlightDetails(flightId);
    }

    ngOnDestroy(): void {
        this.bookingService.stopSessionCheck();
    }

    onFareAction(action: 'continue' | 'book' | 'submit_approval' | 'processing_hold') {
        const currentStep = this.bookingService.currentStep();
        this.errorMessage.set(null);
        if (action === 'continue') {
            if (currentStep === 1) {
                this.bookingService.isOpenReviewDetails.set(true);
            }
            else if (currentStep === 2) {
                this.router.navigate(['confirmation'], { relativeTo: this.route });
            }
            else if (currentStep === 3) {
                this.router.navigate(['payment'], { relativeTo: this.route });
            }
        }
        else if (action === 'book') {
            if (!this.bookingFacade.isBillingValid()) {
                const validationError = this.bookingFacade.billingValidationError();
                this.errorMessage.set(validationError);
                return;
            }
            if (this.bookingTripVisibility.requiresPaymentValidation() && !this.bookingFacade.isPaymentValid()) {
                const validationError = this.bookingFacade.paymentValidationError();
                this.errorMessage.set(validationError);
                return;
            }
            this.submitBookingToApi();
        }
        else if (action === 'submit_approval') {
            if (!this.bookingFacade.isBillingValid()) {
                const validationError = this.bookingFacade.billingValidationError();
                this.errorMessage.set(validationError);
                return;
            }
            if (this.bookingTripVisibility.requiresPaymentValidation() && !this.bookingFacade.isPaymentValid()) {
                const validationError = this.bookingFacade.paymentValidationError();
                this.errorMessage.set(validationError);
                return;
            }
            this.submitApprovalToApi();
        }
        else if (action === 'processing_hold') {
            this.submitBookingToApi(true);
        }
    }

    private submitBookingToApi(isHold = false): void {
        this.isLoading.set(true);
        this.errorMessage.set(null);
        this.bookingFacade.submitBooking({ isHold }).subscribe({
            next: (response) => {
                this.isLoading.set(false);
                const isSuccess = response?.status === true || response?.success === true;
                if (isSuccess) {
                    if (isHold) {
                        this.processHoldModalOpen.set(true);
                        return;
                    }
                    const bookingId = response?.data?.id ?? response?.data?.booking_id ?? null;
                    if (bookingId != null && typeof bookingId === 'number') {
                        this.pendingBookingId.set(bookingId);
                    }
                    const amazonRedirect = response?.data?.amazon_pay?.redirect_url ?? null;
                    this.pendingAmazonPayUrl.set(amazonRedirect);
                    this.bookNowModalOpen.set(true);
                }
                else {
                    const errorMsg = response?.message || this.translate.instant('FLIGHT_BOOKING.BOOKING_FAILED') || 'Booking failed. Please try again.';
                    this.errorMessage.set(errorMsg);
                    this.toastr.error(errorMsg, '', { timeOut: 5000 });
                }
            },
            error: (error: { error?: { message?: string }; message?: string }) => {
                this.isLoading.set(false);
                const errorMsg = error?.error?.message || error?.message || this.translate.instant('FLIGHT_BOOKING.BOOKING_ERROR') || 'An error occurred while processing your booking.';
                this.errorMessage.set(errorMsg);
                this.toastr.error(errorMsg, '', { timeOut: 5000 });
            }
        });
    }

    private submitApprovalToApi(): void {
        this.isLoading.set(true);
        this.errorMessage.set(null);
        this.bookingFacade.submitBooking().subscribe({
            next: (response: { status?: boolean; success?: boolean; message?: string }) => {
                this.isLoading.set(false);
                if (response?.status || response?.success) {
                    this.approvalModalOpen.set(true);
                }
                else {
                    const errorMsg = response?.message || 'FLIGHT_BOOKING.APPROVAL_FAILED';
                    this.errorMessage.set(errorMsg);
                }
            },
            error: (error: { error?: { message?: string }; message?: string }) => {
                this.isLoading.set(false);
                const errorMsg = error?.error?.message || error?.message || 'FLIGHT_BOOKING.APPROVAL_ERROR';
                this.errorMessage.set(errorMsg);
            }
        });
    }

    onBookNowModalClose(): void {
        this.bookNowModalOpen.set(false);
        this.pendingBookingId.set(null);
        this.pendingAmazonPayUrl.set(null);
        this.bookingService.clearBookingSession();
        void this.routingUtil.navigate('flight');
    }

    onProcessHoldModalClose(): void {
        this.processHoldModalOpen.set(false);
        this.bookingService.clearBookingSession();
        void this.routingUtil.navigate('flight');
    }

    onApprovalModalClose(): void {
        this.approvalModalOpen.set(false);
        this.bookingService.clearBookingSession();
        void this.routingUtil.navigate('flight');
    }

    onSessionExpiredClose(): void {
        this.onSessionExpiredNewSearch();
    }

    onSessionExpiredNewSearch(): void {
        this.bookingService.onSessionExpiredNewSearch();
        this.routingUtil.navigate('flights');
    }

    onSessionExpiredRefresh(): void {
        this.bookingService.onSessionExpiredRefresh();
    }
}
