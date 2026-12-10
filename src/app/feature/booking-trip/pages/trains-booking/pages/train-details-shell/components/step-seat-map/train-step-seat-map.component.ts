import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { CommonModule, Location } from '@angular/common';
import { Router, ActivatedRoute } from '@angular/router';
import { LineDetailsCardComponent } from 'shared/components/cards/line-details-card/line-details-card.component';
import {
  BookingDetail,
  BookingPageHeadComponent,
} from 'shared/components/booking-page-head/booking-page-head.component';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { TripDetailsCardComponent } from 'booking-trip-shared/business/trip-details-card/trip-details-card.component';

import { TrainBookingFacade } from '../../../../services/state/train-booking.facade';
import { TrainOptionsFacade } from '../../../../services/state/train-options.facade';
import { TrainsSearchState } from '../../../../services/state/trains-search.state';
import { TrainTripDetails } from '../../../../services/models/train.model';
import { RoutingUtil } from '../../../../../../utils/routing.util';
import {
  buildSeatRowsForTemplate,
  TrainSeatRowVm,
  TrainSeatUi,
} from '../../../../utils/helpers/train-seat-layout.util';
import { trainTripDetailsToCardVm } from '../../../../utils/mappers/train-trip-card.mapper';
import { resolveTrainBookingTravelerIds } from '../../../../utils/helpers/train-format.util';
import {
  trainDepartureSectionHeading,
  TrainDepartureSectionHeading,
} from '../../../../utils/helpers/train-departure-section-heading.util';

type TripCardsMode = 'single' | 'round' | 'multi';

@Component({
  selector: 'app-train-step-seat-map',
  standalone: true,
  imports: [
    CommonModule,
    LineDetailsCardComponent,
    BookingPageHeadComponent,
    TranslateModule,
    TripDetailsCardComponent,
  ],
  templateUrl: './train-step-seat-map.component.html',
  styleUrl: './train-step-seat-map.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TrainStepSeatMapComponent implements OnInit {
  private readonly booking = inject(TrainBookingFacade);
  private readonly trainsSearchState = inject(TrainsSearchState);
  private readonly trainOptionsFacade = inject(TrainOptionsFacade);
  private readonly translate = inject(TranslateService);
  private readonly location = inject(Location);
  private readonly routingUtil = inject(RoutingUtil);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  readonly activeTab = signal<'seat' | 'meal'>('seat');
  readonly activeDeck = signal<'downstairs' | 'upstairs'>('downstairs');
  readonly activeSegmentIndex = signal(0);
  /** For meal actions: which traveler index (0-based) the UI targets. */
  readonly mealTargetTravelerIndex = signal(0);

  readonly legs = this.booking.flattenedSegments;
  readonly isLoadingDetails = this.booking.tripDetailsLoading;

  readonly passengerCount = this.booking.passengerCount;

  readonly tripCardsLayout = computed(() => {
    const list = this.legs();
    const tt = list[0]?.trip_type ?? 'one_way';
    if (list.length <= 1) {
      return { mode: 'single' as TripCardsMode, legs: list };
    }
    if (tt === 'round_trip' && list.length === 2) {
      return { mode: 'round' as TripCardsMode, legs: list };
    }
    return { mode: 'multi' as TripCardsMode, legs: list };
  });

  readonly tripCardVms = computed(() => {
    const policy = this.booking.selectedTripDetails()?.policy;
    return this.legs().map((leg) => trainTripDetailsToCardVm(leg, policy));
  });

  readonly activeLeg = computed<TrainTripDetails | null>(() => {
    const list = this.legs();
    const i = this.activeSegmentIndex();
    return list[i] ?? null;
  });

  readonly seatRows = computed<TrainSeatRowVm[]>(() => {
    const leg = this.activeLeg();
    return buildSeatRowsForTemplate(leg?.seat_map?.seats);
  });

  readonly activeMealOptions = computed(
    () => this.activeLeg()?.meal_options ?? [],
  );

  readonly bookingDetails = computed<BookingDetail[]>(() => {
    const rows: BookingDetail[] = [];
    const c = this.trainsSearchState.criteria();
    const leg = this.activeLeg();
    if (c?.departure_date) {
      rows.push({ key: 'HOME_SEARCH.DEPARTURE', value: c.departure_date });
    }
    if (leg?.train_number) {
      rows.push({ key: 'TRAIN_BOOKING.TRAIN_DETAILS', value: leg.train_number });
    }
    if (leg?.class) {
      rows.push({ key: 'FLIGHT_BOOKING.CLASS', value: leg.class });
    }
    return rows;
  });

  readonly tripNameHead = computed(() => {
    const n = this.booking.bookingDraft().trip_name?.trim();
    return n || this.translate.instant('TRAIN_BOOKING.TRIP_DETAILS');
  });

  tripCardHeading(cardIndex: number): TrainDepartureSectionHeading {
    return trainDepartureSectionHeading(
      cardIndex,
      this.trainsSearchState.criteria()?.search_type,
      this.legs().length,
    );
  }

  readonly travelerLine = computed(() => {
    const c = this.trainsSearchState.criteria();
    const draft = this.booking.bookingDraft();
    const ids = resolveTrainBookingTravelerIds(c, draft);
    return this.trainOptionsFacade.getBookingForSecondaryDetail(
      ids.length ? ids : null,
    );
  });

  readonly selectedCountActiveLeg = computed(() => {
    const draft = this.booking.bookingDraft();
    const segs = draft.segments ?? [];
    const seg = segs[this.activeSegmentIndex()];
    if (!seg) {
      return 0;
    }
    return (seg.travelers ?? []).filter((t) => t.seat != null).length;
  });

  readonly availableSeatsCount = computed(() => {
    let count = 0;
    for (const row of this.seatRows()) {
      for (const seat of row.seats) {
        if (seat.status === 'free') {
          count++;
        }
      }
    }
    return count;
  });

  readonly travelerIndices = computed(() =>
    Array.from({ length: this.passengerCount() }, (_, i) => i),
  );

  ngOnInit(): void {
    this.booking.setCurrentStep(2);
  }

  segmentTabLabel(index: number): string {
    if (this.legs().length <= 1) {
      return '';
    }
    const h = trainDepartureSectionHeading(
      index,
      this.trainsSearchState.criteria()?.search_type,
      this.legs().length,
    );
    return this.translate.instant(h.key, h.params ?? {});
  }

  setTab(tab: 'seat' | 'meal'): void {
    this.activeTab.set(tab);
  }

  setDeck(deck: 'downstairs' | 'upstairs'): void {
    this.activeDeck.set(deck);
  }

  setActiveSegment(i: number): void {
    this.activeSegmentIndex.set(i);
  }

  setMealTargetTraveler(i: number): void {
    this.mealTargetTravelerIndex.set(i);
  }

  activeTrainTripId(): number | null {
    return this.activeLeg()?.id ?? null;
  }

  isSeatSelected(seatId: number): boolean {
    if (seatId < 0) {
      return false;
    }
    const legId = this.activeLeg()?.id;
    if (legId == null) {
      return false;
    }
    const seg = this.booking
      .bookingDraft()
      .segments.find((s) => s.train_trip_id === legId);
    return seg?.travelers.some((t) => t.seat?.seat_id === seatId) ?? false;
  }

  toggleSeat(seat: TrainSeatUi): void {
    const legId = this.activeLeg()?.id;
    if (legId == null || seat.status !== 'free' || seat.id < 0) {
      return;
    }
    this.booking.toggleSeat(legId, seat.id);
  }

  mealUnitsForTraveler(mealOptionId: number, travelerIndex: number): number {
    const legId = this.activeLeg()?.id;
    if (legId == null) {
      return 0;
    }
    const seg = this.booking
      .bookingDraft()
      .segments.find((s) => s.train_trip_id === legId);
    const t = seg?.travelers.find((x) => x.traveler_index === travelerIndex);
    return t?.meals.find((m) => m.meal_option_id === mealOptionId)?.units ?? 0;
  }

  selectedMealsCountForTraveler(travelerIndex: number): number {
    let count = 0;
    for (const meal of this.activeMealOptions()) {
      if (this.mealUnitsForTraveler(meal.id, travelerIndex) > 0) {
        count++;
      }
    }
    return count;
  }

  addMeal(mealOptionId: number, travelerIndex: number): void {
    const legId = this.activeLeg()?.id;
    if (legId == null) {
      return;
    }
    const next = this.mealUnitsForTraveler(mealOptionId, travelerIndex) + 1;
    this.booking.selectMeal(legId, travelerIndex, mealOptionId, next);
  }

  removeMeal(mealOptionId: number, travelerIndex: number): void {
    const legId = this.activeLeg()?.id;
    if (legId == null) {
      return;
    }
    this.booking.removeMeal(legId, travelerIndex, mealOptionId);
  }

  decrementMeal(mealOptionId: number, travelerIndex: number): void {
    const legId = this.activeLeg()?.id;
    if (legId == null) {
      return;
    }
    const current = this.mealUnitsForTraveler(mealOptionId, travelerIndex);
    if (current <= 1) {
      this.booking.removeMeal(legId, travelerIndex, mealOptionId);
    } else {
      this.booking.selectMeal(legId, travelerIndex, mealOptionId, current - 1);
    }
  }

  continueToConfirmation(): void {
    this.router.navigate(['../confirmation'], {
      relativeTo: this.route,
      queryParamsHandling: 'merge',
    });
  }

  onTravelerEditClick(): void {
    this.location.back();
  }

  onBackClick(): void {
    this.routingUtil.navigate('trains/list');
  }
}
