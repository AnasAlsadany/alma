import type { ViewPnrFlightData } from 'src/app/feature/bookings/import-pnr-feature/mock/view-pnr.mock';
import type { CabCardData } from 'src/app/feature/booking-trip/shared/business/cab-compleate-card/cab-compleate-card.component';
import type { BookingCardData } from 'src/app/feature/booking-trip/shared/business/booking-summary-card/booking-summary-card.component';
import type {
  HolidayPackageBookingPayloadDto,
  InsuranceBookingPayloadDto,
  VisaBookingPayloadDto,
} from '../../my-trips-feature/services/model/booking-details-api.model';

export interface BookingDetailsQueryParams {
  readonly trip_id: string;
  readonly service_type: string;
}

export interface BookingDetailsHotelView {
  readonly hotelName: string;
  readonly location: string;
  readonly image: string;
  readonly bedType: string;
  readonly mealPlan: string;
  readonly checkIn: string;
  readonly checkOut: string;
  readonly refundPolicy: string;
  readonly policyStatus: string;
}

export interface BookingDetailsTrainView {
  readonly from: string;
  readonly to: string;
  readonly trainNumber: string;
  readonly currency: string;
  readonly travelClass: string;
  readonly cabinBagIncluded: boolean;
  readonly checkInBaggageIncluded: boolean;
  readonly lastTicketDateUtc: string;
  readonly refundable: boolean;
  readonly inPolicy: boolean;
}

export interface BookingDetailsTrainInfo {
  readonly id: number;
  readonly operator: string;
  readonly train_number: string;
  readonly departure_time: string;
  readonly arrival_time: string;
  readonly duration_minutes: number;
  readonly refundable: boolean;
  readonly in_policy: boolean;
}

export interface BookingDetailsTrainSegment {
  readonly id: number;
  readonly order: number;
  readonly departure_date: string;
  readonly from: string;
  readonly to: string;
  readonly train: BookingDetailsTrainInfo;
}

export interface BookingDetailsTrainBooking {
  readonly id: number;
  readonly booking_reference: string | null;
  readonly pnr_number: string | null;
  readonly status: string;
  readonly booking_type: string;
  readonly trip_type: string;
  readonly trip_name: string;
  readonly departure_date: string;
  readonly return_date: string | null;
  readonly reason_for_travel: string | null;
  readonly travel_remarks: string | null;
  readonly bill_to_client: boolean;
  readonly tr_number: string | null;
  readonly payment_status: string;
  readonly payment_method: string;
  readonly pricing: BookingDetailsFlightPricing;
  readonly segments: readonly BookingDetailsTrainSegment[];
  readonly travelers: readonly BookingDetailsFlightTraveler[];
  readonly seats: readonly BookingDetailsSeat[];
  readonly meals: readonly BookingDetailsMeal[];
  readonly baggage: readonly unknown[];
  readonly insurance?: readonly {
    readonly provider_name: string;
    readonly policy_name: string;
  }[];
}

export interface BookingDetailsFlightInfo {
  readonly id: number;
  readonly airline: string;
  readonly flight_number: string;
  readonly departure_time: string;
  readonly arrival_time: string;
  readonly duration_minutes: number;
  readonly refundable: boolean;
  readonly in_policy: boolean;
}

export interface BookingDetailsSegment {
  readonly id: number;
  readonly order: number;
  readonly departure_date: string;
  readonly from: string;
  readonly to: string;
  readonly flight: BookingDetailsFlightInfo;
}

export interface BookingDetailsFlightTraveler {
  readonly id: number;
  readonly title?: string;
  readonly display_name?: string | null;
  readonly full_name?: string | null;
  readonly first_name: string;
  readonly middle_name: string | null;
  readonly last_name: string;
  readonly email?: string;
  readonly mobile_number?: string;
  readonly traveler_type?: string | null;
  readonly nationality?: string | null;
  readonly identity?: {
    readonly type?: string;
    readonly number?: string;
  } | null;
}

export interface BookingDetailsHotelTraveler {
  readonly id: number;
  readonly booking_id?: number;
  readonly traveler_type?: string | null;
  readonly user_id?: number | null;
  readonly family_member_id?: number | null;
  readonly title?: string | null;
  readonly display_name?: string;
  readonly full_name?: string;
  readonly first_name: string;
  readonly middle_name: string | null;
  readonly last_name: string;
  readonly email: string;
  readonly mobile_number: string;
  readonly nationality?: string | null;
  readonly country_of_residence?: string | null;
  readonly date_of_birth?: string | null;
  readonly gender?: string | null;
  readonly identity?: {
    readonly type: string;
    readonly number: string;
    readonly issuing_country?: string | null;
    readonly issue_date?: string | null;
    readonly expiry_date?: string | null;
  };
  readonly special_requirements?: string | null;
}

export interface BookingDetailsSeat {
  readonly seat_number: string;
  readonly seat_type: string;
  readonly class: string;
}

export interface BookingDetailsMeal {
  readonly meal_type: string;
  readonly quantity: number;
}

export interface BookingDetailsFlightPricing {
  readonly base_fare: number;
  readonly seat_amount: number;
  readonly meal_amount: number;
  readonly baggage_amount: number;
  readonly insurance_amount: number;
  readonly upgrade_amount: number;
  readonly taxes: number;
  readonly platform_fee: number;
  readonly discount_amount: number;
  readonly total_amount: number;
}

export interface BookingDetailsHotelPricing {
  readonly base_fare: number;
  readonly other_services: number;
  readonly insurance_amount: number;
  readonly insurance_details?: {
    readonly plan_name: string;
    readonly provider: string;
    readonly coverage: string | null;
    readonly is_mandatory?: boolean;
  };
  readonly taxes_fees: number;
  readonly platform_fee: number;
  readonly discount_amount: number;
  readonly discount_percentage: number;
  readonly total_amount: number;
  readonly currency: string;
}

export interface BookingDetailsFlightBooking {
  readonly id: number;
  readonly booking_reference: string | null;
  readonly pnr_number: string | null;
  readonly status: string;
  readonly booking_type: string;
  readonly trip_type: string;
  readonly trip_name: string;
  readonly departure_date: string;
  readonly return_date: string | null;
  readonly reason_for_travel: string | null;
  readonly travel_remarks: string | null;
  readonly bill_to_client: boolean;
  readonly tr_number: string | null;
  readonly payment_status: string;
  readonly payment_method: string;
  readonly pricing: BookingDetailsFlightPricing;
  readonly segments: readonly BookingDetailsSegment[];
  readonly travelers: readonly BookingDetailsFlightTraveler[];
  readonly seats: readonly BookingDetailsSeat[];
  readonly meals: readonly BookingDetailsMeal[];
  readonly baggage: readonly unknown[];
}

export interface BookingDetailsHotelRoomDetails {
  readonly id: number;
  readonly name: string;
  readonly images: readonly string[];
  readonly amenities: readonly string[];
}

export interface BookingDetailsHotelRoom {
  readonly bed_type: string;
  readonly room_name: string;
  readonly room_type?: string;
  readonly package?: {
    readonly name: string;
  };
  readonly is_refundable: boolean;
  readonly is_in_policy: boolean;
  readonly room?: BookingDetailsHotelRoomDetails;
}

export interface BookingDetailsHotelInfo {
  readonly name: string;
  readonly thumbnail: string;
  readonly address: string;
  readonly city: string;
  readonly country: string;
  readonly star_rating: number;
  readonly phone: string;
  readonly email: string;
}

export interface BookingDetailsHotelGuests {
  readonly rooms_count: number;
  readonly adults: number;
  readonly children: number;
  readonly infants: number;
  readonly total: number;
}

export interface BookingDetailsHotelQrData {
  readonly booking_id: string;
  readonly booking_code: string;
  readonly verification_url: string;
  readonly traveler_name?: string;
}

export interface BookingDetailsHotelBooking {
  readonly id: number;
  readonly booking_id: string;
  readonly booking_code: string;
  readonly confirmation_number: string | null;
  readonly status: string;
  readonly booking_for: string;
  readonly payment_status: string;
  readonly check_in_date: string;
  readonly check_out_date: string;
  readonly check_in_time: string;
  readonly check_out_time: string;
  readonly nights: number;
  readonly guests: BookingDetailsHotelGuests;
  readonly is_refundable: boolean;
  readonly is_in_policy: boolean;
  readonly hotel: BookingDetailsHotelInfo;
  readonly provider?: {
    readonly name: string;
  };
  readonly qr_data?: BookingDetailsHotelQrData;
  readonly rooms: readonly BookingDetailsHotelRoom[];
  readonly travelers: readonly BookingDetailsHotelTraveler[];
  readonly pricing: BookingDetailsHotelPricing;
  readonly cancellation_policy?: {
    readonly policy_name: string;
    readonly summary: string;
    readonly description: string;
    readonly is_refundable: boolean;
    readonly terms_and_conditions?: readonly string[];
    readonly modification_policy?: {
      readonly notes: string;
    };
  };
  readonly fees_info?: {
    readonly modification_fee?: {
      readonly amount: number;
      readonly currency: string;
      readonly note: string;
    };
    readonly cancellation_fee_varies?: {
      readonly note: string;
    };
  };
  readonly business_info?: {
    readonly reason_for_travel: string | null;
    readonly travel_remarks: string | null;
  };
  readonly payment?: {
    readonly method: string;
    readonly status: string;
  };
  readonly special_requests?: string | null;
  readonly important_info?: string | null;
  readonly booking_date?: string;
  readonly confirmed_at?: string | null;
  readonly transactions?: readonly Record<string, unknown>[];
}

export interface BookingDetailsCabLocation {
  readonly location_name: string;
  readonly address: string;
  readonly date: string;
  readonly time: string;
}

export interface BookingDetailsCabVehicle {
  readonly name: string;
  readonly make: string;
  readonly model: string;
  readonly type: string;
  readonly image: string;
}

export interface BookingDetailsCabPricing {
  readonly base_fare: string | number;
  readonly other_services: string | number;
  readonly insurance_amount: string | number;
  readonly taxes_fees: string | number;
  readonly platform_fee: string | number;
  readonly discount_amount: string | number;
  readonly discount_percentage: string | number;
  readonly total_amount: string | number;
  readonly currency: string;
}

export interface BookingDetailsCabBooking {
  readonly id: number;
  readonly booking_id: string;
  readonly trip_id: string;
  readonly booking_for: string;
  readonly status: string;
  readonly payment_status: string;
  readonly traveler_name: string;
  readonly travelers?: readonly BookingDetailsHotelTraveler[];
  readonly refundable: boolean;
  readonly vehicle: BookingDetailsCabVehicle;
  readonly pickup: BookingDetailsCabLocation;
  readonly dropoff: BookingDetailsCabLocation;
  readonly is_round_trip: boolean;
  readonly policy?: {
    readonly is_in_policy: boolean;
  };
  readonly business_info?: {
    readonly tr_number: string | null;
    readonly reason_for_travel: string | null;
    readonly travel_remarks?: string | null;
    readonly out_of_policy_reason?: string | null;
  };
  readonly approval_info?: {
    readonly approved_at: string | null;
  };
  readonly insurance?: {
    readonly provider_name: string;
  };
  readonly pricing: BookingDetailsCabPricing;
  readonly travel_remarks?: string | null;
  readonly created_at: string;
  readonly updated_at?: string;
}

export interface BookingDetailsCruiseView {
  readonly title: string;
  readonly shipName: string;
  readonly location: string;
  readonly image: string;
  readonly deck: string;
  readonly roomType: string;
  readonly bedType: string;
  readonly mealPlan: string;
  readonly departure: string;
  readonly arrival: string;
  readonly refundPolicy: string;
  readonly policyStatus: string;
}

export interface BookingDetailsCruiseFareSummary {
  readonly base_fare: number;
  readonly port_charges: number;
  readonly taxes_fees: number;
  readonly platform_fee: number;
  readonly insurance_amount: number;
  readonly discount_amount: number;
  readonly discount_percentage: number;
  readonly total_amount: number;
  readonly currency: string;
}

export interface BookingDetailsCruisePassenger {
  readonly id?: number;
  readonly display_name?: string | null;
  readonly full_name?: string;
  readonly first_name: string;
  readonly middle_name: string | null;
  readonly last_name: string;
  readonly title?: string | null;
  readonly traveler_type?: string | null;
  readonly email?: string | null;
  readonly nationality?: string | null;
  readonly is_lead_passenger?: boolean;
  readonly identity?: {
    readonly type?: string;
    readonly number?: string;
  } | null;
}

export interface BookingDetailsCruiseBooking {
  readonly id: number;
  readonly booking_id: string;
  readonly status: string;
  readonly payment_status: string;
  readonly booking_for: string;
  readonly is_refundable: boolean;
  readonly is_in_policy: boolean;
  readonly reason_for_travel: string | null;
  readonly travel_remarks: string | null;
  readonly special_requests?: string | null;
  readonly bill_to_client: boolean;
  readonly billing_entity: string | null;
  readonly cost_centre: string | null;
  readonly approved_at: string | null;
  readonly fare_summary: BookingDetailsCruiseFareSummary;
  readonly itinerary: {
    readonly name: string;
    readonly image_url: string;
    readonly departure_date: string;
    readonly arrival_date: string;
  };
  readonly cruise_line: {
    readonly name: string;
  };
  readonly ship: {
    readonly name: string;
    readonly image_url: string;
  };
  readonly departure_port: {
    readonly city: string;
    readonly name: string;
  };
  readonly rooms: readonly {
    readonly category: {
      readonly name: string;
      readonly bed_type: string;
    };
    readonly stateroom?: {
      readonly location_label?: string;
      readonly location?: string | null;
    };
    readonly deck?: {
      readonly deck_name: string;
    };
  }[];
  readonly passengers: readonly BookingDetailsCruisePassenger[];
  readonly transactions?: readonly {
    readonly payment_method: string;
  }[];
  readonly created_at: string;
  readonly updated_at: string;
}

export interface BookingDetailsExcursionPricing {
  readonly base_fare?: number;
  readonly other_services?: number | { name: string; amount: number }[];
  readonly seats_total?: number;
  readonly fnb_total?: number;
  readonly taxes_fees?: number;
  readonly taxes_and_fees?: number;
  readonly taxes?: number;
  readonly platform_fee?: number;
  readonly platform_fees?: number;
  readonly discount_amount?: number;
  readonly discount_percentage?: number;
  readonly insurance_amount?: number;
  readonly gift_voucher_discount?: number;
  readonly total?: number;
  readonly total_amount?: number;
  readonly currency?: string;
}

export interface BookingDetailsExcursionTraveler {
  readonly id?: number;
  readonly traveler_type?: string | null;
  readonly passenger_type?: string | null;
  readonly first_name?: string | null;
  readonly last_name?: string | null;
  readonly email?: string | null;
  readonly display_name?: string | null;
  readonly full_name?: string | null;
  readonly name?: string | null;
}

export interface BookingDetailsExcursionCostCenter {
  readonly id?: number;
  readonly code?: string | null;
  readonly name?: string | null;
}

export interface BookingDetailsExcursionInvoiceProfile {
  readonly id?: number;
  readonly display_name?: string | null;
  readonly billing_entity_name?: string | null;
}

export interface BookingDetailsExcursionBilling {
  readonly cost_center_id?: number | null;
  readonly invoice_profile_id?: number | null;
  readonly cost_centre?: string | null;
  readonly billing_entity?: string | null;
  readonly reason_for_travel?: string | null;
  readonly travel_remarks?: string | null;
  readonly bill_to_client?: boolean;
  readonly cost_center?: BookingDetailsExcursionCostCenter | null;
  readonly invoice_profile?: BookingDetailsExcursionInvoiceProfile | null;
}

export interface BookingDetailsExcursionBooking {
  readonly id: number;
  readonly booking_id?: string;
  readonly booking_reference?: string | null;
  readonly confirmation_number?: string | null;
  readonly status?: string | null;
  readonly payment_status?: string;
  readonly payment_method?: string;
  readonly booking_for?: string;
  readonly booking_type?: string;
  readonly trip_name?: string;
  readonly trip_type?: string | null;
  readonly excursion_type?: string;
  readonly name?: string;
  readonly title?: string;
  readonly title_snapshot?: string | null;
  readonly location?: string;
  readonly location_snapshot?: string | null;
  readonly image?: string;
  readonly thumbnail?: string;
  readonly thumbnail_url?: string | null;
  readonly thumbnail_snapshot?: string | null;
  readonly date?: string;
  readonly start_date?: string;
  readonly departure_date?: string;
  readonly excursion_date?: string;
  readonly activity_date?: string | null;
  readonly time?: string;
  readonly start_time?: string | null;
  readonly duration?: string;
  readonly duration_badge?: string;
  readonly duration_snapshot?: string | null;
  readonly duration_hours?: number;
  readonly tr_number?: string | null;
  readonly booking_date?: string | null;
  readonly confirmed_at?: string | null;
  readonly special_requests?: string | null;
  readonly excursion?: {
    readonly name?: string;
    readonly title?: string;
    readonly location?: string;
    readonly image?: string;
    readonly type?: string;
    readonly duration?: string;
    readonly date?: string;
    readonly time?: string;
  };
  readonly activity?: {
    readonly id?: number;
    readonly name?: string;
    readonly title?: string;
    readonly location?: string;
    readonly image?: string;
    readonly thumbnail_url?: string | null;
    readonly excursion_type?: string;
    readonly type?: string;
    readonly duration?: string;
    readonly date?: string;
    readonly time?: string;
  };
  readonly package?: {
    readonly id?: number;
    readonly title?: string;
    readonly name?: string;
  };
  readonly time_slot?: {
    readonly id?: number;
    readonly slot_date?: string | null;
    readonly start_time?: string | null;
  };
  readonly gallery?: { readonly primary?: string };
  readonly travelers?: readonly BookingDetailsExcursionTraveler[];
  readonly passengers?: readonly BookingDetailsExcursionTraveler[];
  readonly pricing?: BookingDetailsExcursionPricing;
  readonly fare_summary?: BookingDetailsExcursionPricing;
  readonly is_refundable?: boolean;
  readonly in_policy?: boolean;
  readonly is_in_policy?: boolean;
  readonly policy?: {
    readonly is_in_policy?: boolean;
    readonly out_of_policy_reasons?: string[];
  };
  readonly reason_for_travel?: string | null;
  readonly travel_remarks?: string | null;
  readonly bill_to_client?: boolean;
  readonly booked_by?:
    | string
    | {
        readonly id?: number;
        readonly name?: string | null;
        readonly email?: string | null;
        readonly full_name?: string | null;
      }
    | null;
  readonly billing_entity?: string | BookingDetailsExcursionBilling | null;
  readonly cost_centre?: string | null;
  readonly cost_center?: string | BookingDetailsExcursionCostCenter | null;
  readonly created_at?: string;
  readonly is_upcoming?: boolean;
}

export interface BookingDetailsData {
  readonly service_type: string;
  readonly trip_id: number | string;
  readonly service_subtype: string | null;
  readonly is_upcoming?: boolean;
  readonly booking:
    | BookingDetailsFlightBooking
    | BookingDetailsHotelBooking
    | BookingDetailsCabBooking
    | BookingDetailsTrainBooking
    | BookingDetailsCruiseBooking
    | HolidayPackageBookingPayloadDto
    | VisaBookingPayloadDto
    | InsuranceBookingPayloadDto
    | BookingDetailsExcursionBooking;
}

export interface BookingDetailsApiResponse {
  readonly success: boolean;
  readonly message: string;
  readonly data: BookingDetailsData;
}

export interface BookingDetailsPageState {
  readonly bookingData: Record<string, unknown>;
  readonly flightSegments: ViewPnrFlightData[];
  readonly hotelSummary: BookingDetailsHotelView | null;
  readonly cabSummary: CabCardData | null;
  readonly trainSummary: BookingDetailsTrainView | null;
  readonly cruiseSummary: BookingDetailsCruiseView | null;
  readonly holidaySummary?: BookingCardData | null;
  readonly visaSummary?: BookingCardData | null;
  readonly insuranceSummary?: BookingCardData | null;
  readonly excursionSummary?: BookingCardData | null;
  readonly serviceType: string;
}

export type BookingDetailsBookingPayload = BookingDetailsData['booking'];

export function isHotelBookingDetails(
  serviceType: string,
): boolean {
  return serviceType === 'hotels' || serviceType === 'hotel';
}

export function isTrainBookingDetails(serviceType: string): boolean {
  return serviceType === 'train' || serviceType === 'trains';
}

export function isCruiseBookingDetails(serviceType: string): boolean {
  return serviceType === 'cruise' || serviceType === 'cruises';
}

export function isCruiseBookingPayload(
  booking: BookingDetailsBookingPayload,
): booking is BookingDetailsCruiseBooking {
  return 'itinerary' in booking && booking.itinerary != null;
}

export function isTrainBookingPayload(
  booking: BookingDetailsBookingPayload,
): booking is BookingDetailsTrainBooking {
  if (!('segments' in booking) || !booking.segments?.length) {
    return false;
  }
  const segment = booking.segments[0];
  return segment != null && 'train' in segment;
}

export function isHotelBookingPayload(
  booking: BookingDetailsBookingPayload,
): booking is BookingDetailsHotelBooking {
  return 'hotel' in booking && booking.hotel != null;
}

export function isCabBookingDetails(serviceType: string): boolean {
  return serviceType === 'cabs' || serviceType === 'cab';
}

export function isCabBookingPayload(
  booking: BookingDetailsBookingPayload,
): booking is BookingDetailsCabBooking {
  return 'vehicle' in booking && booking.vehicle != null;
}

function normalizeServiceTypeKey(serviceType: string): string {
  return serviceType.trim().toLowerCase();
}

export function isHolidayBookingDetails(serviceType: string): boolean {
  const normalized = normalizeServiceTypeKey(serviceType);
  return (
    normalized === 'holiday_packages' ||
    normalized === 'holiday_package' ||
    normalized === 'holidays' ||
    normalized === 'holiday'
  );
}

export function isVisaBookingDetails(serviceType: string): boolean {
  const normalized = normalizeServiceTypeKey(serviceType);
  return normalized === 'visa' || normalized === 'visas' || normalized === 'evisa';
}

export function isInsuranceBookingDetails(serviceType: string): boolean {
  const normalized = normalizeServiceTypeKey(serviceType);
  return (
    normalized === 'insurance' ||
    normalized === 'insurances' ||
    normalized === 'travel_insurance'
  );
}

export function isExcursionBookingDetails(serviceType: string): boolean {
  const normalized = normalizeServiceTypeKey(serviceType);
  return (
    normalized === 'excursion' ||
    normalized === 'excursions' ||
    normalized === 'activity'
  );
}
