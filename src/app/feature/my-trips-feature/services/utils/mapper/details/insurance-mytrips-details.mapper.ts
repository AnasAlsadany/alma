import type { BookingCardData } from 'src/app/feature/booking-trip/shared/business/booking-summary-card/booking-summary-card.component';
import type { BookingDetailsApiResponse } from '../../../model/booking-details-api.model';
import type { MyTripDetailsViewModel } from '../../../model/booking-details-ui.model';
import { DEFAULT_INSURANCE_IMAGE } from '../../shared/mytrips-image.constants';
import { formatDate } from '../../shared/mytrips-date.util';
import {
  resolvePolicyStatusLabel,
  resolveRefundPolicyLabel,
} from '../../shared/mytrips-policy.util';
import { buildCommonViewModel } from './booking-details-common.mapper';

export function mapInsuranceBookingDetails(
  dto: BookingDetailsApiResponse,
): MyTripDetailsViewModel {
  const details = dto.insurance_details;
  const providerName =
    details?.provider_name ?? details?.name ?? dto.title ?? 'Insurance';
  const destination =
    details?.location ?? dto.corporate_name ?? dto.trip_name ?? '';

  const insurance: BookingCardData = {
    name: providerName,
    location: destination || providerName,
    checkIn: details?.check_in ?? formatDate(dto.start_date),
    checkOut: details?.check_out ?? formatDate(dto.end_date),
    policy: details?.refund_policy ?? resolveRefundPolicyLabel(dto.is_refundable),
    policyStatus:
      details?.policy_status ?? resolvePolicyStatusLabel(dto.policy?.is_in_policy),
    isRefundable: details?.is_refundable ?? dto.is_refundable,
    isInPolicy: details?.is_in_policy ?? dto.policy?.is_in_policy,
    image: details?.image ?? DEFAULT_INSURANCE_IMAGE,
  };

  return buildCommonViewModel(dto, 'insurance', { insurance });
}
