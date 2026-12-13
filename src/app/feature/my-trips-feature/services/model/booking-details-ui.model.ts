import type { CabCardData } from 'src/app/feature/booking-trip/shared/business/cab-compleate-card/cab-compleate-card.component';
import type { BookingCardData } from 'src/app/feature/booking-trip/shared/business/booking-summary-card/booking-summary-card.component';
import type { EsimPlan } from 'src/app/feature/booking-trip/pages/esim-booking/shared/models/esim-plan.model';
import type { ViewPnrFlightData } from 'src/app/feature/bookings/import-pnr-feature/mock/view-pnr.mock';
import type { HotelSummary, CancelledTripRefund } from '../../mock/my-trip-booking.mock';

export type MyTripServiceType =
  | 'flight'
  | 'hotels'
  | 'cabs'
  | 'train'
  | 'cruise'
  | 'holiday_packages'
  | 'visa'
  | 'insurance'
  | 'esim'
  | 'excursion';

export interface MyTripDetailsTraveller {
  label: string;
  name: string;
  role?: string;
  avatarUrl?: string;
}

export interface MyTripDetailsLabelValue {
  label: string;
  value: string;
}

export interface MyTripDetailsFareSummary {
  baseFareAdult?: number;
  baseFareFlight?: number;
  baseFareRoom?: number;
  otherServices: { name: string; amount: number }[];
  taxesAndFees: number;
  platformFees: number;
  discounts?: { percentage: number; amount: number };
  totalFare: number;
  currency: string;
}

export interface MyTripTrainSummary {
  from: string;
  to: string;
  trainNumber: string;
  travelClass: string;
  cabinBagIncluded: boolean;
  checkInBaggageIncluded: boolean;
  lastTicketDateUtc: string;
  refundable: boolean;
  inPolicy: boolean;
}

export interface MyTripCruiseSummary {
  title: string;
  shipName: string;
  location: string;
  image: string;
  deck: string;
  roomType: string;
  bedType: string;
  mealPlan: string;
  departure: string;
  arrival: string;
  refundPolicy: string;
  policyStatus: string;
}

export interface MyTripDetailsActions {
  canModify: boolean;
  canViewRequest: boolean;
  canCancelRequest: boolean;
}

/** Unified view model for the My Trips details page. */
export interface MyTripDetailsViewModel {
  serviceType: MyTripServiceType;
  invoiceId?: string | number | null;
  is_upcoming: boolean;
  tripDate: string;
  tripId: string;
  /** Booking id used for API actions (download/cancel); display uses tripId as booking reference. */
  bookingId: string;
  tripType: string;
  tripName: string;
  status: string;
  approval_status: string;
  cancelledRefund?: CancelledTripRefund;
  requestDate?: string;
  travelRemark?: string;
  tmcRemark?: string;
  travellers: MyTripDetailsTraveller[];
  bookingDetails: MyTripDetailsLabelValue[];
  companyBillingDetails: MyTripDetailsLabelValue[];
  additionalInfo: MyTripDetailsLabelValue[];
  fareSummary: MyTripDetailsFareSummary;
  flight?: ViewPnrFlightData;
  flights?: ViewPnrFlightData[];
  hotel?: HotelSummary;
  cab?: CabCardData;
  train?: MyTripTrainSummary;
  cruise?: MyTripCruiseSummary;
  holiday?: BookingCardData;
  visa?: BookingCardData;
  insurance?: BookingCardData;
  esim?: EsimPlan;
  esimSupportedCountries?: { name: string; image: string }[];
  excursion?: BookingCardData;
  actions?: MyTripDetailsActions;
}
