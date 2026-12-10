import { Component, inject, OnInit, computed, DestroyRef } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { BookingPageHeadComponent } from 'src/app/shared/components/booking-page-head/booking-page-head.component';
import { FareSummaryComponent } from 'src/app/feature/booking-trip/shared/business/fare-summary/fare-summary.component';
import { LineDetailsCardComponent } from 'shared/components/cards/line-details-card/line-details-card.component';
import { TranslateModule } from '@ngx-translate/core';
import { BookingSummaryCardComponent } from 'booking-trip-shared/business/booking-summary-card/booking-summary-card.component';
import { BookingSuccessModalComponent } from 'src/app/feature/booking-trip/shared/business/booking-success-modal/booking-success-modal.component';
import { ExcursionBookingService } from '../../services/excursion-booking.service';
import { ExcursionBookingStore } from '../../state/excursion-booking.store';
import { RoutingUtil } from 'src/app/feature/booking-trip/utils/routing.util';
import { toExcursionCardData } from '../../utils/excursion.util';
import { HotelSearchFacade } from 'src/app/feature/booking-trip/pages/hotel-booking/services/state/hotel-search.facade';
import { HotelSearchStore } from 'src/app/feature/booking-trip/pages/hotel-booking/services/state/hotel-search.store';
import { formatSelectedTravelersLabel } from '../../utils/excursion-travelers.util';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs/operators';

@Component({
  selector: 'app-complete-excursion-booking',
  standalone: true,
  imports: [
    TranslateModule,
    BookingPageHeadComponent,
    FareSummaryComponent,
    LineDetailsCardComponent,
    BookingSummaryCardComponent,
    BookingSuccessModalComponent,
  ],
  templateUrl: './complete-excursion-booking.component.html',
  styleUrl: './complete-excursion-booking.component.css',
})
export class CompleteExcursionBookingComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly routingUtil = inject(RoutingUtil);
  private readonly destroyRef = inject(DestroyRef);
  readonly bookingService = inject(ExcursionBookingService);
  private readonly bookingStore = inject(ExcursionBookingStore);
  private readonly hotelSearchFacade = inject(HotelSearchFacade);
  private readonly hotelSearchStore = inject(HotelSearchStore);

  readonly id = toSignal(this.route.paramMap.pipe(map((p) => p.get('id'))), {
    initialValue: null as string | null,
  });

  private readonly queryType = toSignal(
    this.route.queryParamMap.pipe(map((q) => q.get('type'))),
    { initialValue: null as string | null },
  );

  readonly bookingDetails = this.bookingService.bookingDetails;
  readonly baseFare = this.bookingService.baseFare;
  readonly baseFareParams = this.bookingService.baseFareParams;
  readonly otherServices = this.bookingService.otherServices;
  readonly discounts = this.bookingService.discounts;
  readonly totalCost = this.bookingService.totalCost;
  readonly currency = this.bookingService.currency;
  readonly fareLoading = this.bookingStore.movieFareLoading;
  readonly bookingLoading = this.bookingStore.bookingLoading;

  readonly excursionCardData = computed(() =>
    toExcursionCardData(this.bookingService.reviewExcursionData()),
  );

  /** After hold/booking success → home-search Excursion tab (not list). */
  readonly homeRedirectPath = computed(() => this.routingUtil.buildRoute('excursion'));

  /** Selected travelers from search/booking: "Name" or "Name +N". */
  /** Movie complete step uses movie flow (step 3); others use excursion flow. */
  readonly fareBookingType = computed(() =>
    this.queryType() === 'movie' ? 'movie' : 'excursion',
  );
  readonly summaryTitleKey = computed(() =>
    this.queryType() === 'movie'
      ? 'MOVIE_SEAT_MEAL.MOVIE_SUMMARY'
      : 'HOTEL_BOOKING.EXCURSION_SUMMARY',
  );


  readonly selectedTravelersLabel = computed(() => {
    const contextTravelers = this.bookingStore.context()?.travelers ?? [];
    const selectedIds = contextTravelers.length
      ? contextTravelers.map((traveler) => traveler.traveler_id)
      : this.hotelSearchStore.travelerIds();

    return formatSelectedTravelersLabel(selectedIds, this.hotelSearchFacade.travelers());
  });

  ngOnInit(): void {
    this.bookingService.setStep(2);
    this.hotelSearchFacade.loadTravelers();
    const id = Number(this.id());
    if (id) {
      const type = this.route.snapshot.queryParamMap.get('type');
      this.bookingStore.hydrateForActivity(
        id,
        type === 'dining' ? 'dining' : type === 'movie' ? 'movie' : undefined,
      );
      const details = this.bookingStore.details();
      const detailsId = Number(details?.['id'] ?? 0);
      if (!details || detailsId !== id) {
        this.bookingStore.loadDetails();
      }
      if (type !== 'movie') {
        this.bookingStore.loadFarePreview();
      } else {
        // Paint the persisted quote first, then let the API confirm it.
        const travelerCount =
          this.bookingStore.context()?.travelers?.length ||
          this.bookingStore.context()?.adults ||
          1;
        this.bookingService.ensureMovieFare(travelerCount);
        this.bookingStore.loadMovieFarePreview();
      }
    }
  }

onFareAction(action: 'continue' | 'book' | 'submit_approval' | 'processing_hold'): void {
    if (action === 'processing_hold') {
      this.handleProcessingHold();
      return;
    }

    const excId = this.id();
    if (excId) {
      const type = this.route.snapshot.queryParamMap.get('type');
      this.routingUtil.navigate(`excursions/review-booking-payment/${excId}`, {
        queryParams: type ? { type } : {},
      });
    }
  }

  backToHome(): void {
    this.routingUtil.navigate('excursion');
  }

  /** Preserves previous BookingSummaryCard internal edit navigation */
  onBookingSummaryEditClick(): void {
    this.router.navigate(['/alma/booking-trip/hotels/list']);
  }

  /**
   * Same pattern as holiday/hotel: POST `/bookings` with `booking_status: 'hold'`
   * (no separate `/bookings/hold` endpoint).
   */
  private handleProcessingHold(): void {
    if (this.bookingStore.bookingLoading()) {
      return;
    }

    this.bookingStore
      .createBooking({
        bookingStatus: 'hold',
        specialRequests:
          'Please hold this booking, will confirm within 48 hours',
      })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((booking) => {
        if (!booking) {
          this.bookingService.openBookingModal({
            title: 'HOTEL_BOOKING.HOLD_FAILED',
            icon: 'assets/icons/error.svg',
          });
          return;
        }

        this.bookingService.openBookingModal({
          title: 'FLIGHT_BOOKING.BOOKING_COMPLETED',
          subtitle: 'FLIGHT_BOOKING.BOOKING_SUCCESSFULLY_COMPLETED',
          description: 'FLIGHT_BOOKING.BOOKING_CONFIRMED_DESC',
          icon: 'assets/icons/rihgt.svg',
        });
      });
  }
  onEditTravelers(): void {
    this.routingUtil.navigate('excursion');
  }
}
