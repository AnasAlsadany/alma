import { Component, input, signal, computed, effect, inject } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { Flight } from '../../../services/models/flight-search.model';
import { FlightDetails, FareRules } from '../../../services/models/flight-details.model';
import { FlightDetailsFacade } from '../../../services/state/flight-details.facade';
export interface FareRuleRoute {
    flightId: number;
    label: string;
    departureTime: string;
    arrivalTime: string;
    originCode: string;
    destinationCode: string;
    fareRules: FareRules | null;
}
@Component({
    selector: 'app-fare-rule-tab',
    standalone: true,
    imports: [TranslateModule],
    templateUrl: './fare-rule-tab.component.html',
    styleUrl: './fare-rule-tab.component.css'
})
export class FareRuleTabComponent {
    private readonly facade = inject(FlightDetailsFacade);
    flight = input<Flight | FlightDetails | null>(null);
    readonly selectedRouteIndex = signal(0);
    readonly routes = computed<FareRuleRoute[]>(() => {
        const f = this.flight();
        if (!f?.id)
            return [];
        const cache = this.facade.flightDetailsCache();
        const mainDetails = cache.get(f.id) || (f as FlightDetails).fare_rules ? (f as FlightDetails) : null;
        const mainFareRules = mainDetails?.fare_rules ?? null;
        const fromCode = f.from_airport?.code ?? '';
        const toCode = f.to_airport?.code ?? '';
        const list: FareRuleRoute[] = [{
                flightId: f.id,
                label: `${fromCode} → ${toCode}`,
                departureTime: String(f.departure_time ?? '').slice(0, 5),
                arrivalTime: String(f.arrival_time ?? '').slice(0, 5),
                originCode: fromCode,
                destinationCode: toCode,
                fareRules: mainFareRules
            }];
        const flightWithReturn = f as Flight & {
            return_trip_id?: number;
            child_segment_ids?: number[];
        };
        const returnId = flightWithReturn.return_trip_id;
        const childIds = flightWithReturn.child_segment_ids;
        if (returnId) {
            const returnDetails = cache.get(returnId);
            const returnFrom = returnDetails?.from_airport?.code ?? '';
            const returnTo = returnDetails?.to_airport?.code ?? '';
            list.push({
                flightId: returnId,
                label: `${returnFrom} → ${returnTo}`,
                departureTime: String(returnDetails?.departure_time ?? '').slice(0, 5),
                arrivalTime: String(returnDetails?.arrival_time ?? '').slice(0, 5),
                originCode: returnFrom,
                destinationCode: returnTo,
                fareRules: returnDetails?.fare_rules ?? null
            });
        }
        if (childIds?.length) {
            childIds.forEach((segId) => {
                const segDetails = cache.get(segId);
                const segFrom = segDetails?.from_airport?.code ?? '';
                const segTo = segDetails?.to_airport?.code ?? '';
                list.push({
                    flightId: segId,
                    label: `${segFrom} → ${segTo}`,
                    departureTime: String(segDetails?.departure_time ?? '').slice(0, 5),
                    arrivalTime: String(segDetails?.arrival_time ?? '').slice(0, 5),
                    originCode: segFrom,
                    destinationCode: segTo,
                    fareRules: segDetails?.fare_rules ?? null
                });
            });
        }
        return list;
    });
    readonly selectedRoute = computed(() => {
        const list = this.routes();
        const idx = this.selectedRouteIndex();
        return list[idx] ?? list[0] ?? null;
    });
    readonly isLoading = computed(() => {
        const f = this.flight();
        if (!f?.id)
            return false;
        return this.facade.loadingFlightIds().has(f.id);
    });
    constructor() {
        effect(() => {
            const f = this.flight();
            if (!f?.id)
                return;
            const cache = this.facade.flightDetailsCache();
            const flightWithReturn = f as Flight & {
                return_trip_id?: number;
                child_segment_ids?: number[];
            };
            const idsToLoad: number[] = [];
            if (!cache.get(f.id))
                idsToLoad.push(f.id);
            if (flightWithReturn.return_trip_id && !cache.get(flightWithReturn.return_trip_id)) {
                idsToLoad.push(flightWithReturn.return_trip_id);
            }
            (flightWithReturn.child_segment_ids ?? []).forEach((id) => {
                if (!cache.get(id))
                    idsToLoad.push(id);
            });
            if (idsToLoad.length > 0) {
                this.facade.preloadFlightDetails(idsToLoad);
            }
        });
    }
    selectRoute(index: number): void {
        this.selectedRouteIndex.set(index);
    }
    getFareItems(fareRules: FareRules | null): Array<{
        label: string;
        value: string;
    }> {
        if (!fareRules)
            return [];
        const items: Array<{
            label: string;
            value: string;
        }> = [];
        if (fareRules.rate_class != null)
            items.push({ label: 'Rate Class', value: fareRules.rate_class });
        if (fareRules.fare_class != null)
            items.push({ label: 'Fare Class', value: fareRules.fare_class });
        if (fareRules.marketing_company != null)
            items.push({ label: 'Marketing Company', value: fareRules.marketing_company });
        if (fareRules.booking_class != null)
            items.push({ label: 'Booking Class', value: fareRules.booking_class });
        if (fareRules.origin != null)
            items.push({ label: 'Origin', value: fareRules.origin });
        if (fareRules.destination != null)
            items.push({ label: 'Destination', value: fareRules.destination });
        if (items.length === 0 && fareRules.airline) {
            items.push({ label: 'Marketing Company', value: fareRules.airline });
        }
        return items;
    }
}
