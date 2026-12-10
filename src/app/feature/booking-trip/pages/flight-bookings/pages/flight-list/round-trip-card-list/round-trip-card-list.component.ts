import { Component, Input, Output, EventEmitter, inject, computed } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { FlightListOptionCardComponent } from 'booking-trip-shared/business/flight-list-option-card/flight-list-option-card.component';
import { RoutingUtil } from '../../../../../utils/routing.util';
import { Flight } from '../../../services/models/flight-search.model';
import { FlightsSearchFacade } from '../../../services/state/flights-search.facade';
import { FlightOptionView } from 'booking-trip-shared/business/flight-list-main-card/flight-list-main-card.types';
import { FlightDetailsFacade } from '../../../services/state/flight-details.facade';
@Component({
    selector: 'app-round-trip-card-list',
    standalone: true,
    imports: [TranslateModule, FlightListOptionCardComponent],
    templateUrl: './round-trip-card-list.component.html',
    styleUrl: './round-trip-card-list.component.css'
})
export class RoundTripCardListComponent {
    private readonly routingUtil = inject(RoutingUtil);
    private readonly searchFacade = inject(FlightsSearchFacade);
    private readonly route = inject(ActivatedRoute);
    private readonly flightDetailsFacade = inject(FlightDetailsFacade);
    @Input()
    departureFlight!: Flight;
    @Input()
    returnFlight?: Flight;
    @Output()
    viewDetailsClick = new EventEmitter<void>();
    @Output()
    shareClick = new EventEmitter<void>();
    @Output()
    selectClick = new EventEmitter<void>();
    expanded = false;
    readonly departureDate = computed(() => {
        const dateStr = this.departureFlight.available_from || this.departureFlight.departure_time;
        return this.searchFacade.formatDateLong(dateStr);
    });
    readonly returnDate = computed(() => {
        if (!this.returnFlight)
            return '';
        const dateStr = this.returnFlight.available_from || this.returnFlight.departure_time;
        return this.searchFacade.formatDateLong(dateStr);
    });
    readonly departureTime = computed(() => this.searchFacade.formatTime(this.departureFlight.departure_time));
    readonly departureArrivalTime = computed(() => this.searchFacade.formatTime(this.departureFlight.arrival_time));
    readonly returnTime = computed(() => this.returnFlight ? this.searchFacade.formatTime(this.returnFlight.departure_time) : '');
    readonly returnArrivalTime = computed(() => this.returnFlight ? this.searchFacade.formatTime(this.returnFlight.arrival_time) : '');
    readonly departureDuration = computed(() => this.searchFacade.formatDuration(this.departureFlight.duration_minutes));
    readonly returnDuration = computed(() => this.returnFlight ? this.searchFacade.formatDuration(this.returnFlight.duration_minutes) : '');
    readonly departureRoute = computed(() => {
        const from = this.departureFlight.from_airport;
        const to = this.departureFlight.to_airport;
        return `${from.city?.name || ''} (${from.code || from.iata_code || ''}) - ${to.city?.name || ''} (${to.code || to.iata_code || ''})`;
    });
    readonly returnRoute = computed(() => {
        if (!this.returnFlight)
            return '';
        const from = this.returnFlight.from_airport;
        const to = this.returnFlight.to_airport;
        return `${from.city?.name || ''} (${from.code || from.iata_code || ''}) - ${to.city?.name || ''} (${to.code || to.iata_code || ''})`;
    });
    readonly totalPrice = computed(() => {
        const price = this.returnFlight ? (this.departureFlight.price + this.returnFlight.price) : this.departureFlight.price;
        return this.searchFacade.formatPrice(price, this.departureFlight.currency || 'SAR');
    });
    readonly seatsLeft = computed(() => {
        if (!this.returnFlight)
            return this.departureFlight.seats_left || 0;
        return Math.min(this.departureFlight.seats_left || 0, this.returnFlight.seats_left || 0);
    });
    readonly refundable = computed(() => {
        if (!this.returnFlight)
            return this.departureFlight.refundable;
        return this.departureFlight.refundable && this.returnFlight.refundable;
    });
    readonly corporateMessage = computed(() => {
        const hasCorporate = this.departureFlight.has_corporate_fare || this.returnFlight?.has_corporate_fare;
        return hasCorporate ? 'Corporate fare available' : null;
    });
    readonly returnBadges = computed(() => {
        if (!this.returnFlight)
            return [];
        return this.returnFlight.has_corporate_fare ? ['Corporate'] : [];
    });
    get options(): FlightOptionView[] {
        return [];
    }
    get mainDepartureCode(): string {
        return this.departureFlight.from_airport?.code || this.departureFlight.from_airport?.iata_code || '';
    }
    get mainArrivalCode(): string {
        return this.departureFlight.to_airport?.code || this.departureFlight.to_airport?.iata_code || '';
    }
    get departureStops(): string {
        return this.departureFlight.stops_count === 0 ? 'Non Stop' : `${this.departureFlight.stops_count} Stop${this.departureFlight.stops_count > 1 ? 's' : ''}`;
    }
    get returnStops(): string {
        if (!this.returnFlight)
            return '';
        return this.returnFlight.stops_count === 0 ? 'Non Stop' : `${this.returnFlight.stops_count} Stop${this.returnFlight.stops_count > 1 ? 's' : ''}`;
    }
    onSelectOption(id: string): void {
    }
    toggle(): void {
        this.expanded = !this.expanded;
    }
    onViewDetails(): void {
        this.viewDetailsClick.emit();
    }
    onShare(): void {
        this.shareClick.emit();
    }
    onSelect(): void {
        this.selectClick.emit();
        this.goToTripDetails(this.departureFlight.id.toString());
    }
    goToTripDetails(id: string): void {
        if (!id)
            return;
        this.routingUtil.navigate(`flights/trip-details/${id}/overview`)
            .catch(() => undefined);
    }
}
