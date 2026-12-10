import { BookingSegmentState, InsuranceReference } from '../../services/models/booking.model';
import { FlightDetails } from '../../services/models/flight-details.model';

export interface FlightExtraService {
  name: string;
  amount: number;
  id: string;
}

export interface FlightBaggageOption {
  value: string;
  label: string;
  baggageId: number;
}

interface SegmentFareTotals {
  baseFare: number;
  taxes: number;
  platformFee: number;
  /** Sum of API `price` per unique leg (per passenger, before × traveler count). */
  pricePerPassenger: number;
}

function resolveSegmentTicketPrice(flightDetails: FlightDetails): number {
  const price = Number(flightDetails.price ?? 0);
  if (price > 0) {
    return price;
  }
  const base = Number(flightDetails.base_fare ?? 0);
  const taxes = Number(flightDetails.taxes ?? 0);
  const platform = Number(flightDetails.platform_fee ?? 0);
  return base + taxes + platform;
}

function resolveFareSegments(
  segments: BookingSegmentState[],
  cache: Map<number, FlightDetails>,
  fallbackFlightId?: number | null,
): BookingSegmentState[] {
  if (segments.length > 0) {
    return segments;
  }
  const tripId = fallbackFlightId ?? null;
  if (tripId && cache.has(tripId)) {
    return [
      {
        flightTripId: tripId,
        travelers: [],
        baggage: [],
        upgrades: [],
      },
    ];
  }
  return segments;
}

function accumulateLegFares(
  flightDetails: FlightDetails,
  totals: SegmentFareTotals,
): void {
  totals.baseFare += Number(flightDetails.base_fare ?? 0);
  totals.taxes += Number(flightDetails.taxes ?? 0);
  totals.platformFee += Number(flightDetails.platform_fee ?? 0);
  totals.pricePerPassenger += resolveSegmentTicketPrice(flightDetails);
}

/** Sums fare fields once per unique `flightTripId`. */
function sumSegmentFareFields(
  segments: BookingSegmentState[],
  cache: Map<number, FlightDetails>,
  fallbackFlightId?: number | null,
): SegmentFareTotals {
  const totals: SegmentFareTotals = {
    baseFare: 0,
    taxes: 0,
    platformFee: 0,
    pricePerPassenger: 0,
  };
  const seenTripIds = new Set<number>();
  const effectiveSegments = resolveFareSegments(segments, cache, fallbackFlightId);

  effectiveSegments.forEach((segment) => {
    const tripId = segment.flightTripId;
    if (!tripId || seenTripIds.has(tripId)) {
      return;
    }
    const flightDetails = cache.get(tripId);
    if (!flightDetails) {
      return;
    }
    seenTripIds.add(tripId);
    accumulateLegFares(flightDetails, totals);
  });

  return totals;
}

export function normalizeFlightPassengerCount(ticketCount: number): number {
  return Math.max(1, ticketCount);
}

/** Ticket subtotal: sum of API `price` per leg × number of travelers. */
export function computeFlightTicketSubtotal(
  segments: BookingSegmentState[],
  cache: Map<number, FlightDetails>,
  ticketCount: number,
  fallbackFlightId?: number | null,
): number {
  const { pricePerPassenger, baseFare, taxes, platformFee } = sumSegmentFareFields(
    segments,
    cache,
    fallbackFlightId,
  );
  const n = normalizeFlightPassengerCount(ticketCount);
  const fromPrice = pricePerPassenger * n;
  if (fromPrice > 0) {
    return fromPrice;
  }
  return (baseFare + taxes + platformFee) * n;
}

/**
 * Grand total = every line shown in the fare summary (base + other services).
 * Ticket portion equals `price` × travelers when API fields are consistent
 * (base_fare + taxes + platform_fee = price).
 */
export function computeFlightFareSummaryTotal(
  baseFare: Record<string, number>,
  otherServices: FlightExtraService[],
): number {
  const baseTotal = Object.values(baseFare).reduce(
    (sum, amount) => sum + (Number(amount) || 0),
    0,
  );
  const otherTotal = otherServices.reduce(
    (sum, line) => sum + (Number(line.amount) || 0),
    0,
  );
  return baseTotal + otherTotal;
}

export function buildBaseFare(
  segments: BookingSegmentState[],
  cache: Map<number, FlightDetails>,
  ticketCount: number,
  fallbackFlightId?: number | null,
): Record<string, number> {
  const { baseFare } = sumSegmentFareFields(segments, cache, fallbackFlightId);
  const n = normalizeFlightPassengerCount(ticketCount);
  return {
    'FLIGHT_BOOKING.FARE_SUMMARY_ADULT_TICKETS': baseFare * n,
  };
}

export function buildOtherServices(
  segments: BookingSegmentState[],
  cache: Map<number, FlightDetails>,
  insuranceState: InsuranceReference[],
  ticketCount = 1,
  fallbackFlightId?: number | null,
): FlightExtraService[] {
  const services: FlightExtraService[] = [];
  const n = normalizeFlightPassengerCount(ticketCount);
  const { taxes, platformFee } = sumSegmentFareFields(segments, cache, fallbackFlightId);
  const effectiveSegments = resolveFareSegments(segments, cache, fallbackFlightId);

  if (taxes * n > 0) {
    services.push({
      name: 'FLIGHT_BOOKING.FARE_SUMMARY_TAXES_FEES',
      amount: taxes * n,
      id: 'taxes_and_fees',
    });
  }
  if (platformFee * n > 0) {
    services.push({
      name: 'FLIGHT_BOOKING.FARE_SUMMARY_PLATFORM_FEES',
      amount: platformFee * n,
      id: 'platform_fees',
    });
  }

  let totalBaggagePrice = 0;
  let totalMealsPrice = 0;
  let totalSeatsPrice = 0;

  effectiveSegments.forEach((segment, segmentIndex) => {
    const flightDetails = cache.get(segment.flightTripId);
    if (!flightDetails) {
      return;
    }

    segment.travelers.forEach((traveler) => {
      const baggageOptions = flightDetails.baggage_options;
      if (!traveler.baggage?.length || !baggageOptions) {
        return;
      }
      traveler.baggage.forEach((baggageSelection) => {
        const perKgOption = baggageOptions.extra_options?.per_kg?.find(
          (opt) => opt.id === baggageSelection.baggage_pricing_id,
        );
        if (perKgOption) {
          totalBaggagePrice += perKgOption.price;
        }
        const perBagOption = baggageOptions.extra_options?.per_bag?.find(
          (opt) => opt.id === baggageSelection.baggage_pricing_id,
        );
        if (perBagOption) {
          totalBaggagePrice += perBagOption.price;
        }
      });
    });

    const mealOptions = flightDetails.meal_options || [];
    segment.travelers.forEach((traveler) => {
      for (const line of traveler.meals ?? []) {
        if (line.units <= 0) {
          continue;
        }
        const meal = mealOptions.find((m) => m.id === line.meal_option_id);
        if (meal?.price && meal.price > 0) {
          totalMealsPrice += meal.price * line.units;
        }
      }
    });

    segment.travelers.forEach((traveler) => {
      if (!traveler.seatId || !flightDetails.seat_map) {
        return;
      }
      const seat = flightDetails.seat_map.seats.find((s) => s.id === traveler.seatId);
      if (seat && seat.price > 0) {
        totalSeatsPrice += seat.price;
      }
    });

    if (segmentIndex === 0) {
      const insurance = flightDetails.insurance;
      if (insuranceState.length > 0 && insurance && insurance.price > 0) {
        services.push({
          name: 'FLIGHT_BOOKING.FARE_SUMMARY_EXTRA_INSURANCE',
          amount: insurance.price * segment.travelers.length,
          id: `insurance_${segment.flightTripId}`,
        });
      }
    }
  });

  if (totalBaggagePrice > 0) {
    services.push({
      name: 'FLIGHT_BOOKING.FARE_SUMMARY_EXTRA_BAGGAGE',
      amount: totalBaggagePrice,
      id: 'baggage_all_segments_all_travelers',
    });
  }
  if (totalMealsPrice > 0) {
    services.push({
      name: 'FLIGHT_BOOKING.FARE_SUMMARY_EXTRA_MEALS',
      amount: totalMealsPrice,
      id: 'meals_all_segments_all_travelers',
    });
  }
  if (totalSeatsPrice > 0) {
    services.push({
      name: 'FLIGHT_BOOKING.FARE_SUMMARY_EXTRA_SEATS',
      amount: totalSeatsPrice,
      id: 'seats_all_segments_all_travelers',
    });
  }

  return services;
}

export function toBaggageSelectOptions(
  flightDetails: FlightDetails | null | undefined,
): FlightBaggageOption[] {
  if (!flightDetails?.baggage_options) {
    return [];
  }
  const options = flightDetails.baggage_options;
  const selectOptions: FlightBaggageOption[] = [];

  options.extra_options?.per_kg?.forEach((opt) => {
    selectOptions.push({
      value: `per_kg_${opt.id}`,
      label: `${opt.quantity_kg} kg - ${opt.price} ${flightDetails.currency || 'SAR'}`,
      baggageId: opt.id,
    });
  });
  options.extra_options?.per_bag?.forEach((opt) => {
    selectOptions.push({
      value: `per_bag_${opt.id}`,
      label: `${opt.quantity_bags} bag(s) - ${opt.price} ${flightDetails.currency || 'SAR'}`,
      baggageId: opt.id,
    });
  });

  return selectOptions;
}
