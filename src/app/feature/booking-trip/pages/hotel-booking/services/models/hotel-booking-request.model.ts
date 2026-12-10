export interface HotelBookingTraveler {
  traveler_type: string;
  traveler_id: number;
}

export interface HotelBookingRequest {
  hotel_id: string | number;
  booking_for: 'personal' | 'business' | 'lta';
  use_wallet?: boolean;
  /** Personal bookings → 'amazon'. All other types omit this field. */
  payment_method?: 'amazon' | string;
  check_in_date: string;
  check_out_date: string;
  adults: number;
  children: number;
  infants: number;
  rooms: HotelBookingRoom[];
  credit_card?: HotelBookingCreditCard;
  travelers?: HotelBookingTraveler[];
  reason_for_travel?: string;
  travel_remarks?: string;
  special_requests?: string;
  booking_status: 'confirmed';
}

export interface HotelBookingRoom {
  room_id: string | number;
  package_type: string;
  quantity: number;
  adults: number;
  children: number;
}

export interface HotelBookingCreditCard {
  card_number: string;
  card_holder_name: string;
  expiry_month: string;
  expiry_year: string;
  cvv: string;
  billing_address?: string;
}

export interface HotelBookingResponse {
  booking_reference: string;
  status: string;
  message: string;
  // Add other fields as expected from the API
}
