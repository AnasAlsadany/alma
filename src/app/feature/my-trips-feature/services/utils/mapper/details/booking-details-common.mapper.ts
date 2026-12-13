import type { BookingDetailsApiResponse } from '../../../model/booking-details-api.model';
import type {
  MyTripDetailsViewModel,
  MyTripServiceType,
} from '../../../model/booking-details-ui.model';
import { resolveBookingDetailsActions } from '../../helpers/mytrips-booking-actions.helper';
import { capitalize, capitalizeStatus } from '../../shared/mytrips-format.util';
import { formatDate, parseApiDate } from '../../shared/mytrips-date.util';
import { mapFareSummary } from '../../shared/mytrips-fare.mapper';
import {
  mapAdditionalInfo,
  mapBookingDetailsSection,
  mapCancelledRefund,
  mapCompanyBillingDetails,
  mapTravellers,
} from '../../shared/mytrips-traveler.mapper';

export function buildCommonViewModel(
  dto: BookingDetailsApiResponse,
  serviceType: MyTripServiceType,
  serviceCard: Partial<
    Pick<
      MyTripDetailsViewModel,
      | 'flight'
      | 'flights'
      | 'hotel'
      | 'cab'
      | 'train'
      | 'cruise'
      | 'holiday'
      | 'visa'
      | 'insurance'
      | 'esim'
      | 'esimSupportedCountries'
      | 'excursion'
    >
  >,
): MyTripDetailsViewModel {
  const fareSummary = mapFareSummary(dto);
  const status = capitalizeStatus(dto.status);

  return {
    serviceType,
    invoiceId: dto.invoice_id ?? null,
    tripDate: formatDate(dto.start_date),
    tripId: dto.booking_reference?.trim() || String(dto.id),
    bookingId: String(dto.id),
    tripType: capitalize(dto.business_type ?? 'Business'),
    tripName: dto.trip_name ?? dto.title ?? 'Trip',
    status,
    is_upcoming: dto.is_upcoming ?? false,
    approval_status: dto.approval_status ? 'true' : 'false',
    cancelledRefund: mapCancelledRefund(dto),
    requestDate: formatRequestDate(dto.created_at),
    travelRemark: dto.travel_remark ?? '',
    tmcRemark: dto.cancellation?.reason ?? '',
    travellers: mapTravellers(dto),
    bookingDetails: mapBookingDetailsSection(dto),
    companyBillingDetails: mapCompanyBillingDetails(dto),
    additionalInfo: mapAdditionalInfo(dto),
    fareSummary,
    ...serviceCard,
    actions: resolveBookingDetailsActions(dto.status, dto.is_upcoming ?? false),
  };
}

function formatRequestDate(value: string | null | undefined): string {
  if (!value) {
    return '-';
  }

  const parsed = parseApiDate(value);
  if (!parsed) {
    return value;
  }

  const day = String(parsed.getDate()).padStart(2, '0');
  const month = String(parsed.getMonth() + 1).padStart(2, '0');
  return `${day}/${month}/${parsed.getFullYear()}`;
}
