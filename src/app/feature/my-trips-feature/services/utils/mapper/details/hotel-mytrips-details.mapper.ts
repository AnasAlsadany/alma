import type { HotelSummary } from '../../../../mock/my-trip-booking.mock';
import type { BookingDetailsApiResponse } from '../../../model/booking-details-api.model';
import type { MyTripDetailsViewModel } from '../../../model/booking-details-ui.model';
import { DEFAULT_HOTEL_IMAGE } from '../../shared/mytrips-image.constants';
import { formatDate } from '../../shared/mytrips-date.util';
import {
  resolveInPolicy,
  resolveRefundPolicyLabel,
} from '../../shared/mytrips-policy.util';
import { buildCommonViewModel } from './booking-details-common.mapper';

export function mapHotelBookingDetails(dto: BookingDetailsApiResponse): MyTripDetailsViewModel {
  const hotelDetails = dto.hotel_details;
  const hotel: HotelSummary = {
    hotelName: hotelDetails?.name ?? dto.title ?? 'Hyatt Place Riyadh Al Sulaimania',
    location: hotelDetails?.location ?? dto.corporate_name ?? 'Downtown Jeddah',
    image: hotelDetails?.image ?? DEFAULT_HOTEL_IMAGE,
    bedType: hotelDetails?.bed_type ?? 'King Bed',
    mealPlan: hotelDetails?.meal_plan ?? 'Breakfast',
    checkIn: hotelDetails?.check_in ?? formatDate(dto.start_date),
    checkOut: hotelDetails?.check_out ?? formatDate(dto.end_date),
    refundPolicy:
      hotelDetails?.refund_policy ?? resolveRefundPolicyLabel(dto.is_refundable),
    inPolicy: resolveInPolicy(hotelDetails?.policy_status, dto.policy?.is_in_policy),
  };

  return buildCommonViewModel(dto, 'hotels', { hotel });
}
