import { RoomDetailsFullResponse } from '../../../../../services/models/hotel-details.models';
import { HotelBookingState } from '../../../../../services/models/hotel-booking-state.model';
import { HotelDetailsFullResponse } from '../../../../../services/api/hotel-details.service';

// ============================================================================
// View State Interfaces
// ============================================================================

export interface ViewState {
  loading: boolean;
  error: string | null;
  hotel: HotelDetailsFullResponse | null;
  room: RoomDetailsFullResponse | null;
}

// ============================================================================
// Booking Data Interfaces
// ============================================================================

export interface ServiceItemAttributes {
  details?: {
    type?: string;
    [key: string]: unknown;
  };
  service?: string;
  [key: string]: unknown;
}

export interface ServiceItem {
  service?: string;
  id?: string | number;
  attributes?: ServiceItemAttributes;
  [key: string]: unknown;
}

export interface BookingDetails {
  returnDate?: string;
  departureDate?: string;
  destination?: string;
  [key: string]: unknown;
}

export interface FlightSegment {
  id: string;
  departure: string;
  arrival: string;
  duration: number;
  [key: string]: unknown;
}

export interface Itinerary {
  id: string;
  segments: FlightSegment[];
  duration: number;
  [key: string]: unknown;
}

export interface BookingDataState {
  otherServices: ServiceItem[];
  returnTrip: boolean;
  return_trip?: boolean; // Legacy property for backward compatibility
  details: BookingDetails;
  itineraries: Itinerary[];
}

// ============================================================================
// Hotel Card Data Interface
// ============================================================================

export interface HotelCardData {
  name: string;
  location: string;
  checkIn: string;
  checkOut: string;
  policy: string;
  isRefundable?: boolean;
  isInPolicy?: boolean;
  policyStatus?: string;
  image: string;
  duration?: string;
}

// ============================================================================
// Query Parameters Interface
// ============================================================================

export interface QueryParamsState {
  checkIn: string;
  checkOut: string;
  checkInForApi: string;
  checkOutForApi: string;
  adults: number;
  children: number;
  quantity: number;
  rooms: number;
  guestsDisplay: string;
  roomName: string;
}

// ============================================================================
// Form Validation Interfaces
// ============================================================================

export interface ValidationError {
  field: string;
  messageKey: string;
  params?: Record<string, string | number>;
}

export interface ValidationResult {
  isValid: boolean;
  errors: ValidationError[];
}

// ============================================================================
// Booking Request Interfaces
// ============================================================================

export interface CreditCardData {
  cardNumber: string;
  cardHolderName: string;
  expiryMonth: string;
  expiryYear: string;
  cvv: string;
  billingAddress: string;
}

export interface BillingFormData {
  billingEntity?: string;
  costCenter?: string;
  reasonForTravel?: string;
  travelerRemarks?: string;
  [key: string]: unknown;
}

export interface PaymentFormData {
  cardNumber?: string;
  proxyName?: string;
  expiryMonth?: string;
  cvv?: string;
  [key: string]: unknown;
}

// ============================================================================
// Traveler Details Interface
// ============================================================================

export interface TravelerDetails {
  name: string;
  email?: string;
  phone?: string;
  [key: string]: unknown;
}

// ============================================================================
// Booking Status Interface
// ============================================================================

export type BookingStatus = 'pending' | 'confirmed' | 'cancelled' | 'completed';

export interface BookingStatusInfo {
  status: BookingStatus;
  messageKey: string;
  icon?: string;
}
