import { EsimBookingFor, EsimPolicyContextParams } from '../models/esim-catalog.model';
import { EsimSearchTraveler } from '../models/esim-search.model';

export const ESIM_DEFAULT_PER_PAGE = 50;

export interface EsimPolicyContextInput {
  bookingFor?: EsimBookingFor | null;
  travelers?: EsimSearchTraveler[] | null;
  destinationId?: number | null;
  tripDate?: string | null;
  travelerId?: number | null;
  perPage?: number | null;
}

export function buildEsimPolicyContextParams(
  input: EsimPolicyContextInput = {},
): EsimPolicyContextParams {
  const params: EsimPolicyContextParams = {};

  if (input.bookingFor) {
    params.booking_for = input.bookingFor;
  }

  if (input.travelers?.length) {
    params.travelers = input.travelers.map((traveler) => ({
      traveler_type: traveler.traveler_type,
      traveler_id: traveler.traveler_id,
    }));
  }

  const resolvedTravelerId =
    input.travelerId != null && Number.isFinite(input.travelerId)
      ? input.travelerId
      : input.travelers?.[0]?.traveler_id;
  if (resolvedTravelerId != null && Number.isFinite(resolvedTravelerId)) {
    params.traveler_id = resolvedTravelerId;
  }

  if (
    input.destinationId != null &&
    Number.isFinite(input.destinationId) &&
    input.destinationId > 0
  ) {
    params.destination_id = input.destinationId;
  }

  const tripDate = input.tripDate?.trim();
  if (tripDate) {
    params.trip_date = tripDate;
  }

  const perPage = input.perPage ?? ESIM_DEFAULT_PER_PAGE;
  if (perPage != null && Number.isFinite(perPage) && perPage > 0) {
    params.per_page = perPage;
  }

  return params;
}
