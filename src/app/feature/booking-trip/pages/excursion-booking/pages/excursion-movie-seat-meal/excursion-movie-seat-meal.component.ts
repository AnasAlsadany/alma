import {
  Component,
  DestroyRef,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { takeUntilDestroyed, toObservable, toSignal } from '@angular/core/rxjs-interop';
import { debounceTime, distinctUntilChanged, filter, map } from 'rxjs/operators';
import { TranslateModule } from '@ngx-translate/core';
import { BookingPageHeadComponent } from 'src/app/shared/components/booking-page-head/booking-page-head.component';
import { LineDetailsCardComponent } from 'shared/components/cards/line-details-card/line-details-card.component';
import { FareSummaryComponent } from 'src/app/feature/booking-trip/shared/business/fare-summary/fare-summary.component';
import type { BookingAction } from 'src/app/feature/booking-trip/shared/business/fare-summary/models/booking-flow.model';
import { RoutingUtil } from 'src/app/feature/booking-trip/utils/routing.util';
import { HotelSearchFacade } from 'src/app/feature/booking-trip/pages/hotel-booking/services/state/hotel-search.facade';
import { HotelSearchStore } from 'src/app/feature/booking-trip/pages/hotel-booking/services/state/hotel-search.store';
import { ExcursionBookingStore } from '../../state/excursion-booking.store';
import { ExcursionBookingService } from '../../services/excursion-booking.service';
import { ExcursionApiService } from '../../data-access/api/excursion-api.service';
import {
  mapMovieFnb,
  mapMovieSeatMap,
} from '../../utils/excursion-movie.mapper';
import { formatSelectedTravelersLabel } from '../../utils/excursion-travelers.util';
import type { MovieSeatStatus } from '../../data-access/models/excursion-movie.model';
import type { ExcursionMealSelection } from '../../data-access/models/excursion-fare.model';

export type SeatStatus = MovieSeatStatus;

export interface SeatCell {
  id: number;
  row: string;
  number: number;
  label: string;
  status: SeatStatus;
  price?: number;
  type: string;
}

export interface SeatRow {
  row: string;
  seats: SeatCell[];
}

export interface SeatSection {
  name: string;
  price?: number;
  rows: SeatRow[];
}

export interface FoodItem {
  id: string;
  itemId: number;
  name: string;
  nameKey?: string;
  price: number;
  hasQty: boolean;
  qty?: number;
  imageUrl?: string;
}

const MAIN_TABS = [
  'MOVIE_SEAT_MEAL.SEAT',
  'MOVIE_SEAT_MEAL.FOOD_AND_BEVERAGE',
] as const;
const MAX_MEAL_QTY = 20;
/** Collapses rapid seat taps / qty clicks into a single fare-preview call. */
const FARE_PREVIEW_DEBOUNCE_MS = 300;

@Component({
  selector: 'app-excursion-movie-seat-meal',
  standalone: true,
  imports: [
    TranslateModule,
    BookingPageHeadComponent,
    LineDetailsCardComponent,
    FareSummaryComponent,
  ],
  templateUrl: './excursion-movie-seat-meal.component.html',
  styleUrl: './excursion-movie-seat-meal.component.css',
})
export class ExcursionMovieSeatMealComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly routingUtil = inject(RoutingUtil);
  private readonly bookingStore = inject(ExcursionBookingStore);
  private readonly bookingService = inject(ExcursionBookingService);
  private readonly hotelSearchFacade = inject(HotelSearchFacade);
  private readonly hotelSearchStore = inject(HotelSearchStore);
  private readonly api = inject(ExcursionApiService);
  private readonly destroyRef = inject(DestroyRef);

  readonly id = toSignal(this.route.paramMap.pipe(map((p) => p.get('id'))), {
    initialValue: null as string | null,
  });

  readonly FOOD_SUB_TABS = signal<
    Array<{ key: string; labelKey: string; label: string }>
  >([]);
  readonly activeMainTab = signal<string>(MAIN_TABS[0]);
  readonly foodSubTab = signal<string>('');
  readonly selectedSeatIds = signal<Set<string>>(new Set());
  readonly seatSections = signal<SeatSection[]>([]);
  readonly foodTabItems = signal<Record<string, FoodItem[]>>({});

  readonly currentTabItems = computed<FoodItem[]>(
    () => this.foodTabItems()[this.foodSubTab()] ?? [],
  );

  readonly bookingDetails = this.bookingService.bookingDetails;
  readonly tripName = computed(() => {
    const ctxName = this.bookingStore.context()?.tripName?.trim();
    if (ctxName) {
      return ctxName;
    }
    return (
      this.bookingService.reviewExcursionData().name ||
      this.bookingStore.movieView()?.title ||
      ''
    );
  });

  readonly movieSummary = computed(() => {
    const ctx = this.bookingStore.context();
    const movie = this.bookingStore.movieView();
    const sidebar = movie?.sidebar;
    const raw = this.bookingStore.details();
    const rawPolicy = (raw?.['policy'] ?? {}) as Record<string, unknown>;
    const rawPricing = (raw?.['pricing'] ?? {}) as Record<string, unknown>;

    const isInPolicy =
      sidebar?.isInPolicy ??
      (typeof raw?.['is_in_policy'] === 'boolean'
        ? (raw['is_in_policy'] as boolean)
        : typeof rawPolicy['is_in_policy'] === 'boolean'
          ? (rawPolicy['is_in_policy'] as boolean)
          : typeof rawPolicy['in_policy'] === 'boolean'
            ? (rawPolicy['in_policy'] as boolean)
            : true);

    const refundableLabel =
      sidebar?.refundableLabel ||
      (typeof rawPricing['refundable_label'] === 'string'
        ? rawPricing['refundable_label']
        : '');

    const nonRefundable =
      sidebar?.nonRefundable ??
      (typeof rawPricing['is_refundable'] === 'boolean'
        ? !(rawPricing['is_refundable'] as boolean)
        : true);

    return {
      title: movie?.title || this.bookingService.reviewExcursionData().name,
      venue: ctx?.cinemaName || '',
      date: ctx?.activityDate || '',
      time: ctx?.showtimeLabel || '',
      posterUrl:
        movie?.posterUrl || this.bookingService.reviewExcursionData().image,
      nonRefundable,
      refundableLabel,
      isInPolicy,
    };
  });

  /** Trip-name + movie-summary badge: In Policy / Out of policy. */
  readonly policyStatusKey = computed(() =>
    this.movieSummary().isInPolicy ? 'IN_POLICY' : 'NOT_IN_POLICY',
  );

  readonly policyStatusBadgeClass = computed(() =>
    this.movieSummary().isInPolicy ? 'booked' : 'declined',
  );

  /** Refund badge label key when API did not send refundable_label. */
  readonly refundStatusKey = computed(() =>
    this.movieSummary().nonRefundable ? 'NON_REFUNDABLE' : 'REFUNDABLE',
  );

  /**
   * Max seats selectable = booking party size from excursion context only
   * (do not use hotel-search traveler ids — that inflated the count and
   * kept Continue disabled).
   */
  readonly travelerCount = computed(() => {
    const ctx = this.bookingStore.context();
    const fromAdults = ctx?.adults ?? 0;
    const fromTravelers = ctx?.travelers?.length ?? 0;
    return Math.max(1, fromAdults || fromTravelers || 1);
  });

  /** Selected travelers from search/booking: "Name" or "Name +N". */
  readonly selectedTravelersLabel = computed(() => {
    const contextTravelers = this.bookingStore.context()?.travelers ?? [];
    const selectedIds = contextTravelers.length
      ? contextTravelers.map((traveler) => traveler.traveler_id)
      : this.hotelSearchStore.travelerIds();

    return formatSelectedTravelersLabel(
      selectedIds,
      this.hotelSearchFacade.travelers(),
    );
  });

  /** Continue enabled once at least one seat is selected. */
  readonly noSeatSelected = computed(() => this.selectedSeatIds().size === 0);

  readonly selectedSeatCount = computed(() => this.selectedSeatIds().size);

  readonly selectedSeats = computed(() => {
    const ids = this.selectedSeatIds();
    return this.flatSeats().filter((seat) => ids.has(String(seat.id)));
  });

  readonly selectedMeals = computed<ExcursionMealSelection[]>(() =>
    Object.values(this.foodTabItems())
      .flat()
      .filter((item) => (item.qty ?? 0) > 0)
      .map((item) => ({
        item_id: item.itemId,
        qty: Math.min(MAX_MEAL_QTY, item.qty ?? 0),
      })),
  );

  private readonly fareSelection = computed(() => ({
    seatIds: this.selectedSeats()
      .map((seat) => seat.id)
      .sort((a, b) => a - b),
    meals: this.selectedMeals(),
  }));

  // Every amount shown comes from the fare-preview API, so all four steps of
  // the movie flow read the same quote.
  readonly baseFare = this.bookingService.baseFare;
  readonly baseFareParams = this.bookingService.baseFareParams;
  readonly otherServices = this.bookingService.otherServices;
  readonly discounts = this.bookingService.discounts;
  readonly totalCost = this.bookingService.totalCost;
  readonly currency = this.bookingService.currency;
  readonly fareLoading = this.bookingStore.movieFareLoading;
  readonly fareError = this.bookingStore.movieFareError;

  constructor() {
    toObservable(this.fareSelection)
      .pipe(
        // Until the seat map arrives the selection is empty only because
        // nothing has been restored yet, not because the user cleared it.
        filter(() => this.seatSections().length > 0),
        debounceTime(FARE_PREVIEW_DEBOUNCE_MS),
        map((selection) => ({ selection, key: JSON.stringify(selection) })),
        distinctUntilChanged((previous, next) => previous.key === next.key),
        takeUntilDestroyed(),
      )
      .subscribe(({ selection }) =>
        this.bookingStore.loadMovieFarePreview(selection),
      );
  }

  ngOnInit(): void {
    // Directory is empty after hard refresh until loaded — needed for Traveler Details name.
    this.hotelSearchFacade.loadTravelers();

    const activityId = Number(this.id());
    if (activityId) {
      this.bookingStore.hydrateForActivity(activityId, 'movie');
      const details = this.bookingStore.details();
      const detailsId = Number(details?.['id'] ?? 0);
      // Always refresh when missing or for a different activity so policy/refund stay in sync.
      if (!details || detailsId !== activityId) {
        this.bookingStore.loadDetails();
      }
    }

    const showtimeId = this.bookingStore.context()?.movieShowtimeId;
    if (!showtimeId) {
      if (activityId) {
        this.routingUtil.navigate(`excursions/details/${activityId}/showtimes`, {
          queryParams: { type: 'movie' },
        });
      }
      return;
    }

    this.loadSeats(showtimeId);
    this.loadFnb(showtimeId);
  }

  setFoodSubTab(key: string): void {
    this.foodSubTab.set(key);
  }

  getSeatId(cell: SeatCell): string {
    return String(cell.id);
  }

  isSeatSelected(cell: SeatCell): boolean {
    return this.selectedSeatIds().has(this.getSeatId(cell));
  }

  selectSeat(cell: SeatCell): void {
    if (cell.status === 'booked') {
      return;
    }
    const id = this.getSeatId(cell);
    const next = new Set(this.selectedSeatIds());
    if (next.has(id)) {
      next.delete(id);
      this.selectedSeatIds.set(next);
      return;
    }
    // At the traveler limit the click moves the selection instead of doing
    // nothing, so the seat map never feels unresponsive.
    const max = this.travelerCount();
    while (next.size >= max) {
      const oldest = next.values().next().value;
      if (oldest === undefined) {
        break;
      }
      next.delete(oldest);
    }
    next.add(id);
    this.selectedSeatIds.set(next);
  }

  addFoodItem(item: FoodItem): void {
    this.updateTabItem(item, (row) => ({ ...row, qty: 1, hasQty: true }));
  }

  incrementQty(item: FoodItem): void {
    this.updateTabItem(item, (row) => ({
      ...row,
      qty: Math.min(MAX_MEAL_QTY, (row.qty ?? 0) + 1),
    }));
  }

  decrementQty(item: FoodItem): void {
    this.updateTabItem(item, (row) => {
      const nextQty = (row.qty ?? 0) - 1;
      return nextQty <= 0
        ? { ...row, qty: 0, hasQty: false }
        : { ...row, qty: nextQty };
    });
  }

  onEditTripName(): void {}

  goBack(): void {
    const activityId = this.id();
    if (activityId) {
      this.routingUtil.navigate(`excursions/details/${activityId}/showtimes`, {
        queryParams: { type: 'movie' },
      });
    }
  }

  /** Same behavior as hotel Change Fare → back to list results. */
  onChangeFare(): void {
    this.routingUtil.navigate('excursions/list/movie');
  }

  onFareAction(action: BookingAction): void {
    const activityId = this.id();
    if (!activityId || action !== 'continue' || this.noSeatSelected()) {
      return;
    }

    const { seatIds, meals } = this.fareSelection();
    this.bookingStore.updateContext({
      seatIds,
      adults: Math.max(1, seatIds.length),
      meals: meals.length ? [...meals] : undefined,
    });
    this.routingUtil.navigate(`excursions/complete-booking/${activityId}`, {
      queryParams: { type: 'movie' },
    });
  }

  private updateTabItem(
    item: FoodItem,
    updater: (row: FoodItem) => FoodItem,
  ): void {
    const tab = this.foodSubTab();
    const current = this.foodTabItems();
    this.foodTabItems.set({
      ...current,
      [tab]: (current[tab] ?? []).map((row) =>
        row.id === item.id ? updater(row) : row,
      ),
    });
  }

  private loadSeats(showtimeId: number): void {
    this.api
      .getMovieSeats(showtimeId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((payload) => {
        const seatMap = mapMovieSeatMap(payload);
        this.seatSections.set(
          seatMap.tiers.map((tier) => ({
            name: tier.label,
            price: tier.price,
            rows: tier.rows.map((row) => ({
              row: row.row,
              seats: row.seats.map((seat) => ({
                id: seat.id,
                row: seat.row,
                number: seat.number,
                label: seat.label,
                status: seat.status,
                price: seat.price || tier.price || 0,
                type: seat.type,
              })),
            })),
          })),
        );

        // Stale ids from a previous showtime would otherwise fill the traveler
        // limit with seats that aren't on this map, blocking every new click.
        const selectable = new Set(
          this.flatSeats()
            .filter((seat) => seat.status !== 'booked')
            .map((seat) => String(seat.id)),
        );
        const stored = this.bookingStore.context()?.seatIds ?? [];
        this.selectedSeatIds.set(
          new Set(
            stored
              .map((id) => String(id))
              .filter((id) => selectable.has(id))
              .slice(0, this.travelerCount()),
          ),
        );
      });
  }

  private loadFnb(showtimeId: number): void {
    this.api
      .getMovieFnb(showtimeId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((payload) => {
        const categories = mapMovieFnb(payload);
        this.FOOD_SUB_TABS.set(
          categories.map((category) => ({
            key: category.slug || String(category.id),
            labelKey: category.name,
            label: category.name,
          })),
        );

        const items: Record<string, FoodItem[]> = {};
        for (const category of categories) {
          const key = category.slug || String(category.id);
          items[key] = category.items.map((item) => ({
            id: String(item.id),
            itemId: item.id,
            name: item.name,
            price: item.price,
            hasQty: false,
            qty: 0,
            imageUrl: item.imageUrl,
          }));
        }
        this.foodTabItems.set(items);
        this.applyStoredMeals();

        if (categories[0]) {
          this.foodSubTab.set(categories[0].slug || String(categories[0].id));
        }
      });
  }

  private applyStoredMeals(): void {
    const stored = this.bookingStore.context()?.meals ?? [];
    if (!stored.length) {
      return;
    }
    const qtyById = new Map(stored.map((meal) => [meal.item_id, meal.qty]));
    const current = this.foodTabItems();
    const next: Record<string, FoodItem[]> = {};
    for (const [key, items] of Object.entries(current)) {
      next[key] = items.map((item) => {
        const qty = qtyById.get(item.itemId) ?? 0;
        return qty > 0 ? { ...item, qty, hasQty: true } : item;
      });
    }
    this.foodTabItems.set(next);
  }

  private flatSeats(): SeatCell[] {
    return this.seatSections().flatMap((section) =>
      section.rows.flatMap((row) => row.seats),
    );
  }
}
