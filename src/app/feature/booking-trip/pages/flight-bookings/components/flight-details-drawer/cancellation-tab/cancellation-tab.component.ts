import { Component, input, computed, inject } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { FlightDetails } from '../../../services/models/flight-details.model';
import { FlightDetailsFacade } from '../../../services/state/flight-details.facade';
@Component({
    selector: 'app-cancellation-tab',
    imports: [TranslateModule],
    templateUrl: './cancellation-tab.component.html',
    styleUrl: './cancellation-tab.component.css'
})
export class CancellationTabComponent {
    private readonly flightDetailsFacade = inject(FlightDetailsFacade);
    flight = input.required<FlightDetails | any>();
    readonly cancellationRules = computed(() => {
        const flight = this.flight();
        if (!flight?.fare_rules?.rules?.cancellation)
            return null;
        return flight.fare_rules.rules.cancellation;
    });
    readonly changeRules = computed(() => {
        const flight = this.flight();
        if (!flight?.fare_rules?.rules?.change)
            return null;
        return flight.fare_rules.rules.change;
    });
    readonly cancellationTableRows = computed(() => {
        const rules = this.cancellationRules();
        if (!rules)
            return [];
        const rows: Array<{
            time: string;
            policy: string;
        }> = [];
        if (rules.before_departure) {
            const before = rules.before_departure;
            let policyText = '';
            if (before.refundable) {
                policyText = 'Refundable';
                if (before.tax_refundable) {
                    policyText += '. Tax refundable';
                }
                else {
                    policyText += '. Tax non-refundable';
                }
            }
            else {
                policyText = 'Non-refundable';
            }
            if (before.note) {
                policyText += `. ${before.note}`;
            }
            rows.push({
                time: 'Before Departure',
                policy: policyText
            });
        }
        if (rules.after_departure) {
            const after = rules.after_departure;
            let policyText = '';
            if (after.refundable) {
                policyText = 'Refundable';
            }
            else {
                policyText = 'Non-refundable';
            }
            if (after.note) {
                policyText += `. ${after.note}`;
            }
            rows.push({
                time: 'After Departure',
                policy: policyText
            });
        }
        return rows;
    });
    readonly airlineName = computed(() => {
        return this.flight()?.airline?.name || '';
    });
    readonly airlineLogo = computed(() => {
        return this.flight()?.airline?.logo_url || this.flight()?.airline?.logo || '';
    });
    readonly route = computed<{
        from: {
            city: string;
            code: string;
        };
        to: {
            city: string;
            code: string;
        };
    }>(() => {
        const flight = this.flight();
        if (!flight) {
            return {
                from: { city: '', code: '' },
                to: { city: '', code: '' }
            };
        }
        return {
            from: {
                city: flight.from_airport?.city?.name || '',
                code: flight.from_airport?.code || flight.from_airport?.iata_code || ''
            },
            to: {
                city: flight.to_airport?.city?.name || '',
                code: flight.to_airport?.code || flight.to_airport?.iata_code || ''
            }
        };
    });
    readonly flightSegments = computed(() => {
        const flight = this.flight();
        if (!flight)
            return [];
        const segments: any[] = [];
        const cache = this.flightDetailsFacade.flightDetailsCache();
        const mainFlightDetails = cache.get(flight.id) || flight;
        segments.push(mainFlightDetails);
        if (flight.return_trip_id) {
            const returnFlightDetails = this.flightDetailsFacade.getFlightDetails(flight.return_trip_id);
            if (returnFlightDetails) {
                segments.push(returnFlightDetails);
            }
            else if (flight.return_segment) {
                segments.push(flight.return_segment);
            }
        }
        else if (flight.return_flight) {
            const returnFlightDetails = cache.get(flight.return_flight.id) || flight.return_flight;
            segments.push(returnFlightDetails);
        }
        else if (flight.return_segment) {
            segments.push(flight.return_segment);
        }
        if (flight.child_segment_ids && flight.child_segment_ids.length > 0) {
            flight.child_segment_ids.forEach((segmentId: number) => {
                const segmentDetails = this.flightDetailsFacade.getFlightDetails(segmentId);
                if (segmentDetails) {
                    segments.push(segmentDetails);
                }
            });
        }
        else if (flight.child_segments) {
            let current: any = flight.child_segments;
            while (current) {
                const segmentDetails = cache.get(current.id) || current;
                segments.push(segmentDetails);
                current = current.child_segments;
            }
        }
        return segments;
    });
    getCancellationRules(segment: any) {
        if (!segment?.fare_rules?.rules?.cancellation)
            return null;
        return segment.fare_rules.rules.cancellation;
    }
    getCancellationTableRows(segment: any): Array<{
        time: string;
        policy: string;
        isRefundable: boolean;
    }> {
        const rules = this.getCancellationRules(segment);
        if (!rules)
            return [];
        const rows: Array<{
            time: string;
            policy: string;
            isRefundable: boolean;
        }> = [];
        if (rules.before_departure) {
            const before = rules.before_departure;
            const isRefundable = before.refundable === true;
            let policyText = '';
            if (before.note && before.note.trim()) {
                policyText = before.note.trim();
            }
            else {
                if (isRefundable) {
                    policyText = 'Refundable';
                    if (before.tax_refundable === true) {
                        policyText += '. Tax refundable';
                    }
                    else {
                        policyText += '. Tax non-refundable';
                    }
                }
                else {
                    policyText = 'Non-refundable';
                    if (before.tax_refundable === false) {
                        policyText += '. Tax non-refundable';
                    }
                }
            }
            rows.push({
                time: 'Current Time Period\nBefore departure',
                policy: policyText,
                isRefundable
            });
        }
        if (rules.after_departure) {
            const after = rules.after_departure;
            const isRefundable = after.refundable === true;
            let policyText = '';
            if (after.note && after.note.trim()) {
                policyText = after.note.trim();
            }
            else {
                if (isRefundable) {
                    policyText = 'Refundable';
                    if (after.tax_refundable === true) {
                        policyText += '. Tax refundable';
                    }
                    else if (after.tax_refundable === false) {
                        policyText += '. Tax non-refundable';
                    }
                }
                else {
                    policyText = 'Non-refundable';
                    if (after.tax_refundable === false) {
                        policyText += '. Tax non-refundable';
                    }
                }
            }
            rows.push({
                time: 'After departure',
                policy: policyText,
                isRefundable
            });
        }
        return rows;
    }
    getAirlineName(segment: any): string {
        return segment?.airline?.name || '';
    }
    getAirlineLogo(segment: any): string {
        return segment?.airline?.logo_url || segment?.airline?.logo || '';
    }
    getRoute(segment: any): {
        from: {
            city: string;
            code: string;
        };
        to: {
            city: string;
            code: string;
        };
    } {
        if (!segment) {
            return {
                from: { city: '', code: '' },
                to: { city: '', code: '' }
            };
        }
        return {
            from: {
                city: segment.from_airport?.city?.name || '',
                code: segment.from_airport?.code || segment.from_airport?.iata_code || ''
            },
            to: {
                city: segment.to_airport?.city?.name || '',
                code: segment.to_airport?.code || segment.to_airport?.iata_code || ''
            }
        };
    }
}
