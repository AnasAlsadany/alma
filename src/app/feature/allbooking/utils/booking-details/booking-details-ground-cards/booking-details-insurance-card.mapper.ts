import type { BookingCardData } from 'src/app/feature/booking-trip/shared/business/booking-summary-card/booking-summary-card.component';
import type { InsuranceBookingPayloadDto } from '../../../../my-trips-feature/services/model/booking-details-api.model';
import { flattenInsuranceBookingDetails } from '../../../../my-trips-feature/services/utils/mapper/normalizer/flatten-insurance-booking.normalizer';
import { mapInsuranceBookingDetails } from '../../../../my-trips-feature/services/utils/mapper/details/insurance-mytrips-details.mapper';
import { formatItineraryDate } from '../../../../my-trips-feature/services/utils/shared/mytrips-date.util';
import { DEFAULT_INSURANCE_IMAGE } from '../../../../my-trips-feature/services/utils/shared/mytrips-image.constants';
import {
  resolvePolicyStatusLabel,
  resolveRefundPolicyLabel,
} from '../../../../my-trips-feature/services/utils/shared/mytrips-policy.util';
import { mapTravelersToPageFields } from '../booking-details-travellers.util';
import type {
  BookingDetailsApiResponse,
  BookingDetailsPageState,
} from '../../../models/booking-details.models';
import {
  buildPricingOtherServices,
  emptySummaryCards,
  formatBillToClient,
  formatBookingDisplayDate,
  formatCardDate,
  formatLabel,
  formatPaymentMethod,
  mapBookingDetailsStatusFields,
  readNestedBilling,
  toAmount,
} from './booking-details-ground-cards.shared';

function readInsuranceDestination(booking: InsuranceBookingPayloadDto): string {
  const dest = booking.destination;
  if (typeof dest === 'string') {
    return dest.trim();
  }

  return dest?.label?.trim() || dest?.name?.trim() || dest?.country?.trim() || '';
}

function mapInsuranceToCardView(booking: InsuranceBookingPayloadDto): BookingCardData {
  const insuranceBlock = booking.insurance;
  const provider = insuranceBlock?.provider ?? booking.provider;
  const providerName =
    provider?.name?.trim() ||
    insuranceBlock?.name?.trim() ||
    booking.trip_name?.trim() ||
    'Insurance';
  const destination = readInsuranceDestination(booking);
  const inPolicy =
    booking.policy?.is_in_policy ??
    booking.policy?.in_policy ??
    booking.is_in_policy ??
    booking.in_policy ??
    true;
  const isRefundable =
    insuranceBlock?.is_refundable ?? booking.is_refundable ?? false;

  return {
    name: providerName,
    location: destination || providerName,
    checkIn: formatItineraryDate(booking.start_date ?? undefined),
    checkOut: formatItineraryDate(booking.end_date ?? booking.start_date ?? undefined),
    policy:
      insuranceBlock?.refundable_label ?? resolveRefundPolicyLabel(isRefundable),
    policyStatus:
      booking.policy?.policy_label ?? resolvePolicyStatusLabel(inPolicy),
    isRefundable,
    isInPolicy: inPolicy,
    image: provider?.logo_url?.trim() || DEFAULT_INSURANCE_IMAGE,
  };
}

export function mapInsuranceBookingDetailsApiToPageState(
  response: BookingDetailsApiResponse,
  booking: InsuranceBookingPayloadDto,
): BookingDetailsPageState {
  const flattened = flattenInsuranceBookingDetails(
    response.data.trip_id,
    response.data.service_type,
    response.data.service_subtype,
    booking,
  );
  const viewModel = mapInsuranceBookingDetails(flattened);
  const insuranceCard = viewModel.insurance ?? mapInsuranceToCardView(booking);
  const statusFields = mapBookingDetailsStatusFields(booking.status);
  const travelerFields = mapTravelersToPageFields(booking.travelers ?? []);
  const pricing = booking.fare ?? booking.pricing ?? booking.fare_summary;
  const billing = readNestedBilling(booking);
  const discountAmount = toAmount(pricing?.discount_amount);

  const bookingData: Record<string, unknown> = {
    trip_id: String(response.data.trip_id),
    service: 'insurance',
    service_type: response.data.service_type,
    trip_name: booking.trip_name?.trim() || insuranceCard.name,
    trip_type: formatLabel(booking.booking_for ?? booking.trip_type ?? ''),
    trip_date: formatCardDate(booking.start_date),
    status: statusFields.status,
    raw_status: statusFields.raw_status,
    booking_type: booking.booking_for ?? booking.booking_type ?? '',
    traveler_name: travelerFields.traveler_name,
    role: travelerFields.role,
    _travellers: travelerFields._travellers,
    _primaryTraveller: travelerFields._primaryTraveller,
    requestedBy: travelerFields.traveler_name,
    requestedOn: formatBookingDisplayDate(booking.created_at),
    approvalBy: '',
    approvedOn: formatBookingDisplayDate(booking.approved_at ?? booking.confirmed_at),
    paymentMethod: formatPaymentMethod(booking.payment_method),
    reason_for_travel: billing.reasonForTravel,
    travel_remark: billing.travelRemark,
    corporate_name: billing.corporateName,
    cost_center: billing.costCenter,
    bill_to_client: formatBillToClient(billing.billToClient),
    additional_tr_number:
      booking.tr_number ??
      (booking.booking_id != null ? String(booking.booking_id) : undefined) ??
      booking.booking_reference ??
      String(booking.id),
    is_refundable: booking.insurance?.is_refundable ?? booking.is_refundable,
    service_reference:
      booking.confirmation_number ??
      (booking.booking_id != null ? String(booking.booking_id) : undefined) ??
      String(booking.id),
    approved: booking.payment_status === 'completed' || Boolean(booking.confirmed_at),
    _additionalTravellers: travelerFields._additionalTravellers,
    fareSummary: {
      baseFare: { insurance: toAmount(pricing?.base_fare) },
      otherServices: buildPricingOtherServices(pricing?.other_services),
      taxesAndFees: toAmount(
        pricing?.taxes_and_fees ?? pricing?.taxes_fees ?? pricing?.taxes,
      ),
      platformFees: toAmount(pricing?.platform_fee ?? pricing?.platform_fees),
      discounts:
        discountAmount > 0
          ? {
              percentage: toAmount(pricing?.discount_percentage),
              amount: discountAmount,
            }
          : undefined,
      total: toAmount(pricing?.total_amount ?? pricing?.total),
      currency: pricing?.currency || 'SAR',
    },
  };

  return {
    bookingData,
    ...emptySummaryCards(),
    insuranceSummary: insuranceCard,
    serviceType: response.data.service_type,
  };
}
