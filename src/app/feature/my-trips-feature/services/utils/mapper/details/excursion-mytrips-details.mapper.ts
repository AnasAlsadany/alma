import type { BookingCardData } from 'src/app/feature/booking-trip/shared/business/booking-summary-card/booking-summary-card.component';
import type { BookingDetailsApiResponse } from '../../../model/booking-details-api.model';
import type { MyTripDetailsViewModel } from '../../../model/booking-details-ui.model';
import { formatDate } from '../../shared/mytrips-date.util';
import {
  resolvePolicyStatusLabel,
  resolveRefundPolicyLabel,
} from '../../shared/mytrips-policy.util';
import { buildCommonViewModel } from './booking-details-common.mapper';

const DEFAULT_EXCURSION_IMAGE = 'assets/FakeImage/excuuser.svg';

export function mapExcursionBookingDetails(
  dto: BookingDetailsApiResponse,
): MyTripDetailsViewModel {
  const details = dto.excursion_details;
  const holiday = dto.holiday_details;

  const excursion: BookingCardData = {
    name: details?.name ?? holiday?.name ?? dto.trip_name ?? dto.title ?? 'Excursion',
    location: details?.location?.trim() || holiday?.location_snapshot?.trim() || '—',
    checkIn: details?.check_in ?? holiday?.check_in ?? formatDate(dto.start_date),
    checkOut: details?.check_out ?? (dto.start_time ? dto.start_time.slice(0, 5) : undefined),
    policy:
      details?.refund_policy ??
      holiday?.refund_policy ??
      resolveRefundPolicyLabel(dto.is_refundable),
    policyStatus:
      details?.policy_status ??
      holiday?.policy_status ??
      resolvePolicyStatusLabel(dto.policy?.is_in_policy),
    isRefundable: details?.is_refundable ?? holiday?.is_refundable ?? dto.is_refundable,
    isInPolicy: details?.is_in_policy ?? holiday?.is_in_policy ?? dto.policy?.is_in_policy,
    image: details?.image ?? holiday?.image ?? DEFAULT_EXCURSION_IMAGE,
    duration: details?.duration ?? holiday?.duration ?? dto.trip_type ?? undefined,
    excursionType: details?.excursion_type ?? dto.service_subtype ?? undefined,
  };

  return buildCommonViewModel(dto, 'excursion', { excursion });
}
