import type { BookingDetailsApiResponse } from '../../../model/booking-details-api.model';
import type { MyTripDetailsViewModel, MyTripCruiseSummary } from '../../../model/booking-details-ui.model';
import { DEFAULT_CRUISE_IMAGE } from '../../shared/mytrips-image.constants';
import { formatDate } from '../../shared/mytrips-date.util';
import {
  resolvePolicyStatusLabel,
  resolveRefundPolicyLabel,
} from '../../shared/mytrips-policy.util';
import { buildCommonViewModel } from './booking-details-common.mapper';

export function mapCruiseBookingDetails(dto: BookingDetailsApiResponse): MyTripDetailsViewModel {
  const cruiseDetails = dto.cruise_details;

  const cruise: MyTripCruiseSummary = {
    title: cruiseDetails?.title ?? dto.trip_name ?? dto.title ?? 'Cruise',
    shipName: cruiseDetails?.ship_name ?? dto.title ?? 'Cruise Ship',
    location: cruiseDetails?.location ?? '—',
    image: DEFAULT_CRUISE_IMAGE,
    deck: cruiseDetails?.deck ?? '—',
    roomType: cruiseDetails?.room_type ?? '—',
    bedType: cruiseDetails?.bed_type ?? '—',
    mealPlan: cruiseDetails?.meal_plan ?? '—',
    departure: formatDate(dto.start_date),
    arrival: formatDate(dto.end_date),
    refundPolicy:
      cruiseDetails?.refund_policy?.trim() || resolveRefundPolicyLabel(dto.is_refundable),
    policyStatus:
      cruiseDetails?.policy_status ??
      resolvePolicyStatusLabel(dto.policy?.is_in_policy),
  };

  return buildCommonViewModel(dto, 'cruise', { cruise });
}
