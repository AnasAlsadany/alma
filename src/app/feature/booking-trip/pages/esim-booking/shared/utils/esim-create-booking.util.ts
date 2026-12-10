import { EsimBookingFor } from '../models/esim-catalog.model';
import {
  EsimBillingEntityRequest,
  EsimBookingCreatePaymentMethod,
  EsimCreateBookingRequest,
} from '../models/esim-bookings.model';
import { EsimSearchTraveler } from '../models/esim-search.model';

export interface EsimCreateBookingInput {
  bookingFor: EsimBookingFor;
  planId: number;
  travelers: EsimSearchTraveler[];
  paymentMethod?: EsimBookingCreatePaymentMethod;
  hold?: boolean;
  tripDate?: string;
  trNumber?: string;
  billingEntity?: EsimBillingEntityRequest;
}

export function buildEsimCreateBookingRequest(
  input: EsimCreateBookingInput,
): EsimCreateBookingRequest {
  const request: EsimCreateBookingRequest = {
    booking_for: input.bookingFor,
    esim_plan_id: input.planId,
    travelers: input.travelers.map((traveler) => ({
      traveler_type: traveler.traveler_type,
      traveler_id: traveler.traveler_id,
    })),
  };

  if (input.paymentMethod) {
    request.payment_method = input.paymentMethod;
  }
  if (input.hold) {
    request.booking_status = 'hold';
  }
  if (input.tripDate) {
    request.trip_date = input.tripDate;
  }
  if (input.trNumber) {
    request.tr_number = input.trNumber;
  }
  if (input.billingEntity) {
    request.billing_entity = input.billingEntity;
  }

  return request;
}
