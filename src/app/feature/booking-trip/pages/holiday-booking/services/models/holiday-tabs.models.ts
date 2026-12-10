import { HolidayCancellationPolicy } from './holiday-package.models';

export type HolidayTabKey =
  | 'itinerary'
  | 'flight'
  | 'transfer'
  | 'hotel'
  | 'activities'
  | 'policy'
  | 'summary';

export type HolidayItineraryItemType =
  | 'flight'
  | 'cab'
  | 'transfer'
  | 'hotel'
  | 'meal'
  | 'activity';

export type HolidayBlockType = 'flight' | 'transfer' | 'hotel' | 'activity' | 'meal';

export interface HolidayFlightItemData {
  readonly id?: number;
  readonly from_location: string;
  readonly from_detail?: string;
  readonly to_location: string;
  readonly to_detail?: string;
  readonly duration: string;
  readonly airline?: string;
  readonly flight_number?: string;
}

export interface HolidayCabItemData {
  readonly id?: number;
  readonly from_location: string;
  readonly to_location: string;
  readonly duration_label: string;
  readonly rental_hours?: number;
  readonly car_image: string;
  readonly car_type: string;
  readonly car_model_name: string;
  readonly ratings: number;
  readonly total_seat: number;
  readonly total_bag: number;
  readonly fuel_type: string;
  readonly specs?: string[];
}

export interface HolidayHotelItemData {
  readonly id?: number;
  readonly hotel_name: string;
  readonly location: string;
  readonly image: string;
  readonly check_in: string;
  readonly check_out: string;
  readonly check_in_label: string;
  readonly check_out_label: string;
  readonly date_range_label?: string;
  readonly room_type: string;
  readonly nights: number;
  readonly inclusions: string[];
}

export interface HolidayMealItemData {
  readonly meal_type: string;
  readonly is_included?: boolean;
  readonly note?: string;
  readonly from_location?: string;
  readonly to_location?: string;
}

export interface HolidayActivityItemData {
  readonly id?: number;
  readonly name: string;
  readonly image: string;
  readonly details: string;
}

export interface HolidayItineraryItem {
  readonly type: HolidayItineraryItemType | string;
  readonly label: string;
  readonly subtitle?: string;
  readonly label_full?: string;
  readonly data:
    | HolidayFlightItemData
    | HolidayCabItemData
    | HolidayHotelItemData
    | HolidayMealItemData
    | HolidayActivityItemData
    | Record<string, unknown>;
}

export interface HolidayItineraryDay {
  readonly day_number: number;
  readonly day_label: string;
  readonly title: string;
  readonly description?: string;
  readonly date?: string;
  readonly items: HolidayItineraryItem[];
}

export interface HolidayItineraryTabData {
  readonly tab: string;
  readonly label: string;
  readonly days: HolidayItineraryDay[];
}

export interface HolidayPolicyTermItem {
  readonly number: number;
  readonly text: string;
}

export interface HolidayPolicyTabData {
  readonly tab: 'policy';
  readonly label: string;
  readonly title?: string;
  readonly terms_and_conditions: {
    readonly title: string;
    readonly items: HolidayPolicyTermItem[];
  };
  readonly cancellation_policies: HolidayCancellationPolicy[];
  readonly modification_policies: HolidayCancellationPolicy[];
  readonly other_policies?: string;
}

export interface HolidaySummaryDay {
  readonly day_number: number;
  readonly day_label: string;
  readonly date: string;
  readonly date_label: string;
  readonly highlights: string[];
}

export interface HolidaySummaryTabData {
  readonly tab: 'summary';
  readonly label: string;
  readonly days: HolidaySummaryDay[];
}

export interface HolidayFlightBlockView {
  readonly from: { city: string; airport: string; code: string };
  readonly to: { city: string; airport: string; code: string };
  readonly duration: string;
}

export interface HolidayTransferBlockView {
  readonly from: string;
  readonly to: string;
  readonly duration: string;
  readonly car: {
    name: string;
    driver: string;
    rating: number;
    seats: number;
    bags: number;
    fuel: string;
    image: string;
  };
}

export interface HolidayHotelBlockView {
  readonly name: string;
  readonly city: string;
  readonly checkIn: string;
  readonly checkOut: string;
  readonly roomType: string;
  readonly includes: string[];
  readonly image: string;
  readonly nights: number;
}

export interface HolidayActivityBlockView {
  readonly title: string;
  readonly description: string;
  readonly image: string;
}

export interface HolidayMealBlockView {
  readonly mealType: string;
  readonly description: string;
}

export interface HolidayItineraryBlockView {
  readonly type: HolidayBlockType;
  readonly data:
    | HolidayFlightBlockView
    | HolidayTransferBlockView
    | HolidayHotelBlockView
    | HolidayActivityBlockView
    | HolidayMealBlockView;
}

export interface HolidayItineraryDayView {
  readonly dayNumber: number;
  readonly title: string;
  readonly description?: string;
  readonly date?: string;
  readonly blocks: HolidayItineraryBlockView[];
}
