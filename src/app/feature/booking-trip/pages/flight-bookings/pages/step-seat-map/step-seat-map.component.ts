import { BookingService, OtherService } from 'flight-booking/services/booking.service';
import { Component, inject, signal, computed, OnInit, effect, DestroyRef, untracked } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule, DatePipe, Location } from '@angular/common';
import { Router, ActivatedRoute, NavigationStart } from '@angular/router';
import { filter } from 'rxjs/operators';
import { TripDetailsCardComponent } from "../../../../shared/business/trip-details-card/trip-details-card.component";
import { BookingPageHeadComponent } from "shared/components/booking-page-head/booking-page-head.component";
import { LineDetailsCardComponent } from 'shared/components/cards/line-details-card/line-details-card.component';
import { TranslateModule } from '@ngx-translate/core';
import { SeatMapComponent, SeatStatus } from 'src/app/feature/booking-trip/shared/business/seat-map/seat-map.component';
import { FlightDetailsFacade } from '../../services/state/flight-details.facade';
import { BookingFacade } from '../../services/state/booking.facade';
import { FlightsSearchFacade } from '../../services/state/flights-search.facade';
import { FlightsOptionsFacade } from '../../services/state/flights-options.facade';
import { RoutingUtil } from '../../../../utils/routing.util';
import { toSeatMapLayout, toSeatStatusMap } from '../../utils/helpers/flight-seat-map.util';
import { matchMealByPreference, pickAvailableSeatByPreference } from '../../utils/helpers/flight-preference-selection.util';
import { toFlightStepDetailsVm } from '../../utils/mappers/flight-details-step-ui.mapper';
import { MealOption, Seat, TravelerPreference } from '../../services/models/flight-details.model';
import { TravelerData } from '../../services/models/booking.model';
@Component({
    selector: 'app-step-seat-map',
    standalone: true,
    imports: [CommonModule, TripDetailsCardComponent, BookingPageHeadComponent, LineDetailsCardComponent, TranslateModule, SeatMapComponent],
    templateUrl: './step-seat-map.component.html',
    styleUrl: './step-seat-map.component.css'
})
export class StepSeatMapComponent implements OnInit {
    readonly bookingService = inject(BookingService);
    private readonly router = inject(Router);
    private readonly route = inject(ActivatedRoute);
    private readonly routingUtil = inject(RoutingUtil);
    private readonly location = inject(Location);
    private readonly flightDetailsFacade = inject(FlightDetailsFacade);
    private readonly bookingFacade = inject(BookingFacade);
    private readonly flightsSearchFacade = inject(FlightsSearchFacade);
    private readonly flightsOptionsFacade = inject(FlightsOptionsFacade);
    private readonly datePipe = new DatePipe('en-US');
    private readonly destroyRef = inject(DestroyRef);
    private lastFareSummaryUpdate: string = '';
    private readonly preferenceAppliedSegmentIds = new Set<number>();
    constructor() {
        this.initializeFareSummaryEffect();
        this.initializePreferenceSelectionEffect();
        this.router.events
            .pipe(
                filter((e): e is NavigationStart => e instanceof NavigationStart),
                takeUntilDestroyed(this.destroyRef),
            )
            .subscribe((e) => {
                const from = this.router.url;
                const to = e.url;
                if (!from.includes('/seats') || to.includes('/seats')) {
                    return;
                }
                if (this.isForwardNavigationFromSeatStep(to)) {
                    return;
                }
                this.bookingFacade.clearSeatAndMealSelections();
                this.bookingService.updateOtherServices(this.bookingFacade.otherServices());
            });
    }
    /** Skip reset when continuing to confirmation or payment. */
    private isForwardNavigationFromSeatStep(targetUrl: string): boolean {
        return targetUrl.includes('confirmation') || targetUrl.includes('payment');
    }
    ngOnInit() {
        this.bookingService.currentStep.set(2);
        const segments = this.flightSegmentsForTabs();
        if (segments.length > 0 && !this.selectedFlightId()) {
            this.flightDetailsFacade.selectFlight(segments[0].flightId);
        }
        this.flightsOptionsFacade.ensureTravelersLoaded();
    }
    readonly activeTab = signal<'seat' | 'meal'>('seat');
    readonly flightSegmentsForTabs = this.flightDetailsFacade.flightSegments;
    readonly selectedFlightId = this.flightDetailsFacade.selectedFlightId;
    readonly selectedFlightDetails = this.flightDetailsFacade.selectedFlightDetails;
    readonly flightDetailsCache = this.flightDetailsFacade.flightDetailsCache;
    readonly flightDetails = this.flightDetailsFacade.flightDetails;
    readonly isLoading = this.flightDetailsFacade.isLoading;
    /** Same passenger list as trip-details / session (not search-tab TravelerFacade alone). */
    readonly totalTravelers = computed(() => this.bookingFacade.totalTravelers());
    /** Cap seat picks per leg (same count as segment traveler slots / train behavior). */
    readonly maxSeatsForCurrentFlight = computed(() => {
        const selectedId = this.selectedFlightId();
        if (!selectedId) {
            return this.bookingFacade.totalTravelers();
        }
        const segmentIndex = this.bookingFacade.getSegmentIndexByFlightId(selectedId);
        if (segmentIndex === null) {
            return this.bookingFacade.totalTravelers();
        }
        const n = this.bookingFacade.segments()[segmentIndex]?.travelers.length ?? 0;
        return n > 0 ? n : this.bookingFacade.totalTravelers();
    });
    readonly currentFlightIndex = computed(() => {
        const selectedId = this.selectedFlightId();
        if (!selectedId)
            return 0;
        const segments = this.flightSegmentsForTabs();
        return segments.findIndex(seg => seg.flightId === selectedId);
    });
    readonly totalFlights = computed(() => {
        return this.flightSegmentsForTabs().length;
    });
    readonly canGoNext = computed(() => {
        return this.currentFlightIndex() < this.totalFlights() - 1;
    });
    readonly canGoPrevious = computed(() => {
        return this.currentFlightIndex() > 0;
    });
    readonly selectedSeats = computed(() => {
        const segments = this.bookingFacade.segments();
        const seatsMap = new Map<number, string[]>();
        segments.forEach(segment => {
            const flightId = segment.flightTripId;
            const flightDetails = this.flightDetailsCache().get(flightId);
            const seatNumbers = new Set<string>();
            segment.travelers.forEach(traveler => {
                if (traveler.seatId) {
                    const seat = flightDetails?.seat_map?.seats.find(s => s.id === traveler.seatId);
                    if (seat) {
                        seatNumbers.add(seat.seat_number);
                    }
                }
            });
            seatsMap.set(flightId, Array.from(seatNumbers));
        });
        return seatsMap;
    });
    readonly selectedMeals = computed(() => {
        const segments = this.bookingFacade.segments();
        const mealsMap = new Map<number, number[]>();
        segments.forEach(segment => {
            const mealIdsSet = new Set<number>();
            segment.travelers.forEach(traveler => {
                for (const line of traveler.meals ?? []) {
                    if (line.units > 0) {
                        mealIdsSet.add(line.meal_option_id);
                    }
                }
            });
            mealsMap.set(segment.flightTripId, Array.from(mealIdsSet));
        });
        return mealsMap;
    });
    readonly currentFlightSelectedSeats = computed(() => {
        const selectedId = this.selectedFlightId();
        if (!selectedId)
            return [];
        return this.selectedSeats().get(selectedId) || [];
    });
    readonly currentFlightSelectedMeals = computed(() => {
        const selectedId = this.selectedFlightId();
        if (!selectedId)
            return [];
        return this.selectedMeals().get(selectedId) || [];
    });
    readonly travelerLine = computed(() => {
        const root = this.bookingFacade.travelers();
        const bookingNames = root
            .map((traveler) => this.resolveTravelerDisplayName(traveler))
            .filter(Boolean);
        if (bookingNames.length) {
            return this.formatTravelerLine(bookingNames);
        }
        const c = this.flightsSearchFacade.criteria();
        const idsFromCriteria =
            c?.travelers?.length
                ? c.travelers.map((t) => t.traveler_id).filter((id) => id > 0)
                : c?.booking_for != null && c.booking_for !== undefined
                    ? [c.booking_for]
                    : [];
        const namesFromCriteria = idsFromCriteria
            .map((id) => {
                const traveler = this.flightsOptionsFacade.getTravelerById(id);
                return traveler?.name?.trim() || traveler?.email?.trim() || '';
            })
            .filter(Boolean);
        return this.formatTravelerLine(namesFromCriteria);
    });
    readonly transformedSeatData = computed(() => {
        const selectedId = this.selectedFlightId();
        if (!selectedId)
            return {};
        const flightDetails = this.flightDetailsCache().get(selectedId);
        return toSeatStatusMap(flightDetails?.seat_map);
    });
    readonly allSelectedSeatIds = computed(() => {
        const selectedId = this.selectedFlightId();
        if (!selectedId)
            return [];
        const flightDetails = this.flightDetailsCache().get(selectedId);
        const selectedSeatNumbers = this.currentFlightSelectedSeats();
        const seatIds: string[] = [];
        selectedSeatNumbers.forEach(seatNumber => {
            const seat = flightDetails?.seat_map?.seats.find(s => s.seat_number === seatNumber);
            if (seat) {
                seatIds.push(`${seat.row}${seat.letter}`);
            }
        });
        return seatIds;
    });
    readonly seatMapLayout = computed(() => {
        const selectedId = this.selectedFlightId();
        if (!selectedId)
            return toSeatMapLayout(null);
        const flightDetails = this.flightDetailsCache().get(selectedId);
        return toSeatMapLayout(flightDetails?.seat_map);
    });
    readonly routeInfo = computed(() => {
        const details = this.selectedFlightDetails();
        if (!details) {
            const mainDetails = this.flightDetails();
            if (!mainDetails)
                return { from: 'JED', to: 'DXB' };
            return {
                from: mainDetails.from_airport?.code || 'JED',
                to: mainDetails.to_airport?.code || 'DXB'
            };
        }
        return {
            from: details.from_airport?.code || 'JED',
            to: details.to_airport?.code || 'DXB'
        };
    });
    /** Train-style route line: city (or airport) names with destination IATA in parentheses. */
    readonly seatRouteTitle = computed(() => {
        const details = this.selectedFlightDetails() ?? this.flightDetails();
        if (!details) {
            return { from: '', to: '', toCode: '' };
        }
        const fromA = details.from_airport;
        const toA = details.to_airport;
        const fromCode = fromA?.iata_code || fromA?.code || '';
        const toCode = toA?.iata_code || toA?.code || '';
        const from =
            fromA?.city?.name?.trim() ||
            fromA?.name?.trim() ||
            fromCode;
        const to =
            toA?.city?.name?.trim() ||
            toA?.name?.trim() ||
            toCode;
        return { from, to, toCode };
    });
    readonly mealItems = computed(() => {
        const selectedId = this.selectedFlightId();
        if (!selectedId)
            return [];
        const flightDetails = this.flightDetailsCache().get(selectedId);
        if (!flightDetails)
            return [];
        const meals = flightDetails.meal_options || [];
        const segmentIndex = this.bookingFacade.getSegmentIndexByFlightId(selectedId);
        const lines =
            segmentIndex !== null
                ? this.bookingFacade.segments()[segmentIndex].travelers[0]?.meals ?? []
                : [];
        return meals.map(meal => {
            const units = lines.find(l => l.meal_option_id === meal.id)?.units ?? 0;
            return {
                id: meal.id,
                name: meal.name || 'Meal',
                price: meal.price || 0,
                veg: meal.meal_type?.toLowerCase().includes('veg') || false,
                added: units > 0,
                units
            };
        });
    });
    readonly bookingDetails = computed(() => {
        const details = this.flightDetails();
        const rows = this.bookingFacade.travelers();
        const adults = rows.filter((r) => r.type === 'adult').length;
        const children = rows.filter((r) => r.type === 'child').length;
        const infants = rows.filter((r) => r.type === 'infant').length;
        if (!details)
            return [];
        const departureDate = this.datePipe.transform(details.available_from || details.departure_time, 'dd MMMM yyyy') || '';
        const travelerText = rows.length > 0
            ? `${adults} ${adults === 1 ? 'Adult' : 'Adults'}` +
                (children > 0 ? `, ${children} ${children === 1 ? 'Child' : 'Children'}` : '') +
                (infants > 0 ? `, ${infants} ${infants === 1 ? 'Infant' : 'Infants'}` : '')
            : '0 Travelers';
        return [
            { key: 'FLIGHT_BOOKING.DEPARTURE', value: departureDate },
            { key: 'FLIGHT_BOOKING.TRAVELER', value: travelerText },
            { key: 'FLIGHT_BOOKING.CLASS', value: details.class || 'economy' }
        ];
    });
    readonly bookingData = computed(() => {
        const details = this.flightDetails();
        if (!details)
            return { trip_name: '', status: 'Pending Approval', traveler_name: '' };
        return {
            trip_name: `${details.from_airport?.city?.name || details.from_airport?.code} to ${details.to_airport?.city?.name || details.to_airport?.code}`,
            status: 'Pending Approval',
            traveler_name: ''
        };
    });
    readonly transformedFlightDetails = computed(() => {
        const details = this.selectedFlightDetails();
        if (!details) {
            const mainDetails = this.flightDetails();
            if (!mainDetails)
                return null;
            return toFlightStepDetailsVm(mainDetails);
        }
        return toFlightStepDetailsVm(details);
    });
    readonly tripType = computed(() => {
        const details = this.flightDetails();
        if (!details)
            return 'one_way';
        if (details.return_trip_id)
            return 'round_trip';
        if (details.return_flight)
            return 'round_trip';
        if (details.child_segment_ids && details.child_segment_ids.length > 0)
            return 'multi_city';
        if (details.child_segments)
            return 'multi_city';
        return 'one_way';
    });
    readonly flightType = computed(() => {
        const tripType = this.tripType();
        if (tripType === 'round_trip')
            return 'Round Trip';
        if (tripType === 'multi_city')
            return 'Multi City';
        return 'One Way';
    });
    readonly flightSegments = computed(() => {
        const details = this.flightDetails();
        if (!details)
            return [];
        const segments: any[] = [details];
        if (details.return_trip_id) {
            const returnFlightDetails = this.flightDetailsFacade.getFlightDetails(details.return_trip_id);
            if (returnFlightDetails) {
                segments.push(returnFlightDetails);
            }
            else if (details.return_segment) {
                segments.push(details.return_segment);
            }
        }
        else if (details.return_flight) {
            segments.push(details.return_flight);
        }
        if (details.child_segment_ids && details.child_segment_ids.length > 0) {
            details.child_segment_ids.forEach((segmentId) => {
                const segmentDetails = this.flightDetailsFacade.getFlightDetails(segmentId);
                if (segmentDetails) {
                    segments.push(segmentDetails);
                }
            });
        }
        else if (details.child_segments) {
            let current: any = details.child_segments;
            while (current) {
                segments.push(current);
                current = current.child_segments;
            }
        }
        return segments;
    });
    readonly transformedFlightSegments = computed(() => {
        return this.flightSegments().map(segment => toFlightStepDetailsVm(segment));
    });
    readonly shouldShowFlightTabs = computed(() => {
        const segments = this.flightSegmentsForTabs();
        return segments.length > 1;
    });
    readonly currentFlightLabel = computed(() => {
        const segments = this.flightSegmentsForTabs();
        const index = this.currentFlightIndex();
        if (segments[index]) {
            return segments[index].label;
        }
        return '';
    });
    readonly hasSeatMapData = computed(() => {
        const data = this.transformedSeatData();
        return data && Object.keys(data).length > 0;
    });
    readonly selectedSeatsCount = computed(() => {
        return this.currentFlightSelectedSeats().length;
    });
    readonly isSeatsSelectionValid = computed(() => true);
    goToNextFlight(): void {
        if (!this.canGoNext())
            return;
        const segments = this.flightSegmentsForTabs();
        const nextIndex = this.currentFlightIndex() + 1;
        if (segments[nextIndex]) {
            this.flightDetailsFacade.selectFlight(segments[nextIndex].flightId);
        }
    }
    goToPreviousFlight(): void {
        if (!this.canGoPrevious())
            return;
        const segments = this.flightSegmentsForTabs();
        const prevIndex = this.currentFlightIndex() - 1;
        if (segments[prevIndex]) {
            this.flightDetailsFacade.selectFlight(segments[prevIndex].flightId);
        }
    }
    onTravelerEditClick(): void {
        this.location.back();
    }

    /** Shared meal quantity (same for every traveler on this segment). */
    sharedMealUnits(mealOptionId: number): number {
        const selectedId = this.selectedFlightId();
        if (!selectedId) {
            return 0;
        }
        const segmentIndex = this.bookingFacade.getSegmentIndexByFlightId(selectedId);
        if (segmentIndex === null) {
            return 0;
        }
        const line = this.bookingFacade
            .segments()[segmentIndex]
            .travelers[0]?.meals?.find((m) => m.meal_option_id === mealOptionId);
        return line?.units ?? 0;
    }

    selectedSharedMealTypesCount(): number {
        const selectedId = this.selectedFlightId();
        if (!selectedId) {
            return 0;
        }
        const segmentIndex = this.bookingFacade.getSegmentIndexByFlightId(selectedId);
        if (segmentIndex === null) {
            return 0;
        }
        const lines = this.bookingFacade.segments()[segmentIndex].travelers[0]?.meals ?? [];
        return lines.filter((l) => l.units > 0).length;
    }

    onAddMeal(mealId: number): void {
        const selectedId = this.selectedFlightId();
        if (!selectedId)
            return;
        const segmentIndex = this.bookingFacade.getSegmentIndexByFlightId(selectedId);
        if (segmentIndex === null)
            return;
        const next = this.sharedMealUnits(mealId) + 1;
        this.bookingFacade.selectMealUnitsForAllTravelers(segmentIndex, mealId, next);
        this.updateFareSummaryImmediately();
    }

    decrementMeal(mealId: number): void {
        const selectedId = this.selectedFlightId();
        if (!selectedId)
            return;
        const segmentIndex = this.bookingFacade.getSegmentIndexByFlightId(selectedId);
        if (segmentIndex === null)
            return;
        const current = this.sharedMealUnits(mealId);
        if (current <= 1) {
            this.bookingFacade.selectMealUnitsForAllTravelers(segmentIndex, mealId, 0);
        }
        else {
            this.bookingFacade.selectMealUnitsForAllTravelers(segmentIndex, mealId, current - 1);
        }
        this.updateFareSummaryImmediately();
    }
    /** Removes prior flight extra lines so we can replace with aggregated Seat / Meal / Bag. */
    private stripFlightSeatMealBagFromOtherServices(services: OtherService[]): OtherService[] {
        return services.filter((s) => {
            const id = s.id ?? '';
            if (
                id === 'flight_seats_total' ||
                id === 'flight_meals_total' ||
                id === 'flight_baggage_total'
            ) {
                return false;
            }
            if (id.startsWith('baggage_') || id.startsWith('seats_') || id.startsWith('meals_')) {
                return false;
            }
            const lower = (s.name || '').toLowerCase();
            if (lower === 'seat' || lower === 'meal' || lower === 'bag') {
                return false;
            }
            if (
                s.name === 'FLIGHT_BOOKING.FARE_SUMMARY_AGG_SEAT' ||
                s.name === 'FLIGHT_BOOKING.FARE_SUMMARY_AGG_MEAL' ||
                s.name === 'FLIGHT_BOOKING.FARE_SUMMARY_AGG_BAG'
            ) {
                return false;
            }
            if (lower.includes('baggage')) {
                return false;
            }
            const raw = s.name || '';
            if (raw.includes('Seat') || raw.includes('Meal') || raw === 'Bag') {
                return false;
            }
            return true;
        });
    }

    private calculateSeatMealBagPrices(): OtherService[] {
        const services: OtherService[] = [];
        const segments = this.bookingFacade.segments();
        const cache = this.flightDetailsCache();
        let totalSeatAmount = 0;
        let totalMealAmount = 0;
        let totalBagAmount = 0;
        segments.forEach((segment) => {
            const flightDetails = cache.get(segment.flightTripId);
            if (!flightDetails) {
                return;
            }
            segment.travelers.forEach((traveler) => {
                if (traveler.seatId && flightDetails.seat_map) {
                    const seat = flightDetails.seat_map.seats.find(s => s.id === traveler.seatId);
                    if (seat && seat.price && seat.price > 0) {
                        totalSeatAmount += seat.price;
                    }
                }
            });
            const mealOptions = flightDetails.meal_options || [];
            segment.travelers.forEach((traveler) => {
                for (const line of traveler.meals ?? []) {
                    if (line.units <= 0) {
                        continue;
                    }
                    const meal = mealOptions.find(m => m.id === line.meal_option_id);
                    if (meal && meal.price && meal.price > 0) {
                        totalMealAmount += meal.price * line.units;
                    }
                }
            });
            const baggageOptions = flightDetails.baggage_options;
            if (baggageOptions) {
                segment.travelers.forEach((traveler) => {
                    for (const baggageSelection of traveler.baggage ?? []) {
                        const perKg = baggageOptions.extra_options?.per_kg?.find(
                            (opt) => opt.id === baggageSelection.baggage_pricing_id,
                        );
                        if (perKg && perKg.price && perKg.price > 0) {
                            totalBagAmount += perKg.price;
                        }
                        const perBag = baggageOptions.extra_options?.per_bag?.find(
                            (opt) => opt.id === baggageSelection.baggage_pricing_id,
                        );
                        if (perBag && perBag.price && perBag.price > 0) {
                            totalBagAmount += perBag.price;
                        }
                    }
                });
            }
        });
        if (totalSeatAmount > 0) {
            services.push({
                name: 'FLIGHT_BOOKING.FARE_SUMMARY_AGG_SEAT',
                amount: totalSeatAmount,
                id: 'flight_seats_total'
            });
        }
        if (totalMealAmount > 0) {
            services.push({
                name: 'FLIGHT_BOOKING.FARE_SUMMARY_AGG_MEAL',
                amount: totalMealAmount,
                id: 'flight_meals_total'
            });
        }
        if (totalBagAmount > 0) {
            services.push({
                name: 'FLIGHT_BOOKING.FARE_SUMMARY_AGG_BAG',
                amount: totalBagAmount,
                id: 'flight_baggage_total'
            });
        }
        return services;
    }
    private formatTravelerLine(names: string[]): string {
        const travelerNames = names.map((name) => name.trim()).filter(Boolean);
        if (travelerNames.length <= 1) {
            return travelerNames[0] ?? '';
        }
        return `${travelerNames[0]} +${travelerNames.length - 1}`;
    }
    private resolveTravelerDisplayName(traveler: TravelerData): string {
        const apiTraveler = traveler.traveler_id
            ? this.flightsOptionsFacade.getTravelerById(traveler.traveler_id)
            : null;
        return apiTraveler?.name?.trim()
            || [traveler.firstName, traveler.lastName].filter(Boolean).join(' ').trim()
            || apiTraveler?.email?.trim()
            || traveler.email?.trim()
            || '';
    }
    private initializePreferenceSelectionEffect(): void {
        effect(() => {
            const segments = this.bookingFacade.segments();
            const travelers = this.bookingFacade.travelers();
            const cache = this.flightDetailsCache();
            const savedPreferences = this.flightDetailsFacade.travelerPreferences();
            const mainDetails = this.flightDetails();
            if (!segments.length || !travelers.length || !mainDetails) {
                return;
            }
            untracked(() => {
                segments.forEach((segment, segmentIndex) => {
                    if (this.preferenceAppliedSegmentIds.has(segment.flightTripId)) {
                        return;
                    }
                    const details = cache.get(segment.flightTripId);
                    if (!details) {
                        return;
                    }
                    const seats = details.seat_map?.seats ?? [];
                    const meals = details.meal_options ?? [];
                    if (!seats.length && !meals.length) {
                        return;
                    }
                    this.applyTravelerPreferenceSelections(segmentIndex, seats, meals, travelers, savedPreferences);
                    this.preferenceAppliedSegmentIds.add(segment.flightTripId);
                });
            });
        });
    }
    private applyTravelerPreferenceSelections(
        segmentIndex: number,
        seats: Seat[],
        meals: MealOption[],
        travelers: TravelerData[],
        savedPreferences: TravelerPreference[],
    ): void {
        const segment = this.bookingFacade.segments()[segmentIndex];
        if (!segment) {
            return;
        }
        const takenSeatIds = new Set(
            segment.travelers
                .map((traveler) => traveler.seatId)
                .filter((seatId): seatId is number => seatId != null),
        );
        segment.travelers.forEach((segmentTraveler, travelerIndex) => {
            const rootTraveler = travelers[travelerIndex];
            const saved = savedPreferences.find((item) => item.traveler_id === rootTraveler?.traveler_id);
            if (!segmentTraveler.seatId && seats.length) {
                const seatPreference = rootTraveler?.preferences?.seat_preference || saved?.seat_preference;
                const seat = pickAvailableSeatByPreference(seats, seatPreference, takenSeatIds);
                if (seat) {
                    takenSeatIds.add(seat.id);
                    this.bookingFacade.updateTravelerSeat(segmentIndex, travelerIndex, seat.id);
                }
            }
            const hasMeals = (segmentTraveler.meals ?? []).some((meal) => meal.units > 0);
            if (!hasMeals && meals.length) {
                const mealPreference = rootTraveler?.preferences?.meal_preference || saved?.meal_preference;
                const meal = matchMealByPreference(meals, mealPreference);
                if (meal) {
                    this.bookingFacade.selectMealUnits(segmentIndex, travelerIndex, meal.id, 1);
                }
            }
        });
    }
    private initializeFareSummaryEffect(): void {
        effect(() => {
            const segments = this.bookingFacade.segments();
            const selectedSeats = this.selectedSeats();
            const selectedMeals = this.selectedMeals();
            if (segments.length === 0) {
                return;
            }
            const seatMealBagServices = this.calculateSeatMealBagPrices();
            const servicesHash = JSON.stringify(seatMealBagServices.map(s => `${s.name}:${s.amount}`).sort());
            if (servicesHash === this.lastFareSummaryUpdate) {
                return;
            }
            const currentServices = this.bookingService.otherServices();
            const filteredServices = this.stripFlightSeatMealBagFromOtherServices(currentServices);
            this.bookingService.updateOtherServices([...filteredServices, ...seatMealBagServices]);
            this.lastFareSummaryUpdate = servicesHash;
        });
    }
    private updateFareSummaryImmediately(): void {
        const seatMealBagServices = this.calculateSeatMealBagPrices();
        const servicesHash = JSON.stringify(seatMealBagServices.map(s => `${s.name}:${s.amount}`).sort());
        if (servicesHash === this.lastFareSummaryUpdate) {
            return;
        }
        const currentServices = this.bookingService.otherServices();
        const filteredServices = this.stripFlightSeatMealBagFromOtherServices(currentServices);
        this.bookingService.updateOtherServices([...filteredServices, ...seatMealBagServices]);
        this.lastFareSummaryUpdate = servicesHash;
    }
    setTab(tab: 'seat' | 'meal'): void {
        this.activeTab.set(tab);
    }
    skipForNow(): void {
        this.router.navigate(['../confirmation'], { relativeTo: this.route });
    }
    backToFlightList(): void {
        this.routingUtil.navigate('flights/list');
    }
    onSeatChange(seatIds: string[]): void {
        const selectedId = this.selectedFlightId();
        if (!selectedId)
            return;
        const segmentIndex = this.bookingFacade.getSegmentIndexByFlightId(selectedId);
        if (segmentIndex === null)
            return;
        const segment = this.bookingFacade.segments()[segmentIndex];
        const slotCount = segment?.travelers.length ?? this.bookingFacade.totalTravelers();
        if (slotCount === 0) {
            return;
        }
        const flightDetails = this.flightDetailsCache().get(selectedId);
        const selectedSeatNumbers: string[] = [];
        seatIds.forEach(seatId => {
            const seat = flightDetails?.seat_map?.seats.find(s => `${s.row}${s.letter}` === seatId);
            if (seat) {
                selectedSeatNumbers.push(seat.seat_number);
            }
        });
        for (let i = 0; i < slotCount; i++) {
            this.bookingFacade.updateTravelerSeat(segmentIndex, i, undefined);
        }
        selectedSeatNumbers.forEach((seatNumber, index) => {
            if (index < slotCount) {
                const seat = flightDetails?.seat_map?.seats.find(s => s.seat_number === seatNumber);
                if (seat) {
                    this.bookingFacade.updateTravelerSeat(segmentIndex, index, seat.id);
                }
            }
        });
    }
}
