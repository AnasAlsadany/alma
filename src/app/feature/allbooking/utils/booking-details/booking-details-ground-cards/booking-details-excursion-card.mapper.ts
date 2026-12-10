import type { BookingCardData } from 'src/app/feature/booking-trip/shared/business/booking-summary-card/booking-summary-card.component';
import { formatItineraryDate } from '../../../../my-trips-feature/services/utils/shared/mytrips-date.util';
import {
  resolvePolicyStatusLabel,
  resolveRefundPolicyLabel,
} from '../../../../my-trips-feature/services/utils/shared/mytrips-policy.util';
import { mapTravelersToPageFields } from '../booking-details-travellers.util';
import type {
  BookingDetailsApiResponse,
  BookingDetailsExcursionBooking,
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
  resolveBookedByName,
  toAmount,
} from './booking-details-ground-cards.shared';

const DEFAULT_EXCURSION_IMAGE = 'assets/FakeImage/excuuser.svg';

function readExcursionName(booking: BookingDetailsExcursionBooking): string {
  return (
    booking.title_snapshot?.trim() ||
    booking.activity?.title?.trim() ||
    booking.activity?.name?.trim() ||
    booking.excursion?.name?.trim() ||
    booking.excursion?.title?.trim() ||
    booking.name?.trim() ||
    booking.title?.trim() ||
    booking.trip_name?.trim() ||
    'Excursion'
  );
}

function readExcursionLocation(booking: BookingDetailsExcursionBooking): string {
  return (
    booking.location_snapshot?.trim() ||
    booking.excursion?.location?.trim() ||
    booking.activity?.location?.trim() ||
    booking.location?.trim() ||
    ''
  );
}

function readExcursionImage(booking: BookingDetailsExcursionBooking): string {
  return (
    booking.thumbnail_snapshot?.trim() ||
    booking.thumbnail_url?.trim() ||
    booking.activity?.thumbnail_url?.trim() ||
    booking.excursion?.image?.trim() ||
    booking.activity?.image?.trim() ||
    booking.image?.trim() ||
    booking.thumbnail?.trim() ||
    booking.gallery?.primary?.trim() ||
    DEFAULT_EXCURSION_IMAGE
  );
}

function readExcursionStartDate(booking: BookingDetailsExcursionBooking): string {
  return (
    booking.activity_date ??
    booking.time_slot?.slot_date ??
    booking.excursion?.date ??
    booking.activity?.date ??
    booking.date ??
    booking.excursion_date ??
    booking.departure_date ??
    booking.start_date ??
    ''
  );
}

function formatTimeLabel(time: string | null | undefined): string | undefined {
  const trimmed = time?.trim();
  if (!trimmed) {
    return undefined;
  }
  return trimmed.slice(0, 5);
}

function readExcursionTimeOrEnd(
  booking: BookingDetailsExcursionBooking,
): string | undefined {
  return formatTimeLabel(
    booking.time_slot?.start_time ??
      booking.start_time ??
      booking.excursion?.time ??
      booking.activity?.time ??
      booking.time,
  );
}

function readExcursionDuration(booking: BookingDetailsExcursionBooking): string | undefined {
  const duration =
    booking.duration_snapshot ??
    booking.excursion?.duration ??
    booking.activity?.duration ??
    booking.duration ??
    booking.duration_badge;
  if (duration?.trim()) {
    return duration.trim();
  }
  if (booking.duration_hours != null) {
    return `${booking.duration_hours} Hours`;
  }
  return undefined;
}

function readExcursionType(booking: BookingDetailsExcursionBooking): string | undefined {
  const packageTitle = booking.package?.title?.trim() || booking.package?.name?.trim();
  if (packageTitle) {
    return packageTitle;
  }
  const type =
    booking.activity?.excursion_type ??
    booking.excursion_type ??
    booking.excursion?.type ??
    booking.activity?.type;
  return type ? formatLabel(type) : undefined;
}

function mapExcursionToCardView(
  booking: BookingDetailsExcursionBooking,
): BookingCardData {
  const inPolicy =
    booking.policy?.is_in_policy ?? booking.is_in_policy ?? booking.in_policy ?? true;
  const isRefundable = booking.is_refundable ?? false;
  const startDate = readExcursionStartDate(booking);

  return {
    name: readExcursionName(booking),
    location: readExcursionLocation(booking) || '—',
    checkIn: formatItineraryDate(startDate),
    checkOut: readExcursionTimeOrEnd(booking),
    policy: resolveRefundPolicyLabel(isRefundable),
    policyStatus: resolvePolicyStatusLabel(inPolicy),
    isRefundable,
    isInPolicy: inPolicy,
    image: readExcursionImage(booking),
    duration: readExcursionDuration(booking),
    excursionType: readExcursionType(booking),
  };
}

function buildExcursionOtherServices(
  pricing: BookingDetailsExcursionBooking['pricing'],
): { name: string; amount: number }[] {
  if (!pricing) {
    return [];
  }

  const items = buildPricingOtherServices(pricing.other_services);

  const seatsTotal = toAmount(pricing.seats_total);
  if (seatsTotal > 0) {
    items.push({ name: 'Seats', amount: seatsTotal });
  }

  const fnbTotal = toAmount(pricing.fnb_total);
  if (fnbTotal > 0) {
    items.push({ name: 'Food & Beverage', amount: fnbTotal });
  }

  const insuranceAmount = toAmount(pricing.insurance_amount);
  if (insuranceAmount > 0) {
    items.push({ name: 'Insurance', amount: insuranceAmount });
  }

  return items;
}

export function mapExcursionBookingDetailsApiToPageState(
  response: BookingDetailsApiResponse,
  booking: BookingDetailsExcursionBooking,
): BookingDetailsPageState {
  const { data } = response;
  const pricing = booking.pricing ?? booking.fare_summary;
  const statusFields = mapBookingDetailsStatusFields(booking.status);
  const excursionSummary = mapExcursionToCardView(booking);
  const travelerFields = mapTravelersToPageFields(
    booking.travelers ?? booking.passengers,
  );
  const startDate = readExcursionStartDate(booking);
  const discountAmount =
    toAmount(pricing?.discount_amount) + toAmount(pricing?.gift_voucher_discount);
  const billing = readNestedBilling(booking);

  const bookingData: Record<string, unknown> = {
    trip_id: String(data.trip_id),
    service: 'excursion',
    service_type: data.service_type,
    trip_name: excursionSummary.name,
    trip_type: formatLabel(
      booking.booking_for ?? booking.trip_type ?? booking.booking_type ?? '',
    ),
    trip_date: formatCardDate(startDate),
    status: statusFields.status,
    raw_status: statusFields.raw_status,
    booking_type: booking.booking_for ?? booking.booking_type ?? '',
    traveler_name: travelerFields.traveler_name,
    role: travelerFields.role,
    _travellers: travelerFields._travellers,
    _primaryTraveller: travelerFields._primaryTraveller,
    requestedBy: resolveBookedByName(booking.booked_by, travelerFields.traveler_name),
    requestedOn: formatBookingDisplayDate(booking.booking_date ?? booking.created_at),
    approvalBy: '',
    approvedOn: formatBookingDisplayDate(booking.confirmed_at),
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
    service_reference: booking.booking_id ?? booking.booking_reference ?? String(booking.id),
    approved: booking.payment_status === 'completed' || Boolean(booking.confirmed_at),
    _additionalTravellers: travelerFields._additionalTravellers,
    fareSummary: {
      baseFare: { excursion: toAmount(pricing?.base_fare) },
      otherServices: buildExcursionOtherServices(pricing),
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
    excursionSummary,
    serviceType: data.service_type,
  };
}
