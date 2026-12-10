import type { HolidayPackageBookingPayloadDto } from '../../../../my-trips-feature/services/model/booking-details-api.model';
import { flattenHolidayPackageBookingDetails } from '../../../../my-trips-feature/services/utils/mapper/normalizer/flatten-holiday-booking.normalizer';
import { mapHolidayPackageBookingDetails } from '../../../../my-trips-feature/services/utils/mapper/details/holiday-mytrips-details.mapper';
import type {
  BookingDetailsApiResponse,
  BookingDetailsPageState,
} from '../../../models/booking-details.models';
import { mapFlattenedPackageToPageState } from './booking-details-ground-cards.shared';

export function mapHolidayBookingDetailsApiToPageState(
  response: BookingDetailsApiResponse,
  booking: HolidayPackageBookingPayloadDto,
): BookingDetailsPageState {
  const flattened = flattenHolidayPackageBookingDetails(
    response.data.trip_id,
    response.data.service_type,
    response.data.service_subtype,
    booking,
  );
  const viewModel = mapHolidayPackageBookingDetails(flattened);

  return mapFlattenedPackageToPageState(flattened, {
    service: 'holiday',
    card: viewModel.holiday ?? null,
    cardKind: 'holiday',
    baseFareKey: 'package',
  });
}
