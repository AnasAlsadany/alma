import {
    BookingBillingEntity,
    BookingRequest,
    BookingSegment,
    BookingSegmentState,
    TravelerData,
    TravelerReference,
} from '../../services/models/booking.model';

export function toBookingBillingEntity(state: {
    reasonForTravel?: string;
    travelRemarks?: string;
    billToClient?: boolean;
}): BookingBillingEntity {
    return {
        reason_for_travel: (state.reasonForTravel ?? '').trim(),
        travel_remarks: (state.travelRemarks ?? '').trim() || undefined,
        bill_to_client: state.billToClient ?? false,
    };
}

export function normalizeTravelerRefType(typeValue: string | undefined): 'user' | 'family_member' {
  const value = String(typeValue ?? 'user').toLowerCase();
  if (value === 'user' || value === 'staff' || value === 'employee') {
    return 'user';
  }
  return 'family_member';
}

export function toBookingSegments(segments: BookingSegmentState[]): BookingSegment[] {
  return segments.map((segment) => {
    const mapped: BookingSegment = {
      flight_trip_id: segment.flightTripId,
      travelers: segment.travelers.map((traveler) => {
        const segmentTraveler: BookingSegment['travelers'][number] = {
          traveler_index: traveler.travelerIndex
        };
        if (traveler.seatId) {
          segmentTraveler.seat = { seat_id: traveler.seatId };
        }
        if (traveler.meals?.length) {
          segmentTraveler.meals = traveler.meals
            .filter((meal) => meal.units > 0)
            .map((meal) => ({ meal_option_id: meal.meal_option_id, units: meal.units }));
        }
        if (traveler.baggage?.length) {
          segmentTraveler.baggage = traveler.baggage.map((bag) => ({ baggage_pricing_id: bag.baggage_pricing_id }));
        }
        return segmentTraveler;
      })
    };
    if (segment.upgrades?.length) {
      mapped.upgrades = segment.upgrades.map((upgrade) => ({ upgrade_id: upgrade.upgrade_id }));
    }
    return mapped;
  });
}

export function toTravelerReferences(
  rootTravelers: TravelerData[],
  defaultTravelerId: number | undefined,
  defaultTravelerType: 'user' | 'family_member'
): TravelerReference[] {
  if (rootTravelers.length === 0 && defaultTravelerId) {
    return [{
      traveler_type: normalizeTravelerRefType(defaultTravelerType),
      traveler_id: defaultTravelerId
    }];
  }

  return rootTravelers.map((traveler, index) => {
    const finalTravelerId = traveler.traveler_id && traveler.traveler_id !== 0
      ? traveler.traveler_id
      : defaultTravelerId || index;
    const travelerRef: TravelerReference = {
      traveler_type: normalizeTravelerRefType((traveler.traveler_type as string | undefined) ?? defaultTravelerType),
      traveler_id: finalTravelerId
    };
    if (traveler.preferences && Object.keys(traveler.preferences).length > 0) {
      const preferences: TravelerReference['preferences'] = {};
      if (
        traveler.preferences.frequent_flyer_airline_id !== undefined &&
        traveler.preferences.frequent_flyer_airline_id !== null &&
        !isNaN(Number(traveler.preferences.frequent_flyer_airline_id))
      ) {
        preferences.frequent_flyer_airline_id = Number(traveler.preferences.frequent_flyer_airline_id);
      }
      if (traveler.preferences.frequent_flyer_number?.trim().length) {
        preferences.frequent_flyer_number = traveler.preferences.frequent_flyer_number.trim();
      }
      if (traveler.preferences.seat_preference?.trim().length) {
        preferences.seat_preference = traveler.preferences.seat_preference.trim();
      }
      if (traveler.preferences.meal_preference?.trim().length) {
        preferences.meal_preference = traveler.preferences.meal_preference.trim();
      }
      if (Object.keys(preferences).length > 0) {
        travelerRef.preferences = preferences;
      }
    }
    return travelerRef;
  });
}

export function mapBookingType(stateBookingType: BookingRequest['booking_type'] | 'direct'): BookingRequest['booking_type'] {
  if (stateBookingType === 'direct') {
    return 'personal';
  }
  return stateBookingType === 'business' || stateBookingType === 'personal' || stateBookingType === 'guest' || stateBookingType === 'lta'
    ? stateBookingType
    : 'business';
}

export function toFlightSearchTravelerRefs(
  ids: number[],
  resolveType?: (id: number) => string | undefined
): TravelerReference[] {
  return ids.map((id) => ({
    traveler_id: id,
    traveler_type: normalizeTravelerRefType(resolveType?.(id)),
  }));
}
