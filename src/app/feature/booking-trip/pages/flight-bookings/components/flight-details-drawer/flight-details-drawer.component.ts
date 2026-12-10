import { Component, computed, effect, inject, input, signal } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { Flight } from '../../services/models/flight-search.model';
import { TabsComponent } from '../../../../shared/ui/tabs/tabs.component';
import { FlightInformationCardComponent } from "../../../../shared/business/flight-information-card/flight-information-card.component";
import { CancellationTabComponent } from "./cancellation-tab/cancellation-tab.component";
import { FareRuleTabComponent } from "./fare-rule-tab/fare-rule-tab.component";
import { UpgradeTabComponent } from './upgrade-tab/upgrade-tab.component';
import { FlightDetailsFacade } from '../../services/state/flight-details.facade';
import { DateChangeTabComponent } from './date-change-tab/date-change-tab.component';
@Component({
    selector: 'app-flight-details-drawer',
    imports: [TabsComponent, FlightInformationCardComponent, CancellationTabComponent, FareRuleTabComponent, UpgradeTabComponent, DateChangeTabComponent, TranslateModule],
    templateUrl: './flight-details-drawer.component.html',
    styleUrl: './flight-details-drawer.component.css'
})
export class FlightDetailsDrawerComponent {
    private readonly flightDetailsFacade = inject(FlightDetailsFacade);
    readonly currentTab = signal<string>('FLIGHT_BOOKING.FLIGHT_INFORMATION');
    readonly tabs: string[] = [
        'FLIGHT_BOOKING.FLIGHT_INFORMATION',
        'FLIGHT_BOOKING.FARE_RULE',
        'FLIGHT_BOOKING.UPGRADE',
        'FLIGHT_BOOKING.CANCELLATION',
        'FLIGHT_BOOKING.DATE_CHANGE'
    ];
    flight = input<Flight | null>(null);
    initialTab = input<string>('FLIGHT_BOOKING.FLIGHT_INFORMATION');
    readonly selectedFlightDetails = this.flightDetailsFacade.selectedFlightDetails;
    readonly isLoading = this.flightDetailsFacade.isLoading;
    readonly error = this.flightDetailsFacade.error;
    readonly displayFlight = computed(() => {
        const selected = this.selectedFlightDetails();
        if (selected) {
            return selected;
        }
        return this.flight();
    });
    readonly informationSegments = computed(() => {
        const selected = this.selectedFlightDetails();
        const fallback = this.flight();
        const base = selected ?? fallback;
        if (!base) {
            return [];
        }
        const cache = this.flightDetailsFacade.flightDetailsCache();
        const seen = new Set<number>();
        const segments: Flight[] = [];
        const append = (segment: Flight | null | undefined) => {
            if (!segment?.id || seen.has(segment.id)) {
                return;
            }
            seen.add(segment.id);
            segments.push(segment);
        };
        append(base);
        const baseWithLinks = base as Flight & {
            return_trip_id?: number;
            return_flight?: Flight;
            child_segment_ids?: number[];
            child_segments?: Flight;
        };
        if (baseWithLinks.return_trip_id) {
            append(cache.get(baseWithLinks.return_trip_id) as unknown as Flight);
        } else if (baseWithLinks.return_flight) {
            append(baseWithLinks.return_flight);
        }
        (baseWithLinks.child_segment_ids ?? []).forEach((id) => {
            append(cache.get(id) as unknown as Flight);
        });
        if (segments.length <= 1 && baseWithLinks.child_segments) {
            let current: Flight | undefined = baseWithLinks.child_segments;
            while (current) {
                append(current);
                current = (current as Flight & { child_segments?: Flight }).child_segments;
            }
        }
        return segments;
    });
    constructor() {
        const initial = this.initialTab();
        if (initial && this.tabs.includes(initial)) {
            this.currentTab.set(initial);
        }
        effect(() => {
            const initial = this.initialTab();
            if (initial && this.tabs.includes(initial)) {
                this.currentTab.set(initial);
            }
        });
    }
}
