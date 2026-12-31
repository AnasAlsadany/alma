/** Home-search + session + train booking; flight submit maps `direct` → `personal` for the flights API. */
export type { TripBookingForType } from '../../../../shared/models/trip-booking-type.model';
export { TripBookingType } from '../../../../shared/models/trip-booking-type.model';

import type { TripBookingForType } from '../../../../shared/models/trip-booking-type.model';

export interface BookingBillingEntity {
    reason_for_travel: string;
    travel_remarks?: string;
    bill_to_client: boolean;
}

export interface BookingRequest {
    is_hold: boolean;
    booking_type: 'business' | 'personal' | 'guest' | 'lta';
    flight_trip_id: number;
    trip_name: string;
    billing_entity?: BookingBillingEntity;
    travelers: TravelerReference[];
    segments: BookingSegment[];
    insurance?: InsuranceReference[];
    upgrades?: UpgradeSelection[];
    /** Personal: 'wallet' | 'amazon'. Business/Guest/LTA: 'wallet'. */
    payment_method?: 'wallet' | 'amazon';
}

export interface AmazonPayData {
    booking_id: number;
    payable_type: string;
    payable_id: number;
    reference: string;
    checkout_session_id: string;
    redirect_url: string;
    status: string;
}
export interface TravelerReference {
    traveler_type: 'user' | 'family_member';
    traveler_id: number;
    preferences?: TravelerPreferences;
}
export interface BookingSegment {
    flight_trip_id: number;
    travelers: SegmentTraveler[];
    baggage?: BaggageSelection[];
    upgrades?: UpgradeSelection[];
}
export interface SegmentTraveler {
    traveler_index: number;
    seat?: {
        seat_id: number;
    };
    meals?: MealSelection[];
    baggage?: BaggageSelection[];
}
export interface MealSelection {
    meal_option_id: number;
    /** Omitted or 1 when API treats meals as single quantity per line. */
    units?: number;
}

/** Per traveler on a segment (UI + state). */
export interface TravelerMealLine {
    meal_option_id: number;
    units: number;
}
export interface TravelerPreferences {
    frequent_flyer_airline_id?: number;
    frequent_flyer_number?: string;
    seat_preference?: string | null;
    meal_preference?: string | null;
}
export interface BaggageSelection {
    baggage_pricing_id: number;
}
export interface UpgradeSelection {
    upgrade_id: number;
}
export interface InsuranceReference {
    insurance_provider_id: number;
}
export interface BookingApiResponse {
    status: boolean;
    message: string;
    data?: {
        id?: number;
        booking_id?: number;
        booking_reference?: string;
        status?: string;
        payment_method?: string;
        payment_status?: string;
        amazon_pay?: AmazonPayData;
        [key: string]: any;
    };
}
export interface BookingState {
    selectedFlightId: number | null;
    travelers: TravelerData[];
    segments: BookingSegmentState[];
    insurance: InsuranceReference[];
    paymentMethod: 'wallet' | null;
    tripName: string;
    reasonForTravel: string;
    travelRemarks: string;
    bookingType: TripBookingForType;
    billToClient: boolean;
}
export interface TravelerData {
    index: number;
    type: 'adult' | 'child' | 'infant';
    traveler_id?: number;
    traveler_type?: 'user' | 'family_member';
    firstName?: string;
    lastName?: string;
    email?: string;
    phone?: string;
    dateOfBirth?: string;
    documentType?: 'passport' | 'iqama';
    documentNumber?: string;
    preferences?: TravelerPreferences;
}
export interface BookingSegmentState {
    flightTripId: number;
    travelers: SegmentTravelerState[];
    baggage: BaggageSelection[];
    upgrades: UpgradeSelection[];
}
export interface SegmentTravelerState {
    travelerIndex: number;
    seatId?: number;
    meals: TravelerMealLine[];
    baggage: BaggageSelection[];
}
