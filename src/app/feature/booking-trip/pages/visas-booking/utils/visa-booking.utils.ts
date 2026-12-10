import {
  VisaBookingRequest,
  VisaBookingBillingEntity,
} from '../services/models/visa-booking-request.model';
import { VisaDocumentsStore } from '../services/state/visa-documents.store';
import { VisaSearchStore } from '../services/state/visa-search.store';
import { VisaBookingState } from '../services/models/visa-booking-state.model';

export function buildVisaBookingRequest(params: {
  searchStore: VisaSearchStore;
  documentsStore: VisaDocumentsStore;
  bookingState: VisaBookingState | null;
  destinationId: number;
  locationId?: number;
  visaPlanId: number;
  bookingStatus: 'hold' | 'confirmed';
  paymentMethod?: 'wallet' | 'amazon' | string;
  billingEntity?: VisaBookingBillingEntity;
}): VisaBookingRequest | null {
  const {
    searchStore,
    documentsStore,
    bookingState,
    destinationId,
    locationId,
    visaPlanId,
    bookingStatus,
    paymentMethod,
    billingEntity,
  } = params;

  const passport = documentsStore.getDocument('passport_details');
  const medical = documentsStore.getDocument('medical_report');
  const exitPermit = documentsStore.getDocument('exit_reentry_permit');
  const bankStatement = documentsStore.getDocument('bank_statement');

  if (!passport || !medical || !exitPermit || !bankStatement) {
    return null;
  }

  const storedTravelers = bookingState?.travelers;
  const travelers = storedTravelers?.length
    ? storedTravelers.map((traveler) => ({
        traveler_type: traveler.traveler_type,
        traveler_id: traveler.traveler_id,
      }))
    : searchStore.travelers();

  if (!travelers.length) return null;

  const visaType =
    searchStore.visaType() ||
    bookingState?.visaType ||
    'tourist';

  return {
    booking_for: searchStore.bookingFor(),
    travelers,
    visa_plan_id: visaPlanId,
    visa_type: visaType,
    departure_date: searchStore.departureDate() || bookingState?.departureDate || '',
    return_date: searchStore.returnDate() || bookingState?.returnDate || undefined,
    entry_type: searchStore.entryType(),
    location_id: locationId ?? searchStore.locationId() ?? undefined,
    visa_destination_id: destinationId,
    adults: searchStore.effectiveAdults(),
    children: 0,
    booking_status: bookingStatus,
    payment_method: paymentMethod,
    billing_entity: billingEntity,
    passport_details: passport,
    medical_report: medical,
    exit_reentry_permit: exitPermit,
    bank_statement: bankStatement,
  };
}
