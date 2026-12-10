import { Airport, Airline, Option } from './flight-options.model';

export interface FlightSearchTraveler {
    traveler_id: number;
    traveler_type: string;
}

export interface FlightSearchRequestSegment {
    from_city_id: number;
    to_city_id: number;
    departure_date: string;
}
export interface FlightSearchRequest {
    search_type: 'one_way' | 'round_trip' | 'multi_city';
    from_city_id?: number;
    to_city_id?: number;
    departure_date: string;
    class: 'economy' | 'premium_economy' | 'business' | 'first';
    return_date?: string;
    segments?: FlightSearchRequestSegment[];
    /** Primary traveler profile id (same as first of `travelers` when set). */
    booking_for?: number;
    /** Selected travelers from search (multi “booking for”). */
    travelers?: FlightSearchTraveler[];
    filters?: {
        sort_by?: string;
        airlines?: number[];
        price_min?: number;
        price_max?: number;
        stops?: string;
        departure_time_range?: string;
        arrival_time_range?: string;
        fare_type?: string;
        baggage_included?: boolean;
        in_policy?: boolean;
    };
}
export interface FlightSearchFilters {
    sort_by?: string;
    airlines?: number[];
    price_min?: number;
    price_max?: number;
    stops?: string;
    departure_time_range?: string;
    arrival_time_range?: string;
    fare_type?: string;
    baggage_included?: boolean;
    in_policy?: boolean;
}
export interface FlightSearchApiResponse {
    status: boolean;
    message: string;
    data: FlightSearchData;
}
export interface FlightSearchData {
    recommended: Flight | null;
    others: Flight[];
}

export interface FlightTravelPolicy {
    is_in_policy?: boolean;
    /** Details/search API alias for `is_in_policy`. */
    in_policy?: boolean;
    requires_approval?: boolean;
    can_book?: boolean;
    policy_applicable?: boolean;
    approval_type?: string | null;
    policy_id?: number | null;
    message?: string | null;
}

export interface Flight {
    id: number;
    airline: FlightAirline;
    supplier: string;
    flight_number: string;
    aircraft_type: string;
    from_airport: FlightAirport;
    to_airport: FlightAirport;
    departure_time: string;
    arrival_time: string;
    departure_terminal: string;
    arrival_terminal: string;
    duration_minutes: number;
    stops_count: number;
    stops_text: string;
    trip_type: string;
    class: string;
    price: number;
    base_fare: number;
    taxes: number;
    platform_fee: number;
    currency: string;
    in_policy: boolean;
    has_corporate_fare: boolean;
    upgradeAvailable?: boolean;
    recommended_savings: number | null;
    seats_left: number;
    refundable: boolean;
    baggage_included: boolean;
    baggage_kg: number;
    available_from: string;
    available_to: string;
    return_flight?: Flight;
    child_segments?: Flight;
    return_trip_id?: number;
    return_segment?: Flight;
    child_segment_ids?: number[];
    policy?: FlightTravelPolicy | null;
    requires_approval?: boolean;
}
export interface FlightAirline {
    id: number;
    name: string;
    code: string;
    iata_code: string;
    icao_code: string;
    logo_url: string;
    lowest_price: number;
}
export interface FlightAirport {
    id: number;
    name: string;
    code: string;
    iata_code: string;
    icao_code: string;
    city_id: number;
    country_id: number;
    terminals: string[];
    latitude: string;
    longitude: string;
    city: FlightCity;
}
export interface FlightCity {
    id: number;
    name: string;
    code: string;
    country_id: number;
    country: FlightCountry;
}
export interface FlightCountry {
    id: number;
    name: string;
    code: string;
    phone_code: string;
}
export interface FlightSearchSegment {
    from_city_id: number;
    to_city_id: number;
    departure_date: string;
}
export interface FlightSearchCriteria {
    search_type: 'one_way' | 'round_trip' | 'multi_city';
    from_city_id: number | null;
    to_city_id: number | null;
    departure_date: string;
    return_date?: string;
    class: 'economy' | 'premium_economy' | 'business' | 'first';
    /** Primary traveler profile id (legacy + API). */
    booking_for?: number;
    /** Selected travelers (multi “booking for”). */
    travelers?: FlightSearchTraveler[];
    segments?: FlightSearchSegment[];
}
