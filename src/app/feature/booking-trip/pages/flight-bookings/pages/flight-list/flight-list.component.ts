import { Component, computed, signal, inject, OnInit } from '@angular/core';
import { Location } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { DrawerComponent } from "src/app/feature/booking-trip/shared/ui/drawer/drawer.component";
import { FlightDetailsDrawerComponent } from "flight-booking/components/flight-details-drawer/flight-details-drawer.component";
import { TranslateModule } from '@ngx-translate/core';
import {
    DialogComponent,
    FilterPayload,
    FiltersSidebarComponent,
    FlightDetailsFacade,
    FlightSearchFilters,
    FlightsOptionsFacade,
    FlightsSearchFacade,
    LoadingDataFlightComponent,
    RoundTripCardListComponent,
    RoundTripDiscountCartListComponent,
    SearchbarListFlightsComponent,
    SearchbarMultiCityComponent,
    ShareDialogComponent,
    ShareItinerarDialogComponent,
} from './index';
import { Flight } from '../../services/models/flight-search.model';
import { FlightListMainCardComponent } from "booking-trip-shared/business/flight-list-main-card/flight-list-main-card.component";
import { mapTravelClassToCabinLabel } from '../../../../shared/utils/travel-class-options.util';
import { FormsModule } from '@angular/forms';
import { NoDataComponent } from "shared/components/no-data/no-data.component";
import { CheckboxInputComponent } from "shared/components/inputs/checkbox-input/checkbox-input.component";
import { FlightsNoDataComponent } from 'shared/svg/flights-no-data/flights-no-data.component';
import { RoutingUtil } from '../../../../utils/routing.util';
import { BookingStateService } from '../../services/state/booking.state';
import { parseSearchTravelersFromQueryParams } from '../../../../utils/helpers/search-travelers.util';
@Component({
    imports: [TranslateModule, FormsModule, SearchbarListFlightsComponent, FlightListMainCardComponent, FiltersSidebarComponent, FlightDetailsDrawerComponent, DrawerComponent, NoDataComponent, RoundTripCardListComponent, SearchbarMultiCityComponent, CheckboxInputComponent, DialogComponent, ShareDialogComponent, ShareItinerarDialogComponent, LoadingDataFlightComponent],
    templateUrl: './flight-list.component.html',
    styleUrl: './flight-list.component.css'
})
export class FlightListComponent implements OnInit {
    private readonly routingUtil = inject(RoutingUtil);
    private readonly router = inject(Router);
    private readonly route = inject(ActivatedRoute);
    private readonly location = inject(Location);
    private readonly searchFacade = inject(FlightsSearchFacade);
    private readonly flightDetailsFacade = inject(FlightDetailsFacade);
    readonly optionsFacade = inject(FlightsOptionsFacade);
    private readonly bookingState = inject(BookingStateService);
    readonly combindFlight = signal<boolean>(false);
    readonly noAllBookingDataSvg = FlightsNoDataComponent;
    readonly showDetails = signal(false);
    readonly selectedFlight = signal<Flight | null>(null);
    readonly currentPage = signal(1);
    readonly itemsPerPage = 6;
    readonly selectedSegment = signal<number>(0);
    readonly expandedFlights = signal<Record<string, boolean>>({});
    readonly selectedOptions = signal<Record<string, string>>({});
    readonly showOtherFlights = signal<boolean>(true);
    readonly displayedSearchType = signal<'one_way' | 'round_trip' | 'multi_city'>('one_way');
    get showOtherFlightsValue(): boolean {
        return this.showOtherFlights();
    }
    set showOtherFlightsValue(value: boolean) {
        this.showOtherFlights.set(value);
    }
    readonly shareDialogState = signal<{
        flight: Flight | null;
        open: boolean;
    }>({ flight: null, open: false });
    readonly shareItinerarDialogState = signal<{
        flightId: string | null;
        open: boolean;
    }>({ flightId: null, open: false });
    /** Home-search “Booking for” (business / personal / …), not flight traveler ids. */
    readonly bookingType = computed(() => {
        const t = this.bookingState.bookingType();
        switch (t) {
            case 'business': return 'business';
            case 'guest': return 'guest';
            case 'lta': return 'lta';
            case 'direct': return 'direct';
            case 'personal': return 'personal';
            default: return 'personal';
        }
    });
    readonly searchState = computed(() => {
        const criteria = this.searchFacade.criteria();
        if (!criteria) {
            return {
                tripType: 'One Way' as const,
                from: '',
                to: '',
                departureDate: '',
                returnDate: undefined,
                travelers: 1,
                cabinClass: 'Economy' as const,
                segments: []
            };
        }
        const fromCity = this.optionsFacade.getCityById(criteria.from_city_id || 0);
        const toCity = this.optionsFacade.getCityById(criteria.to_city_id || 0);
        const fromAirport = fromCity?.airports?.[0];
        const toAirport = toCity?.airports?.[0];
        const tripType: 'One Way' | 'Round Trip' | 'Multi City' = criteria.search_type === 'one_way' ? 'One Way' :
            criteria.search_type === 'round_trip' ? 'Round Trip' :
                criteria.search_type === 'multi_city' ? 'Multi City' : 'One Way';
        const cabinClass = mapTravelClassToCabinLabel(criteria.class);
        const segments: Array<{
            from_city_id: number;
            to_city_id: number;
            departure_date: string;
        }> = [];
        if (criteria.search_type === 'multi_city') {
            if (criteria.from_city_id && criteria.to_city_id && criteria.departure_date) {
                segments.push({
                    from_city_id: criteria.from_city_id,
                    to_city_id: criteria.to_city_id,
                    departure_date: criteria.departure_date
                });
            }
            if (criteria.segments?.length) {
                segments.push(...criteria.segments);
            }
        }
        return {
            tripType,
            from: fromCity?.name || '',
            from_code: fromAirport?.code || '',
            to: toCity?.name || '',
            to_code: toAirport?.code || '',
            departureDate: criteria.departure_date,
            returnDate: criteria.return_date,
            travelers: 1,
            cabinClass,
            segments
        };
    });
    readonly loadingDataFlight = this.searchFacade.isLoading;
    readonly searchError = this.searchFacade.error;
    readonly recommendedFlights = computed<Flight[]>(() => {
        const recommended = this.searchFacade.recommendedFlight();
        return recommended ? [recommended] : [];
    });
    readonly otherFlights = computed<Flight[]>(() => {
        return this.searchFacade.otherFlights();
    });
    readonly recommendedRoundTrip = computed<{
        departure: Flight;
        return?: Flight;
    }[]>(() => {
        if (this.displayedSearchType() !== 'round_trip')
            return [];
        const recommended = this.searchFacade.recommendedFlight();
        if (!recommended)
            return [];
        return [{ departure: recommended, return: recommended.return_flight }];
    });
    readonly otherRoundTrip = computed<{
        departure: Flight;
        return?: Flight;
    }[]>(() => {
        if (this.displayedSearchType() !== 'round_trip')
            return [];
        const flights = this.searchFacade.otherFlights();
        return flights.map(flight => ({
            departure: flight,
            return: flight.return_flight
        }));
    });
    private getAllSegments(flight: Flight): Flight[] {
        const segments: Flight[] = [flight];
        if (flight.child_segments) {
            segments.push(...this.getAllSegments(flight.child_segments));
        }
        return segments;
    }
    readonly recommendedMultiCity = computed<{
        segments: Flight[];
        totalPrice: number;
        currency: string;
    }[]>(() => {
        if (this.displayedSearchType() !== 'multi_city')
            return [];
        const recommended = this.searchFacade.recommendedFlight();
        if (!recommended)
            return [];
        const segments = this.getAllSegments(recommended);
        const totalPrice = segments.reduce((sum, seg) => sum + seg.price, 0);
        return [{
                segments,
                totalPrice,
                currency: recommended.currency || 'SAR'
            }];
    });
    readonly otherMultiCity = computed<{
        segments: Flight[];
        totalPrice: number;
        currency: string;
    }[]>(() => {
        if (this.displayedSearchType() !== 'multi_city')
            return [];
        const flights = this.searchFacade.otherFlights();
        return flights.map(flight => {
            const segments = this.getAllSegments(flight);
            const totalPrice = segments.reduce((sum, seg) => sum + seg.price, 0);
            return {
                segments,
                totalPrice,
                currency: flight.currency || 'SAR'
            };
        });
    });
    readonly totalPages = computed(() => {
        let total = 0;
        if (this.displayedSearchType() === 'multi_city' && this.combindFlight()) {
            total = this.otherMultiCity().length;
        }
        else if (this.displayedSearchType() === 'round_trip' && this.combindFlight()) {
            total = this.otherRoundTrip().length;
        }
        else {
            total = this.otherFlights().length;
        }
        return Math.max(1, Math.ceil(total / this.itemsPerPage));
    });
    readonly paginatedOther = computed(() => {
        let all: any[] = [];
        if (this.displayedSearchType() === 'multi_city' && this.combindFlight()) {
            all = this.otherMultiCity();
        }
        else if (this.displayedSearchType() === 'round_trip' && this.combindFlight()) {
            all = this.otherRoundTrip();
        }
        else {
            all = this.otherFlights();
        }
        const start = (this.currentPage() - 1) * this.itemsPerPage;
        return all.slice(start, start + this.itemsPerPage);
    });
    readonly pageNumbers = computed(() => {
        const tp = this.totalPages();
        return Array.from({ length: tp }, (_, i) => i + 1);
    });
    readonly showingText = computed(() => {
        let total = 0;
        if (this.displayedSearchType() === 'multi_city' && this.combindFlight()) {
            total = this.otherMultiCity().length;
        }
        else if (this.displayedSearchType() === 'round_trip' && this.combindFlight()) {
            total = this.otherRoundTrip().length;
        }
        else {
            total = this.otherFlights().length;
        }
        if (total === 0)
            return '0 - 0 of 0';
        const start = (this.currentPage() - 1) * this.itemsPerPage + 1;
        const end = Math.min(total, this.currentPage() * this.itemsPerPage);
        return `${start}-${end} of ${total}`;
    });
    ngOnInit(): void {
        if (this.optionsFacade.airports().length === 0) {
            this.optionsFacade.loadOptions();
        }
        this.optionsFacade.loadTravelers();
        const initial = this.searchFacade.criteria()?.search_type;
        if (initial) {
            this.displayedSearchType.set(initial);
        }
        this.route.queryParams.subscribe(params => {
            if (Object.keys(params).length > 0) {
                const travelers = parseSearchTravelersFromQueryParams(params as Record<string, unknown>);
                const criteria: any = {
                    search_type: params['search_type'] || 'one_way',
                    from_city_id: params['from_city_id'] ? Number(params['from_city_id']) : null,
                    to_city_id: params['to_city_id'] ? Number(params['to_city_id']) : null,
                    departure_date: params['departure_date'] || '',
                    return_date: params['return_date'] || undefined,
                    class: params['class'] || 'economy',
                    booking_for: travelers[0]?.traveler_id ?? (params['booking_for'] ? Number(params['booking_for']) : undefined),
                    travelers: travelers.length > 0 ? travelers : undefined
                };
                if (params['search_type'] === 'multi_city' && params['segments']) {
                    try {
                        criteria.segments = JSON.parse(params['segments']);
                    }
                    catch (e) {
                        criteria.segments = [];
                    }
                }
                this.searchFacade.setCriteria(criteria);
                this.displayedSearchType.set(criteria.search_type);
                if (criteria.search_type === 'multi_city' && criteria.segments?.length > 0) {
                    this.selectedSegment.set(0);
                }
                else if (criteria.search_type === 'round_trip') {
                    this.selectedSegment.set(0);
                }
            }
        });
    }
    isFlightExpanded(flightId: string): boolean {
        return this.expandedFlights()[flightId] || false;
    }
    toggleFlightExpanded(flightId: string): void {
        this.expandedFlights.update(state => ({
            ...state,
            [flightId]: !state[flightId]
        }));
    }
    openModal(flight?: Flight): void {
        if (flight) {
            this.selectedFlight.set(flight);
            this.flightDetailsFacade.loadFlightDetails(flight.id);
        }
        this.showDetails.set(true);
    }
    closeModal(): void {
        this.showDetails.set(false);
        this.selectedFlight.set(null);
    }
    openShareDialog(flight: Flight): void {
        this.shareDialogState.set({ flight, open: true });
    }
    closeShareDialog(): void {
        this.shareDialogState.set({ flight: null, open: false });
    }
    openShareItinerarDialog(flightId: string): void {
        const currentFlight = this.shareDialogState().flight;
        this.shareDialogState.set({ flight: null, open: false });
        this.shareItinerarDialogState.set({ flightId: flightId || (currentFlight?.id.toString() ?? null), open: true });
    }
    closeShareItinerarDialog(): void {
        this.shareItinerarDialogState.set({ flightId: null, open: false });
    }
    getShareItineraryFlightId(): number | null {
        const flightId = this.shareItinerarDialogState().flightId;
        return flightId ? Number(flightId) : null;
    }
    getCurrentShareFlight(): Flight | null {
        return this.shareDialogState().flight;
    }
    backToPreviousPage(): void {
        this.location.back();
    }
    navigateToTripDetails(flightId: number): void {
        if (!flightId)
            return;
        const currentQueryParams = this.route.snapshot.queryParams;
        if (currentQueryParams['travelers']) {
            try {
                const travelers = JSON.parse(currentQueryParams['travelers']);
            }
            catch (e) {
            }
        }
        this.routingUtil.navigate(`flights/trip-details/${flightId}/overview`)
            .catch(() => { });
    }
    onPageChange(page: number): void {
        if (page < 1 || page > this.totalPages())
            return;
        this.currentPage.set(page);
    }
    selectSegment(index: number): void {
        this.selectedSegment.set(index);
    }
    handleFilterChange(payload: FilterPayload): void {
        const filters: Partial<FlightSearchFilters> = {
            sort_by: 'price_asc',
            price_max: payload.price > 0 ? payload.price : undefined,
            price_min: payload.price > 0 ? 0 : undefined,
            stops: payload.departure.length > 0 || payload.arrival.length > 0 ? '0' : undefined
        };
        this.searchFacade.setFilters(filters);
    }
    onFlightSelectionChanged(selection: string): void {
        this.combindFlight.set(selection === 'combined');
    }
    handleQuickSearch(criteria: any): void {
        if (criteria) {
            this.displayedSearchType.set(criteria.search_type);
            this.searchFacade.submitSearch(criteria);
        }
    }
    onBrowseSearchTypeChange(searchType: 'one_way' | 'round_trip' | 'multi_city'): void {
        this.displayedSearchType.set(searchType);
        this.selectedSegment.set(0);
    }
    onRoundTripShare(flight: Flight): void {
        this.openShareDialog(flight);
    }
    onRoundTripSelect(flightId: string): void {
        this.navigateToTripDetails(Number(flightId));
    }
    getFormattedDateShort(dateValue: string | Date | null | undefined): string {
        if (!dateValue)
            return '';
        return this.searchFacade.formatDateShort(typeof dateValue === 'string' ? dateValue : dateValue?.toString() || '');
    }
    readonly trackByFlight = (_index: number, flight: Flight) => flight.id;
}
