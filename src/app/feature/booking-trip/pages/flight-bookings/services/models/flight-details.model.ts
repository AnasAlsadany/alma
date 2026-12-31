import { BillingEntityApiDto } from 'src/app/shared/components/cards/company-billing-details-form/company-billing-details.model';
import { Flight } from './flight-search.model';
export interface FlightDetailsApiResponse {
    status: boolean;
    message: string;
    data: FlightDetails;
}
export interface FlightDetails extends Flight {
    billing_entity?: BillingEntityApiDto;
    baggage_policies?: BaggagePolicies;
    fare_rules?: FareRules;
    meal_options?: MealOption[];
    baggage_options?: BaggageOptions;
    insurance?: Insurance;
    upgrade_options?: UpgradeOption[];
    preference_options?: PreferenceOptions;
    traveler_preferences?: TravelerPreference[];
    seat_map?: SeatMap;
}
export interface BaggagePolicies {
    airline: string;
    policies: {
        carry_on: {
            pieces: number;
            weight_kg: number;
        };
        check_in: {
            included: boolean;
            pieces: number;
            weight_kg: number;
        };
        extra_baggage: {
            per_kg: Array<{
                quantity: number;
                price: number;
            }>;
            per_bag: Array<{
                quantity: number;
                price: number;
            }>;
        };
        special_items: {
            musical_instruments?: string;
            sports_gear?: string;
            oversized_items?: string;
        };
        note?: string;
    };
}
export interface FareRuleSection {
    local_id?: number;
    rule_category_code?: string;
    sub_heading?: string;
    rule_text?: string;
}
export interface FareRules {
    airline: string;
    flight_number: string;
    refundable: boolean;
    rules: {
        cancellation: {
            before_departure: {
                fee: number;
                refundable: boolean;
                tax_refundable: boolean;
                note: string;
            };
            after_departure: {
                fee: number;
                refundable: boolean;
                note: string;
            };
        };
        change: {
            date_change: {
                allowed: boolean;
                fee: number;
                within_same_class: boolean;
                note: string;
            };
            flight_change: {
                allowed: boolean;
                fee: number;
                note: string;
            };
        };
    };
    rate_class?: string;
    fare_class?: string;
    marketing_company?: string;
    booking_class?: string;
    origin?: string;
    destination?: string;
    rule_sections?: FareRuleSection[];
    general_rule_text?: string;
}
export interface MealOption {
    id: number;
    meal_type: string;
    name: string;
    price: number;
    description: string;
}
export interface BaggageOptions {
    included: {
        carry_on: {
            pieces: number;
            weight_kg: number;
        };
        check_in: {
            included: boolean;
            pieces: number;
            weight_kg: number;
        };
    };
    extra_options: {
        per_kg: Array<{
            id: number;
            quantity_kg: number;
            price: number;
        }>;
        per_bag: Array<{
            id: number;
            quantity_bags: number;
            price: number;
        }>;
    };
}
export interface Insurance {
    id: number;
    provider_name: string;
    policy_name: string;
    description: string;
    coverage_amount: number;
    price: number;
    is_mandatory: boolean;
}
export interface UpgradeOption {
    id: number;
    upgrade_type: string;
    eco_type?: string;
    from_class?: string | null;
    to_class?: string | null;
    upgrade_name: string;
    description: string;
    fare_summary: {
        base_fare: number;
        fees_and_taxes: number;
        platform_fee: number;
        total: number;
    };
    price: number;
    class: string;
    baggage_allowance: {
        carry_on: {
            bags: number;
            weight_kg: number;
        };
        checked_bag_1pc?: {
            enabled: boolean;
            weight_kg: number;
        };
        checked_bag_2pc?: {
            enabled: boolean;
            weight_kg: number;
        };
    };
    seat: {
        type: string;
        details: string;
    };
    miles_rewards: {
        miles_35_percent: boolean;
        miles_80_percent: boolean;
        miles_110_percent: boolean;
    };
    ticket_flexibility: {
        upgrade_eligibility: boolean;
        change_fee_status: string;
        refundable_status: string;
    };
}
export interface PreferenceOptions {
    frequent_flyer: {
        airlines: Array<{
            id: number;
            name: string;
            code: string;
        }>;
    };
    seat_preferences: string[];
    meal_preferences: string[];
}
export interface TravelerPreferenceFlyer {
    airline_id: number;
    number: string;
    airline?: {
        id: number;
        name: string;
        code: string;
    } | null;
}
export interface TravelerPreference {
    traveler_id: number;
    name?: string;
    seat_preference?: string | null;
    meal_preference?: string | null;
    frequent_flyers?: TravelerPreferenceFlyer[];
}
export interface SeatMap {
    layout: {
        aircraft_type: string;
        class: string;
        layout_string: string;
        total_rows: number;
        seats_per_row: number;
        total_seats: number;
        seat_letters: string[];
    };
    seats: Seat[];
    seat_prices: {
        window: number;
        aisle: number;
        middle: number;
        extra_legroom: number;
        front: number;
        back: number;
    };
    legend: {
        available: string;
        reserved: string;
        booked: string;
        hold: string;
    };
    seat_type_info: {
        [key: string]: {
            label: string;
            description: string;
        };
    };
}
export interface Seat {
    id: number;
    seat_number: string;
    row: number;
    letter: string;
    seat_type: string;
    position: string;
    status: 'available' | 'booked' | 'reserved' | 'hold';
    price: number;
    is_extra_legroom: boolean;
    is_front: boolean;
    is_back: boolean;
}
