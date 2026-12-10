export interface FlightOptionsApiResponse {
    status: boolean;
    message: string;
    data: FlightOptionsData;
}
export interface FlightOptionsData {
    search_options: SearchOptions;
    filter_options: FilterOptions;
    booking_options: BookingOptions;
}
export interface SearchOptions {
    trip_types: Option[];
    classes: Option[];
    airports: Airport[];
    cities: City[];
}
export interface FilterOptions {
    sort_options: Option[];
    airlines: Airline[];
    time_ranges: TimeRanges;
    fare_types: Option[];
    baggage_options: Option[];
    stops: Option[];
    policy_options: Option[];
    price_range: PriceRange;
}
export interface BookingOptions {
    booking_types: Option[];
}
export interface Option {
    value: string;
    label: string;
}
export interface Airport {
    id: number;
    code: string;
    name: string;
    full_name: string;
    city: AirportCity;
    country: Country;
}
export interface City {
    id: number;
    name: string;
    code: string;
    description?: string;
    country: Country;
    airports: CityAirport[];
}
export interface CityAirport {
    id: number;
    code: string;
    name: string;
}
export interface AirportCity {
    id: number;
    name: string;
    code: string;
}
export interface Country {
    id: number;
    name: string;
    code: string;
}
export interface Airline {
    id: number;
    code: string;
    name: string;
    logo: string;
}
export interface TimeRanges {
    departure: TimeRange[];
    arrival: TimeRange[];
}
export interface TimeRange {
    value: string;
    label: string;
    time_range: string;
    start_hour: number;
    end_hour: number;
}
export interface PriceRange {
    min: number;
    max: number;
    currency: string;
}
export interface TravelersApiResponse {
    status: boolean;
    message: string;
    data: TravelersData[];
}
export interface TravelersData {
    id: number;
    type: string;
    name: string;
    email: string;
    phone: string;
    role: string;
    relationship: string;
    source_id: number;
    source_table: string;
}
