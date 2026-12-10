import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { catchError, EMPTY, finalize } from 'rxjs';
import { BookingPageHeadComponent, BookingDetail } from 'src/app/shared/components/booking-page-head/booking-page-head.component';
import { FareSummaryComponent } from 'src/app/feature/booking-trip/shared/business/fare-summary/fare-summary.component';
import { LineDetailsCardComponent } from 'shared/components/cards/line-details-card/line-details-card.component';
import { BookingSummaryCardComponent } from 'booking-trip-shared/business/booking-summary-card/booking-summary-card.component';
import { BookingSuccessModalComponent } from 'src/app/feature/booking-trip/shared/business/booking-success-modal/booking-success-modal.component';
import { BookingService } from 'src/app/feature/booking-trip/pages/flight-bookings/services/booking.service';
import { RoutingUtil } from '../../../../utils/routing.util';
import {
  HolidayBookingRequest,
  HolidayBookingsService,
  HolidayBookingStateService,
  HolidayDetailsFacade,
  HolidaySearchStore,
} from '../../services';
import {
  mapFarePreviewToSummary,
  mapPackageHeaderToCard,
  resolveDefaultInsurancePlanId,
} from '../../utils/holiday-search.utils';

@Component({
  selector: 'app-complete-holiday-booking',
  standalone: true,
  imports: [
    TranslateModule,
    BookingPageHeadComponent,
    FareSummaryComponent,
    LineDetailsCardComponent,
    BookingSummaryCardComponent,
    BookingSuccessModalComponent,
  ],
  templateUrl: './complete-holiday-booking.component.html',
  styleUrl: './complete-holiday-booking.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CompleteHolidayBookingComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly routingUtil = inject(RoutingUtil);
  private readonly detailsFacade = inject(HolidayDetailsFacade);
  private readonly searchStore = inject(HolidaySearchStore);
  private readonly bookingStateService = inject(HolidayBookingStateService);
  private readonly bookingsService = inject(HolidayBookingsService);
  private readonly destroyRef = inject(DestroyRef);
  readonly bookingService = inject(BookingService);
  private readonly translate = inject(TranslateService);
  private readonly toastr = inject(ToastrService);

  readonly openUpdateNameDialog = signal(false);
  readonly isHolding = signal(false);

  readonly holidayId = computed(() => {
    const id = this.route.snapshot.paramMap.get('id');
    return id ? parseInt(id, 10) : 0;
  });

  readonly header = this.detailsFacade.header;
  readonly gallery = this.detailsFacade.gallery;
  readonly farePreview = this.detailsFacade.farePreview;
  readonly fareLoading = this.detailsFacade.fareLoading;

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

  openUpdateName(): void {
    this.openUpdateNameDialog.set(true);
  }

  onFareAction(
    action: 'continue' | 'book' | 'submit_approval' | 'processing_hold',
  ): void {
    if (action === 'processing_hold') {
      this.handleProcessingHold();
      return;
    }

    const header = this.header();
    if (!header) return;
    const previous = this.bookingStateService.getState();
    const state = this.bookingStateService.stateSnapshot({
      packageId: header.id,
      departureDate: this.searchStore.checkInDate() || header.date_range.from,
      checkInDate: this.searchStore.checkInDate() || header.date_range.from,
      checkOutDate: this.searchStore.checkOutDate() || header.date_range.to,
      adults: this.searchStore.effectiveAdults(),
      children: this.searchStore.children(),
      rooms: this.searchStore.rooms(),
      insurancePlanId: this.detailsFacade.selectedInsurancePlanId(),
      tripName: previous?.tripName || header.name,
      travelers: previous?.travelers,
    });
    this.routingUtil.navigate(`holidays/review-booking-payment/${header.id}`, { state });
  }

  backtohome(home: boolean = false): void {
    if (home) {
      this.routingUtil.navigate('holiday');
    } else {
      this.routingUtil.navigate('holidays/list');
    }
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
        if (!response?.success) {
          this.showBookingError(response?.message);
          return;
        }

        this.bookingService.openBookingModal({
          title: 'HOLIDAY_DETAILS.BOOKING_COMPLETED',
          subtitle: 'HOLIDAY_DETAILS.BOOKING_SUCCESSFULLY_COMPLETED',
          description: 'HOLIDAY_DETAILS.BOOKING_CONFIRMED_DESC',
          icon: 'assets/icons/rihgt.svg',
        });
      });
  }

  private showBookingError(message?: string): void {
    const errorMsg =
      message?.trim() ||
      this.translate.instant('HOLIDAY_DETAILS.BOOKING_FAILED');
    this.toastr.error(errorMsg, '', { timeOut: 5000 });
  }

  private buildHoldBookingRequest(): HolidayBookingRequest | null {
    const header = this.header();
    const insurancePlanId =
      this.detailsFacade.selectedInsurancePlanId() ??
      resolveDefaultInsurancePlanId(this.detailsFacade.insurancePlans());

    if (!header || insurancePlanId == null) return null;

    const storedTravelers = this.bookingStateService.getState()?.travelers;
    const travelers = storedTravelers?.length
      ? storedTravelers.map((traveler) => ({
          traveler_type: traveler.traveler_type,
          traveler_id: traveler.traveler_id,
        }))
      : this.searchStore.travelerIds().map((id) => ({
          traveler_type: 'user' as const,
          traveler_id: Number(id),
        }));

    if (!travelers.length) return null;

    return {
      booking_for: this.searchStore.bookingFor(),
      holiday_package_id: header.id,
      traveler_id: travelers[0]?.traveler_id,
      departure_date: this.searchStore.checkInDate() || header.date_range.from,
      adults: this.searchStore.effectiveAdults(),
      children: this.searchStore.children(),
      travelers,
      has_insurance: true,
      insurance_plan_id: insurancePlanId,
      booking_status: 'hold',
    };
  }
}
