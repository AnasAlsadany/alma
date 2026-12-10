import type { BookingCardData } from 'src/app/feature/booking-trip/shared/business/booking-summary-card/booking-summary-card.component';
import type { BookingDetailsApiResponse } from '../../../model/booking-details-api.model';
import type { MyTripDetailsViewModel } from '../../../model/booking-details-ui.model';
import { DEFAULT_HOLIDAY_IMAGE } from '../../shared/mytrips-image.constants';
import { formatDate } from '../../shared/mytrips-date.util';
import {
  resolvePolicyStatusLabel,
  resolveRefundPolicyLabel,
} from '../../shared/mytrips-policy.util';
import { buildCommonViewModel } from './booking-details-common.mapper';

export function mapHolidayPackageBookingDetails(
  dto: BookingDetailsApiResponse,
): MyTripDetailsViewModel {
  const details = dto.holiday_details;
  const holiday: BookingCardData = {
    name: details?.name ?? dto.trip_name ?? dto.title ?? 'Holiday Package',
    location: details?.location_snapshot?.trim() || '—',
    checkIn: details?.check_in ?? formatDate(dto.start_date),
    checkOut: details?.check_out ?? formatDate(dto.end_date),
    policy: details?.refund_policy ?? resolveRefundPolicyLabel(dto.is_refundable),
    policyStatus:
      details?.policy_status ?? resolvePolicyStatusLabel(dto.policy?.is_in_policy),
    isRefundable: details?.is_refundable ?? dto.is_refundable,
    isInPolicy: details?.is_in_policy ?? dto.policy?.is_in_policy,
    image: details?.image ?? DEFAULT_HOLIDAY_IMAGE,
    duration: details?.duration ?? dto.trip_type ?? undefined,
  };

  return buildCommonViewModel(dto, 'holiday_packages', { holiday });
}
