import type { BookingCardData } from 'src/app/feature/booking-trip/shared/business/booking-summary-card/booking-summary-card.component';
import type { VisaBookingPayloadDto } from '../../../../my-trips-feature/services/model/booking-details-api.model';
import { flattenVisaBookingDetails } from '../../../../my-trips-feature/services/utils/mapper/normalizer/flatten-visa-booking.normalizer';
import { mapVisaBookingDetails } from '../../../../my-trips-feature/services/utils/mapper/details/visa-mytrips-details.mapper';
import { formatItineraryDate } from '../../../../my-trips-feature/services/utils/shared/mytrips-date.util';
import { DEFAULT_VISA_FLAG } from '../../../../my-trips-feature/services/utils/shared/mytrips-image.constants';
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

function mapVisaToCardView(booking: VisaBookingPayloadDto): BookingCardData {
  const destination = booking.destination ?? booking.visa_destination;
  const country =
    booking.destination_snapshot?.trim() ||
    booking.country_snapshot?.trim() ||
    destination?.name?.trim() ||
    destination?.country?.trim() ||
    booking.country?.trim() ||
    'Visa Destination';
  const planName =
    booking.plan_snapshot?.trim() ||
    booking.plan?.name?.trim() ||
    booking.visa_plan?.name?.trim();
  const visaType = formatLabel(booking.visa_type) || 'E-Visa';
  const inPolicy =
    booking.policy?.is_in_policy ?? booking.is_in_policy ?? booking.in_policy ?? true;
  const isRefundable = booking.is_refundable ?? false;

  return {
    name: planName || `${visaType} ${country}`.trim(),
    location: country,
    checkIn: formatItineraryDate(booking.departure_date),
    checkOut: formatItineraryDate(booking.return_date ?? booking.departure_date),
    policy: resolveRefundPolicyLabel(isRefundable),
    policyStatus: resolvePolicyStatusLabel(inPolicy),
    isRefundable,
    isInPolicy: inPolicy,
    image:
      booking.flag_snapshot?.trim() ||
      destination?.flag_url?.trim() ||
      booking.flag_url?.trim() ||
      destination?.preview_image?.trim() ||
      DEFAULT_VISA_FLAG,
  };
}

export function mapVisaBookingDetailsApiToPageState(
  response: BookingDetailsApiResponse,
  booking: VisaBookingPayloadDto,
): BookingDetailsPageState {
  const flattened = flattenVisaBookingDetails(
    response.data.trip_id,
    response.data.service_type,
    response.data.service_subtype,
    booking,
  );
  const viewModel = mapVisaBookingDetails(flattened);
  const visaCard = viewModel.visa ?? mapVisaToCardView(booking);
  const statusFields = mapBookingDetailsStatusFields(booking.status);
  const travelerFields = mapTravelersToPageFields(booking.travelers ?? booking.passengers);
  const pricing = booking.pricing ?? booking.fare_summary;
  const billing = readNestedBilling(booking);
  const discountAmount =
    toAmount(pricing?.discount_amount) + toAmount(pricing?.gift_voucher_discount);

  const bookingData: Record<string, unknown> = {
    trip_id: String(response.data.trip_id),
    service: 'visa',
    service_type: response.data.service_type,
    trip_name: visaCard.name,
    trip_type: formatLabel(booking.booking_for ?? booking.booking_type ?? ''),
    trip_date: formatCardDate(booking.departure_date),
    status: statusFields.status,
    raw_status: statusFields.raw_status,
    booking_type: booking.booking_for ?? booking.booking_type ?? '',
    traveler_name: travelerFields.traveler_name,
    role: travelerFields.role,
    _travellers: travelerFields._travellers,
    _primaryTraveller: travelerFields._primaryTraveller,
    requestedBy: travelerFields.traveler_name,
    requestedOn: formatBookingDisplayDate(booking.booking_date ?? booking.created_at),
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
      booking.booking_id ??
      booking.booking_reference ??
      String(booking.id),
    is_refundable: booking.is_refundable,
    service_reference:
      booking.confirmation_number ?? booking.booking_id ?? String(booking.id),
    approved: booking.payment_status === 'completed' || Boolean(booking.confirmed_at),
    _additionalTravellers: travelerFields._additionalTravellers,
    fareSummary: {
      baseFare: { visa: toAmount(pricing?.base_fare) },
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
    visaSummary: visaCard,
    serviceType: response.data.service_type,
  };
}
