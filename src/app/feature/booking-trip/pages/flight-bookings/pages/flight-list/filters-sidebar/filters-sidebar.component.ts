import { Component, computed, input, output, signal, inject, effect } from '@angular/core';
import {
  isBusinessBookingType,
  isValidTripBookingType,
} from '../../../../../shared/utils/trip-booking-type.util';
import type { TripBookingForType } from '../../../../../shared/models/trip-booking-type.model';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { SelectInputComponent } from 'shared/components/inputs';
import { RadioInputComponent } from 'src/app/shared/components/inputs/radio-input/radio-input.component';
import { AuthService } from 'src/app/feature/Auth/auth.service';
import { FlightsSearchFacade } from '../../../services/state/flights-search.facade';
import { FlightsOptionsFacade } from '../../../services/state/flights-options.facade';
import { FlightSearchFilters } from '../../../services/models/flight-search.model';
@Component({
    selector: 'app-filters-sidebar',
    imports: [SelectInputComponent, RadioInputComponent, FormsModule, TranslateModule],
    templateUrl: './filters-sidebar.component.html',
    styleUrl: './filters-sidebar.component.css'
})
export class FiltersSidebarComponent {
    private readonly authService = inject(AuthService);
    private readonly searchFacade = inject(FlightsSearchFacade);
    private readonly optionsFacade = inject(FlightsOptionsFacade);
    sortBy = input<string>('Select');
    showFilters = input<string>();
    bookingType = input<TripBookingForType>('business');
    initialFlightSelection = input<string>('individual');
    filtersChanged = output<any>();
    flightSelectionChanged = output<string>();
    readonly sortOptions = computed(() => {
        const opts = this.optionsFacade.filterOptions()?.sort_options;
        return opts || [];
    });
    readonly airlines = computed(() => {
        const opts = this.optionsFacade.filterOptions()?.airlines;
        return opts || [];
    });
    readonly timeRanges = computed(() => {
        const opts = this.optionsFacade.filterOptions()?.time_ranges;
        return opts || { departure: [], arrival: [] };
    });
    readonly fareTypes = computed(() => {
        const opts = this.optionsFacade.filterOptions()?.fare_types;
        return opts || [];
    });
    readonly baggageOptions = computed(() => {
        const opts = this.optionsFacade.filterOptions()?.baggage_options;
        return opts || [];
    });
    readonly stopsOptions = computed(() => {
        const opts = this.optionsFacade.filterOptions()?.stops;
        return opts || [];
    });
    readonly policyOptions = computed(() => {
        const opts = this.optionsFacade.filterOptions()?.policy_options;
        return opts || [];
    });
    readonly priceRange = computed(() => {
        return this.optionsFacade.filterOptions()?.price_range || null;
    });
    readonly selectedSortBy = signal<string>('');
    readonly selectedAirlines = signal<number[]>([]);
    readonly priceMin = signal<number>(0);
    readonly priceMax = signal<number>(0);
    readonly selectedStops = signal<string[]>([]);
    readonly selectedDepartureTimes = signal<string[]>([]);
    readonly selectedArrivalTimes = signal<string[]>([]);
    readonly selectedFareTypes = signal<string[]>([]);
    readonly selectedBaggage = signal<string[]>([]);
    readonly selectedPolicy = signal<string>('');
    readonly viewAllAirlines = signal<boolean>(false);
    readonly flightSelectionView = signal<string>('individual');
    readonly expanded = signal<Record<string, boolean>>({
        filters: true,
        price: true,
        timings: true,
        airlines: false,
        fare: false,
        baggages: false,
        stops: false,
        policy: false
    });
    readonly flightSelectionOptions = [
        { label: 'FLIGHT_BOOKING.FILTERS_SIDEBAR.INDIVIDUAL_FLIGHT', value: 'individual' },
        { label: 'FLIGHT_BOOKING.FILTERS_SIDEBAR.COMBINED_FLIGHT', value: 'combined' }
    ];
    readonly hasSortOptions = computed(() => this.sortOptions().length > 0);
    readonly hasAirlines = computed(() => this.airlines().length > 0);
    readonly hasDepartureTimes = computed(() => (this.timeRanges().departure?.length || 0) > 0);
    readonly hasArrivalTimes = computed(() => (this.timeRanges().arrival?.length || 0) > 0);
    readonly hasTimeRanges = computed(() => this.hasDepartureTimes() || this.hasArrivalTimes());
    readonly hasFareTypes = computed(() => this.fareTypes().length > 0);
    readonly hasBaggageOptions = computed(() => this.baggageOptions().length > 0);
    readonly hasStopsOptions = computed(() => this.stopsOptions().length > 0);
    readonly hasPolicyOptions = computed(() => this.policyOptions().length > 0);
    readonly hasPriceRange = computed(() => this.priceRange() !== null);
    readonly isCorporateOrStaff = computed(() => {
        const user = this.authService.getCurrentUser();
        const role = user?.role?.toLowerCase() || '';
        return role === 'corporate_admin' || role === 'employee';
    });
    readonly shouldShowPolicySection = computed(() => {
        return this.isCorporateOrStaff()
            && isBusinessBookingType(this.bookingType())
            && this.hasPolicyOptions();
    });
    readonly visibleAirlines = computed(() => {
        const all = this.airlines();
        return this.viewAllAirlines() ? all : all.slice(0, 3);
    });
    readonly activeFiltersCount = computed(() => {
        let count = 0;
        if (this.selectedSortBy() && this.selectedSortBy() !== '') {
            count++;
        }
        if (this.selectedAirlines().length > 0) {
            count++;
        }
        const priceRange = this.priceRange();
        if (priceRange) {
            const minPrice = this.priceMin();
            const maxPrice = this.priceMax();
            if (minPrice > priceRange.min || maxPrice < priceRange.max) {
                count++;
            }
        }
        if (this.selectedStops().length > 0) {
            count++;
        }
        if (this.selectedDepartureTimes().length > 0) {
            count++;
        }
        if (this.selectedArrivalTimes().length > 0) {
            count++;
        }
        if (this.selectedFareTypes().length > 0) {
            count++;
        }
        if (this.selectedBaggage().length > 0) {
            count++;
        }
        if (this.selectedPolicy() && this.selectedPolicy() !== '') {
            count++;
        }
        return count;
    });
    constructor() {
        effect(() => {
            const initial = this.initialFlightSelection();
            if (initial)
                this.flightSelectionView.set(initial);
        });
        effect(() => {
            const range = this.priceRange();
            if (range) {
                this.priceMin.set(range.min);
                this.priceMax.set(range.max);
            }
        });
    }
    toggle(section: string): void {
        this.expanded.update(v => ({ ...v, [section]: !v[section] }));
    }
    onSortByChange(value: string | number | null | (string | number)[]): void {
        if (!value || Array.isArray(value))
            return;
        const stringValue = String(value);
        this.selectedSortBy.set(stringValue);
        this.emitFilters();
    }
    onPriceMinChange(value: string | number): void {
        const numValue = typeof value === 'number' ? value : Number(value);
        this.priceMin.set(numValue);
        this.emitFilters();
    }
    onPriceMaxChange(value: string | number): void {
        const numValue = typeof value === 'number' ? value : Number(value);
        this.priceMax.set(numValue);
        this.emitFilters();
    }
    onAirlineToggle(airlineId: number, checked: boolean): void {
        this.selectedAirlines.update(list => {
            if (checked && !list.includes(airlineId))
                return [...list, airlineId];
            if (!checked)
                return list.filter(id => id !== airlineId);
            return list;
        });
        this.emitFilters();
    }
    selectAllAirlines(): void {
        const allIds = this.airlines().map(a => a.id);
        this.selectedAirlines.set(allIds);
        this.emitFilters();
    }
    clearAirlines(): void {
        this.selectedAirlines.set([]);
        this.emitFilters();
    }
    toggleViewMoreAirlines(): void {
        this.viewAllAirlines.update(v => !v);
    }
    onDepartureTimeToggle(value: string): void {
        this.selectedDepartureTimes.update(list => list.includes(value) ? list.filter(v => v !== value) : [...list, value]);
        this.emitFilters();
    }
    onArrivalTimeToggle(value: string): void {
        this.selectedArrivalTimes.update(list => list.includes(value) ? list.filter(v => v !== value) : [...list, value]);
        this.emitFilters();
    }
    onStopsToggle(value: string, checked: boolean): void {
        this.selectedStops.update(list => {
            if (checked && !list.includes(value))
                return [...list, value];
            if (!checked)
                return list.filter(v => v !== value);
            return list;
        });
        this.emitFilters();
    }
    isStopsSelected(value: string): boolean {
        return this.selectedStops().includes(value);
    }
    onFareTypeToggle(value: string, checked: boolean): void {
        this.selectedFareTypes.update(list => {
            if (checked && !list.includes(value))
                return [...list, value];
            if (!checked)
                return list.filter(v => v !== value);
            return list;
        });
        this.emitFilters();
    }
    isFareTypeSelected(value: string): boolean {
        return this.selectedFareTypes().includes(value);
    }
    onBaggageToggle(value: string, checked: boolean): void {
        this.selectedBaggage.update(list => {
            if (checked && !list.includes(value))
                return [...list, value];
            if (!checked)
                return list.filter(v => v !== value);
            return list;
        });
        this.emitFilters();
    }
    isBaggageSelected(value: string): boolean {
        return this.selectedBaggage().includes(value);
    }
    onPolicyChange(value: string): void {
        this.selectedPolicy.set(value);
        this.emitFilters();
    }
    onFlightSelectionChange(value: string | number): void {
        const stringValue = String(value);
        this.flightSelectionView.set(stringValue);
        this.flightSelectionChanged.emit(stringValue);
    }
    resetFilters(): void {
        const range = this.priceRange();
        this.selectedSortBy.set('');
        this.selectedAirlines.set([]);
        this.priceMin.set(range?.min || 0);
        this.priceMax.set(range?.max || 0);
        this.selectedStops.set([]);
        this.selectedDepartureTimes.set([]);
        this.selectedArrivalTimes.set([]);
        this.selectedFareTypes.set([]);
        this.selectedBaggage.set([]);
        this.selectedPolicy.set('');
        this.viewAllAirlines.set(false);
        this.searchFacade.resetFilters();
    }
    private emitFilters(): void {
        const priceRange = this.priceRange();
        const filters: Partial<FlightSearchFilters> = {};
        const sortBy = this.selectedSortBy();
        if (sortBy && sortBy !== '') {
            filters.sort_by = sortBy;
        }
        else {
            filters.sort_by = undefined;
        }
        const airlines = this.selectedAirlines();
        if (airlines.length > 0) {
            filters.airlines = [...airlines];
        }
        else {
            filters.airlines = undefined;
        }
        const minPrice = this.priceMin();
        const maxPrice = this.priceMax();
        if (priceRange) {
            if (minPrice > priceRange.min) {
                filters.price_min = minPrice;
            }
            else {
                filters.price_min = undefined;
            }
            if (maxPrice < priceRange.max) {
                filters.price_max = maxPrice;
            }
            else {
                filters.price_max = undefined;
            }
        }
        const stops = this.selectedStops();
        if (stops.length > 0) {
            filters.stops = stops[0];
        }
        else {
            filters.stops = undefined;
        }
        const departureTimes = this.selectedDepartureTimes();
        if (departureTimes.length > 0) {
            filters.departure_time_range = departureTimes[0];
        }
        else {
            filters.departure_time_range = undefined;
        }
        const arrivalTimes = this.selectedArrivalTimes();
        if (arrivalTimes.length > 0) {
            filters.arrival_time_range = arrivalTimes[0];
        }
        else {
            filters.arrival_time_range = undefined;
        }
        const fareTypes = this.selectedFareTypes();
        if (fareTypes.length > 0) {
            filters.fare_type = fareTypes[0];
        }
        else {
            filters.fare_type = undefined;
        }
        const baggage = this.selectedBaggage();
        if (baggage.length > 0) {
            filters.baggage_included = baggage[0] === 'included';
        }
        else {
            filters.baggage_included = undefined;
        }
        const policy = this.selectedPolicy();
        if (policy && policy !== '') {
            filters.in_policy = policy === 'in_policy';
        }
        else {
            filters.in_policy = undefined;
        }
        this.searchFacade.setFilters(filters);
    }
    isAirlineSelected(airlineId: number): boolean {
        return this.selectedAirlines().includes(airlineId);
    }
    isDepartureTimeSelected(value: string): boolean {
        return this.selectedDepartureTimes().includes(value);
    }
    isArrivalTimeSelected(value: string): boolean {
        return this.selectedArrivalTimes().includes(value);
    }
}
