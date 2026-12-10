import { Component, input, computed, inject } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { FlightDetails } from '../../../../pages/flight-bookings/services/models/flight-details.model';
import { FlightDetailsFacade } from '../../../../pages/flight-bookings/services/state/flight-details.facade';

export interface BaggagePolicy {
  route: string;
  title?: string;
  description?: string;
  table?: {
    headers: string[];
    rows: { time: string; policy: string }[];
  };
  links?: { text: string; href: string }[];
}

interface SegmentBaggagePolicy {
  segment: any;
  route: string;
  airlineName: string;
  airlineLogo: string;
  policies: BaggagePolicy[];
}

@Component({
  selector: 'app-baggage-policies',
  imports: [TranslateModule],
  templateUrl: './baggage-policies.component.html',
  styleUrl: './baggage-policies.component.css'
})
export class BaggagePoliciesComponent {
  private readonly flightDetailsFacade = inject(FlightDetailsFacade);

  flightDetails = input<FlightDetails | null>(null);

  /**
   * Get all flight segments (main, return, child segments) for round trip and multi-city
   * Each segment card will have its own baggage_policies from the API
   */
  readonly flightSegments = computed(() => {
    const flight = this.flightDetails();
    if (!flight) return [];

    const segments: any[] = [];
    const cache = this.flightDetailsFacade.flightDetailsCache();

    // Add main/departure flight (use full details from cache if available)
    const mainFlightDetails = cache.get(flight.id) || flight;
    segments.push(mainFlightDetails);

    // Handle round trip - NEW API STRUCTURE: Use return_trip_id to get from cache
    if (flight.return_trip_id) {
      const returnFlightDetails = this.flightDetailsFacade.getFlightDetails(flight.return_trip_id);
      if (returnFlightDetails) {
        segments.push(returnFlightDetails);
      } else if (flight.return_segment) {
        // Fallback to return_segment summary if cache not loaded yet
        segments.push(flight.return_segment);
      }
    }
    // LEGACY SUPPORT: Fallback to return_flight if return_trip_id not available
    else if (flight.return_flight) {
      const returnFlightDetails = cache.get(flight.return_flight.id) || flight.return_flight;
      segments.push(returnFlightDetails);
    } else if (flight.return_segment) {
      segments.push(flight.return_segment);
    }

    // Handle multi-city - NEW API STRUCTURE: Use child_segment_ids array to get from cache
    if (flight.child_segment_ids && flight.child_segment_ids.length > 0) {
      flight.child_segment_ids.forEach((segmentId: number) => {
        const segmentDetails = this.flightDetailsFacade.getFlightDetails(segmentId);
        if (segmentDetails) {
          segments.push(segmentDetails);
        }
      });
    }
    // LEGACY SUPPORT: Fallback to nested child_segments if child_segment_ids not available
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

  /**
   * Build baggage policies for all segments
   * Each segment gets its own card with its own policies
   */
  readonly segmentBaggagePolicies = computed(() => {
    const segments = this.flightSegments();
    if (segments.length === 0) return [];

    return segments.map(segment => {
      const policies = this.buildBaggagePoliciesForSegment(segment);
      const route = this.getRoute(segment);
      const routeName = `${route.from.city} (${route.from.code}) → ${route.to.city} (${route.to.code})`;

      return {
        segment,
        route: routeName,
        airlineName: segment?.airline?.name || '',
        airlineLogo: segment?.airline?.logo_url || segment?.airline?.logo || '',
        policies
      } as SegmentBaggagePolicy;
    });
  });

  /**
   * Build baggage policies for a specific flight segment
   */
  private buildBaggagePoliciesForSegment(segment: any): BaggagePolicy[] {
    if (!segment?.baggage_policies) return [];

    const policies: BaggagePolicy[] = [];
    const baggagePolicy = segment.baggage_policies;

    // Build route name
    const routeName = `${segment.from_airport?.city?.name || segment.from_airport?.code} → ${segment.to_airport?.city?.name || segment.to_airport?.code}`;

    // Policy for extra baggage cancellation/change
    if (baggagePolicy.policies?.extra_baggage) {
      policies.push({
        route: routeName,
        description: 'The following apply for cancellations or changes to purchased baggage allowance:',
        table: {
          headers: ['Time', 'Policy'],
          rows: [
            { time: 'Anytime', policy: 'Non-refundable (cannot be canceled)' }
          ]
        }
      });
    }

    return policies;
  }

  /**
   * Get route information from segment
   */
  private getRoute(segment: any): { from: { city: string; code: string }; to: { city: string; code: string } } {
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

  /**
   * Get airline name from segment
   */
  getAirlineName(segment: any): string {
    return segment?.airline?.name || '';
  }

  /**
   * Get airline logo from segment
   */
  getAirlineLogo(segment: any): string {
    return segment?.airline?.logo_url || segment?.airline?.logo || '';
  }

  // Legacy computed for backward compatibility
  readonly baggagePolicies = computed(() => {
    const segments = this.segmentBaggagePolicies();
    if (segments.length === 0) return [];
    // Return policies from first segment for backward compatibility
    return segments[0]?.policies || [];
  });

  readonly hasBaggagePolicies = computed(() => {
    return this.segmentBaggagePolicies().length > 0;
  });
}
