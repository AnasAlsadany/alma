import { EsimPlan, TravelerDetails } from '../models/esim-plan.model';
import { EsimBookingSummary } from '../models/esim-booking.model';
import { EsimBookingFor } from '../models/esim-catalog.model';
import { TripBookingType, type TripBookingForType } from '../../../../shared/models/trip-booking-type.model';

export interface EsimBookingDetailRow {
  key: string;
  value: string;
}

export interface EsimBookingDetailsInput {
  tripDate?: string | null;
  tripType?: EsimBookingFor | string | null;
  tripName?: string | null;

  tripId?: string | number | null;
}


export function mapEsimBookingFor(
  bookingType: TripBookingForType | null | undefined,
): EsimBookingFor {
  if (bookingType === TripBookingType.Lta) {
    return 'lta';
  }
  if (bookingType === TripBookingType.Business) {
    return 'business';
  }

  // Guest, Direct, and Personal all map to personal for eSIM APIs.
  return 'personal';
}

export function formatEsimBookingForLabel(
  bookingFor: EsimBookingFor | string | null | undefined,
): string {
  switch (bookingFor) {
    case 'personal':
      return 'ESIM_BOOKING.TRIP_TYPE_PERSONAL';
    case 'guest':
      return 'ESIM_BOOKING.TRIP_TYPE_GUEST';
    case 'lta':
      return 'ESIM_BOOKING.TRIP_TYPE_LTA';
    case 'business':
      return 'ESIM_BOOKING.TRIP_TYPE_BUSINESS';
    case 'direct':
      return 'ESIM_BOOKING.TRIP_TYPE_DIRECT';
    default:
      return bookingFor ? String(bookingFor) : '';
  }
}

export function formatEsimTripDate(
  tripDate: string | null | undefined,
): string {
  if (!tripDate?.trim()) {
    return '';
  }

  const parsed = new Date(tripDate);
  if (Number.isNaN(parsed.getTime())) {
    return tripDate.trim();
  }

  return parsed.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function createEsimBookingDetails(
  input: EsimBookingDetailsInput = {},
): EsimBookingDetailRow[] {
  const tripId =
    input.tripId != null && String(input.tripId).trim() !== ''
      ? `#${String(input.tripId).trim().replace(/^#/, '')}`
      : '';

  const rows: EsimBookingDetailRow[] = [
    { key: 'ESIM_BOOKING.TRIP_DATE', value: formatEsimTripDate(input.tripDate) },
    { key: 'ESIM_BOOKING.TRIP_ID', value: tripId },
    {
      key: 'ESIM_BOOKING.TRIP_TYPE',
      value: formatEsimBookingForLabel(input.tripType),
    },
    { key: 'ESIM_BOOKING.TRIP_NAME', value: input.tripName?.trim() ?? '' },
  ];

  return rows.filter((row) => row.value.trim() !== '');
}

export function calculateTotalCost(
  planPrice: number,
  taxes: number = 20,
  platformFees: number = 5,
  discount: number = 0
): number {
  return planPrice + taxes + platformFees - discount;
}

export function formatCurrency(amount: number, currency: string = 'SAR'): string {
  return `${currency} ${amount.toFixed(2)}`;
}

export function createBookingSummary(
  plan: EsimPlan,
  traveler: TravelerDetails
): EsimBookingSummary {
  return {
    plan,
    travelerName: `${traveler.firstName} ${traveler.lastName}`,
    travelerEmail: traveler.email,
    totalAmount: calculateTotalCost(plan.price),
    currency: plan.currency
  };
}

export function isTravelerDetailsComplete(traveler: TravelerDetails | null): boolean {
  if (!traveler) return false;

  return !!(
    traveler.firstName &&
    traveler.lastName &&
    traveler.email &&
    traveler.mobileNumber &&
    traveler.passportNumber &&
    traveler.dateOfBirth &&
    traveler.nationality &&
    traveler.countryOfResidence
  );
}

export function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
}

export function isPlanAvailable(plan: EsimPlan | null): boolean {
  if (!plan) return false;
  return true;
}

export function generateBookingReference(): string {
  const timestamp = Date.now();
  const random = Math.floor(Math.random() * 10000);
  return `ESIM-${timestamp}-${random}`;
}
