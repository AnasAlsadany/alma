import { Injectable, inject, computed, effect, signal } from '@angular/core';
import { toSignal, toObservable } from '@angular/core/rxjs-interop';
import { switchMap, catchError, of, EMPTY, timer, tap } from 'rxjs';
import { TrainsSearchService } from '../api/trains-search.service';
import { TrainBookingState } from './train-booking.state';
import { TrainsSearchState } from './trains-search.state';
import {
  TrainBookingType,
  TrainOption,
  TrainSearchCriteria,
  TrainSearchFilters,
  TrainSearchRequest,
  TrainSearchSegment,
  TrainSearchTraveler,
  TrainTrip
} from '../models/train.model';
import { BookingStateService } from '../../../flight-bookings/services/state/booking.state';
import {
  formatDateISO,
  formatDateDay,
  formatDateShort,
  formatDateLong,
  formatDuration,
  formatPrice,
  toTravelerIdNumbers
} from '../../utils/helpers/train-format.util';
import {
  buildTrainTripCardPolicy,
  normalizeTrainTripPolicy,
} from '../../utils/helpers/train-policy.util';
import {
  resolveIsInPolicy,
  resolveRequiresApproval,
} from '../../../../utils/travel-policy.util';
import {
  buildSearchTravelers,
  searchTravelersToIds,
} from '../../../../utils/helpers/search-travelers.util';

@Injectable({ providedIn: 'root' })
export class TrainsSearchFacade {
  private readonly searchService = inject(TrainsSearchService);
  private readonly state = inject(TrainsSearchState);
  private readonly trainBookingState = inject(TrainBookingState);
  private readonly bookingState = inject(BookingStateService);

  readonly isLoading = this.state.isLoading.asReadonly();
  readonly error = this.state.error.asReadonly();
  readonly criteria = this.state.criteria.asReadonly();
  readonly filters = this.state.filters.asReadonly();

  private readonly includeFilters = signal(false);
  private readonly version = signal(0);
  private prevCriteria: Record<string, unknown> | null = null;

  // ── UI-ready cards (no frontend filtering — API handles it) ──
  readonly recommendedCards = computed<TrainOption[]>(() =>
    (this.state.recommended() ?? []).map(t => this.mapTripToCard(t, 'recommended'))
  );

  readonly otherCards = computed<TrainOption[]>(() =>
    (this.state.others() ?? []).map(t => this.mapTripToCard(t, 'other'))
  );

  readonly allCards = computed<TrainOption[]>(() => [
    ...this.recommendedCards(),
    ...this.otherCards()
  ]);

  readonly hasResults = computed(() => this.allCards().length > 0);

  readonly currentPage = signal(1);
  readonly itemsPerPage = 6;

  private readonly paginatableList = computed<TrainOption[]>(() => {
    const others = this.otherCards();
    if (others.length > 0) return others;
    const recommended = this.recommendedCards();
    if (recommended.length === 0) return this.allCards();
    return others;
  });

  readonly totalPages = computed(() =>
    Math.max(1, Math.ceil(this.paginatableList().length / this.itemsPerPage))
  );

  readonly paginatedOther = computed(() => {
    const list = this.paginatableList();
    const start = (this.currentPage() - 1) * this.itemsPerPage;
    return list.slice(start, start + this.itemsPerPage);
  });

  readonly pageNumbers = computed(() => {
    const total = this.totalPages();
    const current = this.currentPage();
    const maxVisible = 5;

    if (total <= maxVisible + 2) {
      return Array.from({ length: total }, (_, i) => i + 1);
    }

    const pages: (number | -1)[] = [1];
    let start = Math.max(2, current - 1);
    let end = Math.min(total - 1, current + 1);

    if (current <= 3) { start = 2; end = maxVisible; }
    if (current >= total - 2) { start = total - maxVisible + 1; end = total - 1; }

    if (start > 2) pages.push(-1);
    for (let i = start; i <= end; i++) pages.push(i);
    if (end < total - 1) pages.push(-1);
    pages.push(total);

    return pages;
  });

  readonly showingText = computed(() => {
    const total = this.paginatableList().length;
    if (total === 0) return '';
    const start = (this.currentPage() - 1) * this.itemsPerPage + 1;
    const end = Math.min(total, this.currentPage() * this.itemsPerPage);
    return `${start}-${end} of ${total}`;
  });

  // ── Search stream ────────────────────────────────────────────
  private readonly requestPayload = computed<TrainSearchRequest | null>(() => {
    const includeFilters = this.includeFilters();
    this.version();
    return this.buildSearchRequestPayload(includeFilters);
  });

  /** Same body as `POST /api/trains/search` (optionally with active list filters). */
  buildSearchRequestPayload(includeFilters = false): TrainSearchRequest | null {
    const criteria = this.state.criteria();
    const filters = this.state.filters();

    if (!criteria?.departure_date) {
      return null;
    }
    if (criteria.search_type === 'multi_city') {
      if (!criteria.from_city_id || !criteria.to_city_id || !criteria.segments?.length) {
        return null;
      }
    } else if (!criteria.from_city_id || !criteria.to_city_id) {
      return null;
    }

    const request: TrainSearchRequest = {
      search_type: criteria.search_type,
      departure_date: formatDateISO(criteria.departure_date),
      class: criteria.class,
    };

    if (criteria.from_city_id && criteria.to_city_id) {
      request.from_city_id = Number(criteria.from_city_id);
      request.to_city_id = Number(criteria.to_city_id);
    }

    if (criteria.search_type === 'round_trip' && criteria.return_date) {
      request.return_date = formatDateISO(criteria.return_date);
    }

    if (criteria.search_type === 'multi_city' && criteria.segments?.length) {
      request.segments = criteria.segments.map((seg: TrainSearchSegment) => ({
        from_city_id: Number(seg.from_city_id),
        to_city_id: Number(seg.to_city_id),
        departure_date: formatDateISO(seg.departure_date),
      }));
    }

    if (criteria.travelers?.length) {
      request.travelers = criteria.travelers;
    }
    if (criteria.booking_for) {
      request.booking_for = criteria.booking_for;
    }

    if (includeFilters && Object.keys(filters).length > 0) {
      const clean: Record<string, unknown> = {};
      const keys: (keyof TrainSearchFilters)[] = [
        'sort_by', 'operators', 'suppliers', 'price_min', 'price_max',
        'departure_time_range', 'arrival_time_range',
        'departure_time_from', 'departure_time_to', 'arrival_time_from', 'arrival_time_to',
        'fare_type', 'baggage', 'stops', 'max_stops', 'policy',
        'refundable_only', 'in_policy_only', 'check_in_baggage_included',
      ];
      for (const key of keys) {
        const val = filters[key];
        if (val === undefined || val === null || val === '' || val === false) {
          continue;
        }
        if (Array.isArray(val) && val.length === 0) {
          continue;
        }
        clean[key] = val;
      }
      if (Object.keys(clean).length > 0) {
        request.filters = clean as TrainSearchFilters;
      }
    }

    return request;
  }

  /** Search criteria + `booking_type` (same as search API). */
  buildTrainDetailsRequestPayload(): TrainSearchRequest | null {
    const payload = this.buildSearchRequestPayload(false);
    if (!payload) {
      return null;
    }
    return {
      ...payload,
      booking_type: this.bookingState.bookingType() as TrainBookingType,
    };
  }

  private readonly searchStream$ = toObservable(this.requestPayload).pipe(
    switchMap(payload => {
      if (!payload) {
        this.state.setResults([], []);
        this.prevCriteria = null;
        return EMPTY;
      }

      const currentCriteria = {
        search_type: payload.search_type,
        from_city_id: payload.from_city_id,
        to_city_id: payload.to_city_id,
        departure_date: payload.departure_date,
        return_date: payload.return_date,
        class: payload.class,
        segments: payload.segments,
        booking_for: payload.booking_for,
        travelers: payload.travelers
      };

      const previousCriteria = this.prevCriteria;
      const hadPreviousCriteria = previousCriteria != null;
      const isNewSearch =
        hadPreviousCriteria &&
        this.criteriaChanged(previousCriteria, currentCriteria);
      this.prevCriteria = { ...currentCriteria };

      if (isNewSearch) {
        return this.executeSearch(payload, true);
      }
      if (!hadPreviousCriteria) {
        return this.executeSearch(payload, false);
      }
      return timer(1000).pipe(
        switchMap(() => this.executeSearch(payload, false)),
      );
    })
  );

  private readonly searchSignal = toSignal(this.searchStream$, { initialValue: null });

  constructor() {
    effect(() => {
      const result = this.searchSignal();
      if (result && !result.status) {
        this.state.setLoading(false);
      }
    });
  }

  // ── Public actions ───────────────────────────────────────────
  setCriteria(criteria: TrainSearchCriteria): void {
    this.currentPage.set(1);
    this.state.setCriteria(criteria);
  }

  setFilters(filters: Partial<TrainSearchFilters>): void {
    this.state.setFilters(filters);
    this.includeFilters.set(true);
    this.currentPage.set(1);
    this.version.update(v => v + 1);
  }

  resetFilters(): void {
    this.includeFilters.set(false);
    this.state.resetFilters();
    this.currentPage.set(1);
  }

  setPage(page: number): void {
    if (page >= 1 && page <= this.totalPages()) {
      this.currentPage.set(page);
    }
  }

  submitSearch(formValue: Record<string, unknown>): void {
    this.includeFilters.set(false);
    this.state.resetFilters();
    const searchType = (formValue['search_type'] as string) || 'one_way';
    const rawTravelers = formValue['travelers'];
    let travelers: TrainSearchTraveler[] = Array.isArray(rawTravelers)
      ? rawTravelers.filter((t: TrainSearchTraveler) =>
          Number.isFinite(Number(t?.traveler_id)) && Number(t.traveler_id) > 0)
      : [];
    if (travelers.length === 0) {
      const travelerIds = toTravelerIdNumbers(formValue['booking_for']);
      travelers = buildSearchTravelers(travelerIds, 'train');
    }
    const travelerIds = searchTravelersToIds(travelers);
    const criteria: TrainSearchCriteria = {
      search_type: searchType as TrainSearchCriteria['search_type'],
      from_city_id: formValue['from_city_id'] ? Number(formValue['from_city_id']) : null,
      to_city_id: formValue['to_city_id'] ? Number(formValue['to_city_id']) : null,
      departure_date: formatDateISO(formValue['departure_date'] as string),
      return_date: formValue['return_date'] ? formatDateISO(formValue['return_date'] as string) : undefined,
      class: (formValue['class'] as string) || 'economy',
      booking_for: travelerIds[0],
      travelers: travelers.length ? travelers : undefined
    };

    if (criteria.search_type === 'multi_city' && Array.isArray(formValue['segments']) && formValue['segments'].length > 0) {
      criteria.segments = (formValue['segments'] as Array<Record<string, unknown>>).map(seg => ({
        from_city_id: Number(seg['from_city_id']),
        to_city_id: Number(seg['to_city_id']),
        departure_date: formatDateISO(seg['departure_date'] as string)
      }));
    }

    this.setCriteria(criteria);
  }

  search(criteria: TrainSearchCriteria): void {
    this.setCriteria(criteria);
  }

  readonly formatDateISO = formatDateISO;
  readonly formatDateDay = formatDateDay;
  readonly formatDateShort = formatDateShort;
  readonly formatDateLong = formatDateLong;
  readonly formatDuration = formatDuration;
  readonly formatPrice = formatPrice;

  // ── Private ──────────────────────────────────────────────────
  private criteriaChanged(prev: Record<string, unknown>, curr: Record<string, unknown>): boolean {
    return (
      prev['search_type'] !== curr['search_type'] ||
      prev['from_city_id'] !== curr['from_city_id'] ||
      prev['to_city_id'] !== curr['to_city_id'] ||
      prev['departure_date'] !== curr['departure_date'] ||
      prev['return_date'] !== curr['return_date'] ||
      prev['class'] !== curr['class'] ||
      prev['booking_for'] !== curr['booking_for'] ||
      JSON.stringify(prev['travelers'] ?? []) !== JSON.stringify(curr['travelers'] ?? []) ||
      JSON.stringify(prev['segments'] ?? []) !== JSON.stringify(curr['segments'] ?? [])
    );
  }

  private executeSearch(payload: TrainSearchRequest, startNewBookingSession: boolean) {
    if (startNewBookingSession) {
      this.trainBookingState.clearBookingSessionForNewSearch();
    }
    this.state.setError(null);
    this.state.setLoading(true);
    const apiPayload: TrainSearchRequest = {
      ...payload,
      booking_type: this.bookingState.bookingType() as TrainBookingType
    };
    return this.searchService.searchTrains(apiPayload).pipe(
      tap(response => {
        if (response?.status && response?.data) {
          const data = response.data as Record<string, unknown>;
          const { recommended, others } = this.extractTrips(data);
          this.state.setResults(recommended, others);
        } else {
          this.state.setError(response?.message || 'No trains found for your search criteria');
          this.state.setResults([], []);
        }
        this.state.setLoading(false);
      }),
      catchError(error => {
        const msg = error?.error?.message || error?.message || 'An error occurred while searching for trains';
        this.state.setError(msg);
        this.state.setResults([], []);
        return of({ status: false, data: { recommended: [], others: [] } });
      })
    );
  }

  private extractTrips(data: Record<string, unknown>): { recommended: TrainTrip[]; others: TrainTrip[] } {
    if (Array.isArray(data)) {
      return {
        recommended: [],
        others: (data as TrainTrip[]).map((trip) => this.normalizeSearchTrip(trip)),
      };
    }

    const recommended = this.toArray(data['recommended']).map((trip) =>
      this.normalizeSearchTrip(trip),
    );
    const others = this.toArray(data['others']).map((trip) =>
      this.normalizeSearchTrip(trip),
    );

    return { recommended, others };
  }

  private normalizeSearchTrip(trip: TrainTrip): TrainTrip {
    const inPolicy = resolveIsInPolicy(trip);
    const policy = normalizeTrainTripPolicy(trip.policy) ?? trip.policy ?? undefined;
    return {
      ...trip,
      in_policy: inPolicy ?? trip.in_policy,
      policy,
    };
  }

  private toArray(value: unknown): TrainTrip[] {
    if (!value) return [];
    if (Array.isArray(value)) return value as TrainTrip[];
    if (typeof value === 'object') return [value as TrainTrip];
    return [];
  }

  private mapTripToCard(trip: TrainTrip, category: 'recommended' | 'other'): TrainOption {
    const isInPolicy = resolveIsInPolicy(trip) ?? false;
    const policy = buildTrainTripCardPolicy(trip.id, trip.policy, isInPolicy) ?? {
      is_in_policy: isInPolicy,
      in_policy: isInPolicy,
      requires_approval: resolveRequiresApproval(trip),
    };

    return {
      id: String(trip.id),
      operator: trip.operator?.name ?? '',
      code: trip.train_number ?? '',
      from: trip.from_station?.name ?? '',
      to: trip.to_station?.name ?? '',
      departureTime: trip.departure_time?.slice(0, 5) ?? '',
      arrivalTime: trip.arrival_time?.slice(0, 5) ?? '',
      duration: formatDuration(trip.duration_minutes),
      stops: trip.stops_text ?? 'Direct',
      price: trip.price ?? 0,
      currency: trip.currency ?? 'SAR',
      seatsLeft: trip.seats_left ?? 0,
      image: trip.operator?.logo_url || 'assets/FakeImage/Trains.svg',
      rating: 4.5,
      category,
      departureCode: trip.from_station?.code ?? '',
      arrivalCode: trip.to_station?.code ?? '',
      refundable: trip.refundable ?? false,
      upgradeAvailable: trip.upgradeAvailable,
      has_corporate_fare: trip.has_corporate_fare ?? false,
      policy,
      isInPolicy,
      recommended_savings: trip.recommended_savings ?? null
    };
  }
}
