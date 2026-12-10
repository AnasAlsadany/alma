import { Injectable, inject, computed, effect, signal } from '@angular/core';
import { toSignal, toObservable } from '@angular/core/rxjs-interop';
import { switchMap, catchError, of, EMPTY, timer, tap } from 'rxjs';
import { FlightsSearchService } from '../api/flights-search.service';
import { FlightsSearchState } from './flights-search.state';
import {
    FlightSearchCriteria,
    FlightSearchFilters,
    FlightSearchRequest,
    FlightSearchRequestSegment,
    FlightSearchSegment,
    FlightSearchTraveler,
} from '../models/flight-search.model';
import { normalizeFlightSearchResults } from '../../utils/mappers/flight-search-normalize.mapper';
import { toTravelerIdNumbers } from '../../../trains-booking/utils/helpers/train-format.util';
import {
    buildSearchTravelers,
    searchTravelersToIds,
} from '../../../../utils/helpers/search-travelers.util';
@Injectable({
    providedIn: 'root'
})
export class FlightsSearchFacade {
    private readonly searchService = inject(FlightsSearchService);
    private readonly state = inject(FlightsSearchState);
    // private readonly optionsFacade = inject(FlightsOptionsFacade);
    readonly isLoading = this.state.isLoading.asReadonly();
    readonly error = this.state.error.asReadonly();
    readonly recommendedFlight = this.state.recommendedFlight.asReadonly();
    readonly otherFlights = this.state.otherFlights.asReadonly();
    readonly criteria = this.state.criteria.asReadonly();
    readonly filters = this.state.filters.asReadonly();
    private includeFilters = signal<boolean>(false);
    private version = signal<number>(0);
    private prevCriteria: any = null;
    private readonly requestPayload = computed<FlightSearchRequest | null>(() => {
        const includeFilters = this.includeFilters();
        this.version();
        return this.buildSearchRequestPayload(includeFilters);
    });

    /** Same body as `POST /api/flights/search` (optionally with active list filters). */
    buildSearchRequestPayload(includeFilters = false): FlightSearchRequest | null {
        const criteria = this.state.criteria();
        const filters = this.state.filters();
        if (!criteria?.departure_date) {
            return null;
        }
        if (criteria.search_type === 'multi_city') {
            if (!criteria.from_city_id || !criteria.to_city_id || !criteria.segments?.length) {
                return null;
            }
        }
        else if (!criteria.from_city_id || !criteria.to_city_id) {
            return null;
        }
        const request: FlightSearchRequest = {
            search_type: criteria.search_type,
            departure_date: this.formatDateISO(criteria.departure_date),
            class: criteria.class,
        };
        if (criteria.from_city_id && criteria.to_city_id) {
            request.from_city_id = Number(criteria.from_city_id);
            request.to_city_id = Number(criteria.to_city_id);
        }
        if (criteria.search_type === 'round_trip' && criteria.return_date) {
            request.return_date = this.formatDateISO(criteria.return_date);
        }
        if (criteria.search_type === 'multi_city' && criteria.segments?.length) {
            request.segments = criteria.segments.map((seg: FlightSearchSegment): FlightSearchRequestSegment => ({
                from_city_id: Number(seg.from_city_id!),
                to_city_id: Number(seg.to_city_id!),
                departure_date: this.formatDateISO(seg.departure_date),
            }));
        }
        if (criteria.travelers?.length) {
            request.travelers = criteria.travelers;
        }
        if (criteria.booking_for != null && criteria.booking_for !== undefined) {
            const n = Number(criteria.booking_for);
            if (Number.isFinite(n) && n > 0) {
                request.booking_for = n;
            }
        }
        if (includeFilters && Object.keys(filters).length > 0) {
            const filtersObj: Record<string, unknown> = {};
            if (filters.sort_by) {
                filtersObj['sort_by'] = filters.sort_by;
            }
            if (filters.airlines?.length) {
                filtersObj['airlines'] = filters.airlines;
            }
            if (filters.price_min !== undefined && filters.price_min > 0) {
                filtersObj['price_min'] = filters.price_min;
            }
            if (filters.price_max !== undefined && filters.price_max > 0) {
                filtersObj['price_max'] = filters.price_max;
            }
            if (filters.stops) {
                filtersObj['stops'] = filters.stops;
            }
            if (filters.departure_time_range) {
                filtersObj['departure_time_range'] = filters.departure_time_range;
            }
            if (filters.arrival_time_range) {
                filtersObj['arrival_time_range'] = filters.arrival_time_range;
            }
            if (filters.fare_type) {
                filtersObj['fare_type'] = filters.fare_type;
            }
            if (filters.baggage_included !== undefined) {
                filtersObj['baggage_included'] = filters.baggage_included;
            }
            if (filters.in_policy !== undefined) {
                filtersObj['policy'] = filters.in_policy ? 'in_policy' : 'out_of_policy';
            }
            if (Object.keys(filtersObj).length > 0) {
                request.filters = filtersObj as FlightSearchRequest['filters'];
            }
        }
        return request;
    }
    private readonly searchStream$ = toObservable(this.requestPayload).pipe(switchMap(payload => {
        if (!payload) {
            this.state.setResults(null, []);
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
        const isNewSearch = !this.prevCriteria || this.criteriaChanged(this.prevCriteria, currentCriteria);
        this.prevCriteria = { ...currentCriteria };
        if (isNewSearch) {
            return this.executeSearch(payload);
        }
        return timer(1000).pipe(switchMap(() => this.executeSearch(payload)));
    }));
    private criteriaChanged(prev: any, curr: any): boolean {
        return (prev.search_type !== curr.search_type ||
            prev.from_city_id !== curr.from_city_id ||
            prev.to_city_id !== curr.to_city_id ||
            prev.departure_date !== curr.departure_date ||
            prev.return_date !== curr.return_date ||
            prev.class !== curr.class ||
            prev.booking_for !== curr.booking_for ||
            JSON.stringify(prev.travelers || []) !== JSON.stringify(curr.travelers || []) ||
            JSON.stringify(prev.segments || []) !== JSON.stringify(curr.segments || []));
    }
    private executeSearch(payload: FlightSearchRequest) {
        this.state.setError(null);
        this.state.setLoading(true);
        return this.searchService.searchFlights(payload).pipe(tap(response => {
            if (response?.status && response?.data) {
                const { recommended, others } = normalizeFlightSearchResults(
                    response.data.recommended || null,
                    response.data.others || [],
                );
                this.state.setResults(recommended, others);
            }
            else {
                const errorMessage = response?.message || 'No flights found for your search criteria';
                this.state.setError(errorMessage);
                this.state.setResults(null, []);
            }
            this.state.setLoading(false);
        }), catchError(error => {
            let errorMessage = 'An error occurred while searching for flights';
            if (error?.error) {
                if (error.error.message) {
                    errorMessage = error.error.message;
                }
                else if (error.error.error) {
                    errorMessage = error.error.error;
                }
                else if (typeof error.error === 'string') {
                    errorMessage = error.error;
                }
            }
            else if (error?.message) {
                errorMessage = error.message;
            }
            this.state.setError(errorMessage);
            this.state.setResults(null, []);
            return of({ status: false, data: { recommended: null, others: [] } });
        }));
    }
    private readonly searchSignal = toSignal(this.searchStream$, { initialValue: null });
    constructor() {
        effect(() => {
            const result = this.searchSignal();
            if (result && !result.status) {
                this.state.setLoading(false);
            }
        });
    }
    setCriteria(criteria: FlightSearchCriteria): void {
        this.state.setCriteria(criteria);
    }
    setFilters(filters: Partial<FlightSearchFilters>): void {
        this.state.setFilters(filters);
        this.includeFilters.set(true);
        this.version.update(v => v + 1);
    }
    resetFilters(): void {
        this.includeFilters.set(false);
        this.state.resetFilters();
    }
    submitSearch(formValue: any): void {
        this.includeFilters.set(false);
        this.state.resetFilters();
        const rawBookingFor = formValue.booking_for ?? formValue.bookingFor;
        const rawTravelers = formValue.travelers;
        let travelers: FlightSearchTraveler[] = Array.isArray(rawTravelers)
            ? rawTravelers.filter((t: FlightSearchTraveler) =>
                Number.isFinite(Number(t?.traveler_id)) && Number(t.traveler_id) > 0)
            : [];
        if (travelers.length === 0) {
            const rawTravelerIds = formValue.traveler_ids ?? formValue.travelerIds;
            let travelerIds = toTravelerIdNumbers(rawTravelerIds);
            if (travelerIds.length === 0) {
                travelerIds = toTravelerIdNumbers(rawBookingFor);
            }
            travelers = buildSearchTravelers(travelerIds, 'flight');
        }
        const travelerIds = searchTravelersToIds(travelers);
        const criteria: FlightSearchCriteria = {
            search_type: formValue.search_type || formValue.tripType || 'one_way',
            from_city_id: formValue.from_city_id || formValue.from ? Number(formValue.from_city_id || formValue.from) : null,
            to_city_id: formValue.to_city_id || formValue.to ? Number(formValue.to_city_id || formValue.to) : null,
            departure_date: this.formatDateISO(formValue.departure_date || formValue.departureDate),
            return_date: formValue.return_date || formValue.returnDate ? this.formatDateISO(formValue.return_date || formValue.returnDate) : undefined,
            class: formValue.class || formValue.travelClass || 'economy',
            booking_for: travelerIds[0],
            travelers: travelers.length > 0 ? travelers : undefined
        };
        if (criteria.search_type === 'multi_city' && formValue.segments?.length) {
            criteria.segments = formValue.segments.map((seg: any) => ({
                from_city_id: Number(seg.from_city_id || seg.from),
                to_city_id: Number(seg.to_city_id || seg.to),
                departure_date: this.formatDateISO(seg.departure_date || seg.departureDate)
            }));
        }
        this.setCriteria(criteria);
    }
    swapCities(): void {
        const criteria = this.criteria();
        if (!criteria?.from_city_id || !criteria?.to_city_id)
            return;
        this.setCriteria({
            ...criteria,
            from_city_id: criteria.to_city_id,
            to_city_id: criteria.from_city_id
        });
    }
    private formatDate(dateValue: string | Date | null | undefined, format: 'iso' | 'day' | 'short' | 'long' = 'iso'): string {
        if (!dateValue)
            return '';
        if (format === 'iso' && typeof dateValue === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dateValue)) {
            return dateValue;
        }
        const date = typeof dateValue === 'string' ? new Date(dateValue) : dateValue;
        if (!(date instanceof Date) || isNaN(date.getTime()))
            return '';
        const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
        const monthsShort = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const monthsLong = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
        switch (format) {
            case 'iso': {
                const year = date.getFullYear();
                const month = String(date.getMonth() + 1).padStart(2, '0');
                const day = String(date.getDate()).padStart(2, '0');
                return `${year}-${month}-${day}`;
            }
            case 'day':
                return days[date.getDay()];
            case 'short': {
                const day = date.getDate();
                const month = monthsShort[date.getMonth()];
                const year = date.getFullYear().toString().slice(-2);
                return `${day} ${month}'${year}`;
            }
            case 'long': {
                const dayName = days[date.getDay()];
                const day = date.getDate();
                const month = monthsLong[date.getMonth()];
                const year = date.getFullYear();
                return `${dayName}, ${day} ${month} ${year}`;
            }
            default:
                return '';
        }
    }
    formatDateISO(date: string | Date | null | undefined): string {
        return this.formatDate(date, 'iso');
    }
    formatDateDay(dateValue: string | null | undefined): string {
        return this.formatDate(dateValue, 'day');
    }
    formatDateShort(dateValue: string | null | undefined): string {
        return this.formatDate(dateValue, 'short');
    }
    formatDateLong(dateValue: string | Date | null | undefined): string {
        return this.formatDate(dateValue, 'long');
    }
    formatTime(dateTime: string | null | undefined): string {
        if (!dateTime)
            return '';
        if (/^\d{1,2}:\d{2}(:\d{2})?$/.test(dateTime)) {
            const parts = dateTime.split(':');
            const hours = parts[0].padStart(2, '0');
            const minutes = parts[1].padStart(2, '0');
            return `${hours}:${minutes}`;
        }
        const date = new Date(dateTime);
        if (isNaN(date.getTime()))
            return '';
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');
        return `${hours}:${minutes}`;
    }
    formatDuration(minutes: number | null | undefined): string {
        if (!minutes)
            return '0 h 0 m';
        const hours = Math.floor(minutes / 60);
        const mins = minutes % 60;
        return `${hours} h ${mins} m`;
    }
    formatPrice(price: number, currency: string = 'SAR'): string {
        const symbol = currency === 'SAR' ? 'SAR' : currency;
        return `${symbol} ${price.toFixed(2)}`;
    }

    // private resolveTravelerIds(criteria: FlightSearchCriteria): number[] {
    //     if (criteria.traveler_ids?.length) {
    //         return criteria.traveler_ids;
    //     }
    //     if (criteria.booking_for != null && Number.isFinite(Number(criteria.booking_for)) && Number(criteria.booking_for) > 0) {
    //         return [Number(criteria.booking_for)];
    //     }
    //     return [];
    // }

    // private buildTravelersForSearch(
    //     travelerIds: number[],
    //     storedTravelers?: TravelerReference[]
    // ): TravelerReference[] {
    //     this.optionsFacade.ensureTravelersLoaded();
    //     return toFlightSearchTravelerRefs(travelerIds, (id) => {
    //         const stored = storedTravelers?.find((traveler) => traveler.traveler_id === id);
    //         if (stored) {
    //             return stored.traveler_type;
    //         }
    //         return this.optionsFacade.getTravelerById(id)?.type;
    //     });
    // }
}
