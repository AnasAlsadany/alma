import type { CabCardData } from 'src/app/feature/booking-trip/shared/business/cab-compleate-card/cab-compleate-card.component';
import type { BookingDetailsApiResponse } from '../../../model/booking-details-api.model';
import type { MyTripDetailsViewModel } from '../../../model/booking-details-ui.model';
import { DEFAULT_CAB_IMAGE } from '../../shared/mytrips-image.constants';
import { formatDate } from '../../shared/mytrips-date.util';
import { capitalize } from '../../shared/mytrips-format.util';
import { buildCommonViewModel } from './booking-details-common.mapper';

export function mapCabBookingDetails(dto: BookingDetailsApiResponse): MyTripDetailsViewModel {
  const cabDetails = dto.cab_details;

  const cab: CabCardData = {
    type: capitalize(cabDetails?.type ?? dto.service_subtype ?? 'Premium'),
    model: cabDetails?.model ?? dto.title ?? 'Toyota Innova',
    location: cabDetails?.pick_up ?? 'King Khalid Intl Airport (RUH)',
    dropOffLocation: cabDetails?.drop_off ?? 'Riyadh Airport',
    pickUpDate: cabDetails?.pick_up_date ?? formatDate(dto.start_date),
    pickUpTime: cabDetails?.pick_up_time ?? dto.start_time ?? '11:40',
    refundable: cabDetails?.refundable ?? dto.is_refundable ?? false,
    image: DEFAULT_CAB_IMAGE,
    isInPolicy: dto.policy?.is_in_policy ?? true,
    policy: dto.policy ?? undefined,
  };

  return buildCommonViewModel(dto, 'cabs', { cab });
}
