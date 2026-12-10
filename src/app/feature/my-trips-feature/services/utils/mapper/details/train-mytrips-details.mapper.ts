import type { BookingDetailsApiResponse } from '../../../model/booking-details-api.model';
import type { MyTripDetailsViewModel, MyTripTrainSummary } from '../../../model/booking-details-ui.model';
import { formatDateTime } from '../../shared/mytrips-date.util';
import { buildCommonViewModel } from './booking-details-common.mapper';

export function mapTrainBookingDetails(dto: BookingDetailsApiResponse): MyTripDetailsViewModel {
  const trainDetails = dto.train_details;
  const firstSegment = dto.segments?.[0];
  const lastSegment = dto.segments?.[dto.segments.length - 1] ?? firstSegment;

  const train: MyTripTrainSummary = {
    from: trainDetails?.from ?? firstSegment?.from ?? 'Riyadh',
    to: trainDetails?.to ?? lastSegment?.to ?? dto.trip_name ?? 'Dammam',
    trainNumber: trainDetails?.train_number ?? dto.booking_reference ?? dto.pnr ?? '—',
    travelClass: trainDetails?.travel_class || 'Economy',
    cabinBagIncluded: trainDetails?.cabin_bag_included ?? true,
    checkInBaggageIncluded: trainDetails?.check_in_baggage_included ?? false,
    lastTicketDateUtc: trainDetails?.last_ticket_date ?? formatDateTime(dto.created_at),
    refundable: trainDetails?.refundable ?? dto.is_refundable ?? false,
    inPolicy: dto.policy?.is_in_policy ?? true,
  };

  return buildCommonViewModel(dto, 'train', { train });
}
