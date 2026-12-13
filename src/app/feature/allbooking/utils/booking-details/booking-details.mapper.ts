import type { ViewPnrFlightData } from 'src/app/feature/bookings/import-pnr-feature/mock/view-pnr.mock';

import type {
  BookingDetailsApiResponse,
  BookingDetailsCabBooking,
  BookingDetailsExcursionBooking,
  BookingDetailsFlightBooking,
  BookingDetailsHotelBooking,
  BookingDetailsHotelView,
  BookingDetailsPageState,
  BookingDetailsSegment,
  BookingDetailsTrainBooking,
  BookingDetailsTrainView,
  BookingDetailsCruiseBooking,
  BookingDetailsCruiseView,
} from '../../models/booking-details.models';
import { appendDelegatedOnBehalf } from '../../../delegated-access/delegated-on-behalf';
import {
  isCabBookingDetails,
  isCabBookingPayload,
  isCruiseBookingDetails,
  isCruiseBookingPayload,
  isExcursionBookingDetails,
  isHolidayBookingDetails,
  isHotelBookingDetails,
  isHotelBookingPayload,
  isInsuranceBookingDetails,
  isTrainBookingDetails,
  isTrainBookingPayload,
  isVisaBookingDetails,
} from '../../models/booking-details.models';
import type { CabCardData } from 'src/app/feature/booking-trip/shared/business/cab-compleate-card/cab-compleate-card.component';
import { mapTravelersToPageFields } from './booking-details-travellers.util';
import { formatBookingListStatusDisplay } from '../allbooking-list/allbooking-list.mapper';
import {
  mapExcursionBookingDetailsApiToPageState,
  mapHolidayBookingDetailsApiToPageState,
  mapInsuranceBookingDetailsApiToPageState,
  mapVisaBookingDetailsApiToPageState,
} from './booking-details-ground-cards';
import type {
  HolidayPackageBookingPayloadDto,
  InsuranceBookingPayloadDto,
  VisaBookingPayloadDto,
} from '../../../my-trips-feature/services/model/booking-details-api.model';

function toAmount(value: string | number | null | undefined): number {
  if (value == null || value === '') {
    return 0;
  }
  if (typeof value === 'number') {
    return value;
  }
  return Number.parseFloat(value) || 0;
}

function formatLabel(value: string): string {
  if (!value) {
    return '';
  }
  return value
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function formatTimeLabel(time: string): string {
  if (!time) {
    return '';
  }
  return time.slice(0, 5);
}

function formatDurationMinutes(minutes: number): string {
  if (!minutes || minutes <= 0) {
    return '';
  }
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hours > 0 && mins > 0) {
    return `${hours} h ${mins} m`;
  }
  if (hours > 0) {
    return `${hours} h`;
  }
  return `${mins} m`;
}

function formatHotelCardDate(date: string): string {
  if (!date) {
    return '';
  }
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) {
    return date;
  }
  return parsed.toLocaleDateString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function formatBedType(bedType: string): string {
  if (!bedType) {
    return '';
  }
  const formatted = bedType
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase());
  return formatted.toLowerCase().includes('bed') ? formatted : `${formatted} Bed`;
}

function formatBookingDisplayDate(value: string): string {
  if (!value) {
    return '';
  }
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return value;
  }
  return parsed.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function mapBookingDetailsStatusFields(status: string): {
  readonly status: string;
  readonly raw_status: string;
} {
  const raw_status = status.trim().toLowerCase();
  return {
    raw_status,
    status: formatBookingListStatusDisplay(status),
  };
}

/** @deprecated Use mapBookingDetailsStatusFields — kept for legacy imports. */
export function mapBookingDetailsStatusToUi(status: string): string {
  return formatBookingListStatusDisplay(status);
}

export function mapApiSegmentToViewPnrFlight(
  segment: BookingDetailsSegment,
  booking: BookingDetailsFlightBooking,
): ViewPnrFlightData {
  const flight = segment.flight;
  const seatClass = booking.seats[0]?.class ?? 'economy';

  return {
    airline: {
      logo: 'assets/FakeImage/Logo_of_Saudia 1.png',
      name: flight.airline,
    },
    flightNumber: flight.flight_number,
    pnrNumber: booking.pnr_number ?? booking.booking_reference ?? '',
    departure: {
      date: segment.departure_date,
      time: flight.departure_time?.slice(0, 5) ?? '',
      city: segment.from,
      airportName: segment.from,
      terminal: 'Terminal 1',
    },
    arrival: {
      date: segment.departure_date,
      time: flight.arrival_time?.slice(0, 5) ?? '',
      city: segment.to,
      airportName: segment.to,
      terminal: 'Terminal 1',
    },
    stops: 'Non Stop',
    duration: formatDurationMinutes(flight.duration_minutes),
    class: seatClass,
    aircraftType: '',
    baggage: {
      cabin: true,
      checked: booking.baggage.length > 0,
    },
    isRefundable: flight.refundable,
    inPolicy: flight.in_policy,
  };
}

function buildFlightOtherServices(
  pricing: BookingDetailsFlightBooking['pricing'],
): { name: string; amount: number }[] {
  const items: { name: string; amount: number }[] = [];

  if (pricing.seat_amount > 0) {
    items.push({ name: 'Seats', amount: pricing.seat_amount });
  }
  if (pricing.meal_amount > 0) {
    items.push({ name: 'Meals', amount: pricing.meal_amount });
  }
  if (pricing.baggage_amount > 0) {
    items.push({ name: 'Baggage', amount: pricing.baggage_amount });
  }
  if (pricing.insurance_amount > 0) {
    items.push({ name: 'Insurance', amount: pricing.insurance_amount });
  }
  if (pricing.upgrade_amount > 0) {
    items.push({ name: 'Upgrades', amount: pricing.upgrade_amount });
  }

  return items;
}

function buildCabOtherServices(
  pricing: BookingDetailsCabBooking['pricing'],
  insuranceProvider?: string,
): { name: string; amount: number }[] {
  const items: { name: string; amount: number }[] = [];

  const otherServices = toAmount(pricing.other_services);
  if (otherServices > 0) {
    items.push({ name: 'Other Services', amount: otherServices });
  }

  const insuranceAmount = toAmount(pricing.insurance_amount);
  if (insuranceAmount > 0) {
    items.push({
      name: insuranceProvider ? `Insurance (${insuranceProvider})` : 'Insurance',
      amount: insuranceAmount,
    });
  }

  return items;
}

function formatPaymentMethod(method: string): string {
  if (!method) {
    return '';
  }
  return method
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function formatTrainLastTicketDate(date: string, time: string): string {
  if (!date) {
    return '';
  }
  const parsed = new Date(`${date}T${time || '00:00:00'}`);
  if (Number.isNaN(parsed.getTime())) {
    return date;
  }
  const formattedDate = parsed.toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  const formattedTime = formatTimeLabel(time);
  return formattedTime ? `${formattedDate}, ${formattedTime} hrs` : formattedDate;
}

function extractTrainNumber(trainNumber: string, trainId: number): string {
  if (!trainNumber) {
    return String(trainId);
  }
  const parts = trainNumber.split('-');
  const numericPart = parts.find((part) => /^\d+$/.test(part));
  return numericPart ?? String(trainId);
}

function buildTrainOtherServices(
  pricing: BookingDetailsTrainBooking['pricing'],
  insuranceProvider?: string,
): { name: string; amount: number }[] {
  const items: { name: string; amount: number }[] = [];

  if (pricing.seat_amount > 0) {
    items.push({ name: 'Seats', amount: pricing.seat_amount });
  }
  if (pricing.meal_amount > 0) {
    items.push({ name: 'Meals', amount: pricing.meal_amount });
  }
  if (pricing.baggage_amount > 0) {
    items.push({ name: 'Baggage', amount: pricing.baggage_amount });
  }
  if (pricing.insurance_amount > 0) {
    items.push({
      name: insuranceProvider ? `Insurance (${insuranceProvider})` : 'Insurance',
      amount: pricing.insurance_amount,
    });
  }
  if (pricing.upgrade_amount > 0) {
    items.push({ name: 'Upgrades', amount: pricing.upgrade_amount });
  }

  return items;
}

function mapTrainToCardView(booking: BookingDetailsTrainBooking): BookingDetailsTrainView | null {
  const segment = booking.segments[0];
  if (!segment) {
    return null;
  }

  const train = segment.train;

  return {
    from: segment.from,
    to: segment.to,
    trainNumber: extractTrainNumber(train.train_number, train.id),
    currency: 'SAR',
    travelClass: formatLabel(booking.seats[0]?.class ?? 'economy'),
    cabinBagIncluded: true,
    checkInBaggageIncluded: booking.baggage.length > 0,
    lastTicketDateUtc: formatTrainLastTicketDate(segment.departure_date, train.departure_time),
    refundable: train.refundable,
    inPolicy: train.in_policy,
  };
}

function mapTrainBookingDetailsApiToPageState(
  response: BookingDetailsApiResponse,
  booking: BookingDetailsTrainBooking,
): BookingDetailsPageState {
  const { data } = response;
  const pricing = booking.pricing;
  const statusFields = mapBookingDetailsStatusFields(booking.status);
  const trainSummary = mapTrainToCardView(booking);
  const insuranceProvider = booking.insurance?.[0]?.provider_name;
  const travelerFields = mapTravelersToPageFields(booking.travelers);

  const bookingData: Record<string, unknown> = {
    trip_id: String(data.trip_id),
    service: 'train',
    service_type: data.service_type,
    trip_name: booking.trip_name,
    trip_type: formatLabel(booking.booking_type),
    trip_date: formatHotelCardDate(booking.departure_date),
    status: statusFields.status,
    raw_status: statusFields.raw_status,
    booking_type: booking.booking_type,
    traveler_name: travelerFields.traveler_name,
    role: travelerFields.role,
    _travellers: travelerFields._travellers,
    _primaryTraveller: travelerFields._primaryTraveller,
    requestedBy: travelerFields.traveler_name,
    requestedOn: formatBookingDisplayDate(booking.departure_date),
    approvalBy: '',
    approvedOn: '',
    paymentMethod: formatPaymentMethod(booking.payment_method),
    reason_for_travel: booking.reason_for_travel ?? '',
    travel_remark: appendDelegatedOnBehalf(booking.travel_remarks ?? '', booking),
    corporate_name: '',
    cost_center: '',
    bill_to_client: booking.bill_to_client ? 'Yes' : 'No',
    additional_tr_number: booking.tr_number ?? String(booking.id),
    is_refundable: booking.segments[0]?.train.refundable ?? false,
    service_reference: booking.pnr_number ?? booking.booking_reference ?? String(booking.id),
    approved: booking.payment_status === 'completed',
    _additionalTravellers: travelerFields._additionalTravellers,
    fareSummary: {
      baseFare: { train: pricing.base_fare },
      otherServices: buildTrainOtherServices(pricing, insuranceProvider),
      taxesAndFees: pricing.taxes,
      platformFees: pricing.platform_fee,
      discounts:
        pricing.discount_amount > 0
          ? { percentage: 0, amount: pricing.discount_amount }
          : undefined,
      total: pricing.total_amount,
      currency: 'SAR',
    },
  };

  return {
    bookingData,
    flightSegments: [],
    hotelSummary: null,
    cabSummary: null,
    trainSummary,
    cruiseSummary: null,
    serviceType: data.service_type,
  };
}

function buildCruiseOtherServices(
  pricing: BookingDetailsCruiseBooking['fare_summary'],
): { name: string; amount: number }[] {
  const items: { name: string; amount: number }[] = [];

  if (pricing.insurance_amount > 0) {
    items.push({ name: 'Insurance', amount: pricing.insurance_amount });
  }
  if (pricing.port_charges > 0) {
    items.push({ name: 'Port Charges', amount: pricing.port_charges });
  }

  return items;
}

function mapCruiseToCardView(booking: BookingDetailsCruiseBooking): BookingDetailsCruiseView {
  const room = booking.rooms[0];
  const locationLabel = room?.stateroom?.location_label ?? room?.stateroom?.location ?? '';
  const deckName = room?.deck?.deck_name ?? '';
  const deck = [locationLabel, deckName].filter(Boolean).join(' | ');

  return {
    title: booking.itinerary.name,
    shipName: booking.ship.name,
    location: booking.departure_port.city || booking.departure_port.name,
    image: booking.ship.image_url || booking.itinerary.image_url,
    deck,
    roomType: room?.category.name ?? '',
    bedType: formatBedType(room?.category.bed_type ?? ''),
    mealPlan: 'Included',
    departure: formatHotelCardDate(booking.itinerary.departure_date),
    arrival: formatHotelCardDate(booking.itinerary.arrival_date),
    refundPolicy: booking.is_refundable ? 'Refundable' : 'Non-Refundable',
    policyStatus: booking.is_in_policy ? 'In Policy' : 'Not In Policy',
  };
}

function mapCruiseBookingDetailsApiToPageState(
  response: BookingDetailsApiResponse,
  booking: BookingDetailsCruiseBooking,
): BookingDetailsPageState {
  const { data } = response;
  const pricing = booking.fare_summary;
  const statusFields = mapBookingDetailsStatusFields(booking.status);
  const cruiseSummary = mapCruiseToCardView(booking);
  const travelerFields = mapTravelersToPageFields(booking.passengers);

  const bookingData: Record<string, unknown> = {
    trip_id: String(data.trip_id),
    service: 'cruise',
    service_type: data.service_type,
    trip_name: booking.itinerary.name,
    trip_type: formatLabel(booking.booking_for),
    trip_date: formatHotelCardDate(booking.itinerary.departure_date),
    status: statusFields.status,
    raw_status: statusFields.raw_status,
    booking_type: booking.booking_for,
    traveler_name: travelerFields.traveler_name,
    role: travelerFields.role,
    _travellers: travelerFields._travellers,
    _primaryTraveller: travelerFields._primaryTraveller,
    requestedBy: travelerFields.traveler_name,
    requestedOn: formatBookingDisplayDate(booking.created_at),
    approvalBy: '',
    approvedOn: booking.approved_at
      ? formatBookingDisplayDate(booking.approved_at)
      : booking.payment_status === 'completed'
        ? formatBookingDisplayDate(booking.updated_at)
        : '',
    paymentMethod: formatPaymentMethod(booking.transactions?.[0]?.payment_method ?? ''),
    reason_for_travel: booking.reason_for_travel ?? '',
    travel_remark: appendDelegatedOnBehalf(booking.travel_remarks ?? booking.special_requests ?? '', booking),
    corporate_name: booking.billing_entity ?? '',
    cost_center: booking.cost_centre ?? '',
    bill_to_client: booking.bill_to_client ? 'Yes' : 'No',
    additional_tr_number: booking.booking_id,
    is_refundable: booking.is_refundable,
    service_reference: booking.booking_id,
    approved: booking.payment_status === 'completed',
    _additionalTravellers: travelerFields._additionalTravellers,
    fareSummary: {
      baseFare: { cruise: pricing.base_fare },
      otherServices: buildCruiseOtherServices(pricing),
      taxesAndFees: pricing.taxes_fees,
      platformFees: pricing.platform_fee,
      discounts:
        pricing.discount_amount > 0
          ? {
              percentage: pricing.discount_percentage,
              amount: pricing.discount_amount,
            }
          : undefined,
      total: pricing.total_amount,
      currency: pricing.currency || 'SAR',
    },
  };

  return {
    bookingData,
    flightSegments: [],
    hotelSummary: null,
    cabSummary: null,
    trainSummary: null,
    cruiseSummary,
    serviceType: data.service_type,
  };
}

function mapCabToCardView(booking: BookingDetailsCabBooking): CabCardData {
  return {
    type: formatLabel(booking.vehicle.type),
    model: booking.vehicle.model || booking.vehicle.name,
    location: booking.pickup.location_name,
    dropOffLocation: booking.dropoff.location_name,
    pickUpDate: formatHotelCardDate(booking.pickup.date),
    pickUpTime: formatTimeLabel(booking.pickup.time),
    refundable: booking.refundable,
    isInPolicy: booking.policy?.is_in_policy ?? null,
    inPolicy: booking.policy?.is_in_policy ?? false,
    image: booking.vehicle.image,
  };
}

function resolveCabApprovedOn(booking: BookingDetailsCabBooking): string {
  if (booking.approval_info?.approved_at) {
    return formatBookingDisplayDate(booking.approval_info.approved_at);
  }
  if (booking.payment_status === 'completed' && booking.updated_at) {
    return formatBookingDisplayDate(booking.updated_at);
  }
  return '';
}

function mapCabBookingDetailsApiToPageState(
  response: BookingDetailsApiResponse,
  booking: BookingDetailsCabBooking,
): BookingDetailsPageState {
  const { data } = response;
  const pricing = booking.pricing;
  const statusFields = mapBookingDetailsStatusFields(booking.status);
  const cabSummary = mapCabToCardView(booking);
  const cabType = data.service_subtype === 'rental' ? 'Rental' : 'Transfer';
  const travelRemark =
    booking.travel_remarks ??
    booking.business_info?.travel_remarks ??
    booking.business_info?.out_of_policy_reason ??
    '';

  const travelerFields = mapTravelersToPageFields(
    booking.travelers,
    booking.traveler_name,
  );

  const bookingData: Record<string, unknown> = {
    trip_id: String(data.trip_id),
    service: 'cab',
    service_type: data.service_type,
    service_subtype: data.service_subtype,
    trip_name: `${booking.pickup.location_name} - ${booking.dropoff.location_name}`,
    trip_type: formatLabel(booking.booking_for),
    trip_date: formatHotelCardDate(booking.pickup.date),
    status: statusFields.status,
    raw_status: statusFields.raw_status,
    booking_type: booking.booking_for,
    traveler_name: travelerFields.traveler_name,
    role: travelerFields.role,
    _travellers: travelerFields._travellers,
    _primaryTraveller: travelerFields._primaryTraveller,
    requestedBy: travelerFields.traveler_name,
    requestedOn: formatBookingDisplayDate(booking.created_at),
    approvalBy: '',
    approvedOn: resolveCabApprovedOn(booking),
    paymentMethod: '',
    reason_for_travel: booking.business_info?.reason_for_travel ?? '',
    travel_remark: appendDelegatedOnBehalf(travelRemark, booking),
    corporate_name: '',
    cost_center: '',
    bill_to_client: '',
    additional_tr_number: booking.business_info?.tr_number ?? booking.booking_id ?? '',
    is_refundable: booking.refundable,
    service_reference: booking.booking_id,
    approved: booking.payment_status === 'completed',
    _additionalTravellers: travelerFields._additionalTravellers,
    _cabType: cabType,
    fareSummary: {
      baseFare: { rentalCar: toAmount(pricing.base_fare) },
      otherServices: buildCabOtherServices(pricing, booking.insurance?.provider_name),
      taxesAndFees: toAmount(pricing.taxes_fees),
      platformFees: toAmount(pricing.platform_fee),
      discounts:
        toAmount(pricing.discount_amount) > 0
          ? {
              percentage: toAmount(pricing.discount_percentage),
              amount: toAmount(pricing.discount_amount),
            }
          : undefined,
      total: toAmount(pricing.total_amount),
      currency: pricing.currency || 'SAR',
    },
  };

  return {
    bookingData,
    flightSegments: [],
    hotelSummary: null,
    cabSummary,
    trainSummary: null,
    cruiseSummary: null,
    serviceType: data.service_type,
  };
}

function buildHotelOtherServices(
  pricing: BookingDetailsHotelBooking['pricing'],
): { name: string; amount: number }[] {
  const items: { name: string; amount: number }[] = [];

  if (pricing.other_services > 0) {
    items.push({ name: 'Other Services', amount: pricing.other_services });
  }
  if (pricing.insurance_amount > 0) {
    const planName = pricing.insurance_details?.plan_name;
    items.push({
      name: planName ? `Insurance (${planName})` : 'Insurance',
      amount: pricing.insurance_amount,
    });
  }

  return items;
}

function buildSeatsAndMealLine(booking: BookingDetailsFlightBooking): string {
  const seat = booking.seats[0];
  const meal = booking.meals[0];
  if (!seat && !meal) {
    return '';
  }

  const parts: string[] = [];
  if (seat) {
    parts.push(seat.seat_number, seat.seat_type, seat.class);
  }
  if (meal) {
    parts.push(meal.meal_type, String(meal.quantity));
  }
  return parts.filter(Boolean).join(' ');
}

function mapHotelToCardView(booking: BookingDetailsHotelBooking): BookingDetailsHotelView {
  const room = booking.rooms[0];
  const location = booking.hotel.city || booking.hotel.address;

  return {
    hotelName: booking.hotel.name,
    location,
    image: booking.hotel.thumbnail,
    bedType: formatBedType(room?.bed_type ?? room?.room_name ?? ''),
    mealPlan: room?.package?.name ?? '',
    checkIn: formatHotelCardDate(booking.check_in_date),
    checkOut: formatHotelCardDate(booking.check_out_date),
    refundPolicy: booking.is_refundable ? 'Refundable' : 'Non-Refundable',
    policyStatus: booking.is_in_policy ? 'In Policy' : 'Not In Policy',
  };
}

function mapFlightBookingDetailsApiToPageState(
  response: BookingDetailsApiResponse,
  booking: BookingDetailsFlightBooking,
): BookingDetailsPageState {
  const { data } = response;
  const pricing = booking.pricing;
  const statusFields = mapBookingDetailsStatusFields(booking.status);
  const travelerFields = mapTravelersToPageFields(booking.travelers);
  const firstSegment = booking.segments[0];

  const details: Record<string, unknown> = {
    airline: firstSegment?.flight.airline,
    flight_number: firstSegment?.flight.flight_number,
    departure_date: booking.departure_date,
    return_date: booking.return_date,
    from: firstSegment?.from,
    to: firstSegment?.to,
    stops: 'Non Stop',
    duration: firstSegment
      ? formatDurationMinutes(firstSegment.flight.duration_minutes)
      : '',
    fare_class: booking.seats[0]?.class,
    cabin_class: booking.seats[0]?.class,
    baggage: booking.baggage.length > 0,
    policy_status: {
      refundable: firstSegment?.flight.refundable,
      in_policy: firstSegment?.flight.in_policy,
    },
    seats: booking.seats[0]
      ? {
          row: booking.seats[0].seat_number,
          column: '',
          seat_type: booking.seats[0].seat_type,
        }
      : undefined,
    meal: booking.meals[0]
      ? {
          meal_type: booking.meals[0].meal_type,
          meal_description: String(booking.meals[0].quantity),
        }
      : undefined,
  };

  const bookingData: Record<string, unknown> = {
    trip_id: String(data.trip_id),
    service: data.service_type,
    service_type: data.service_type,
    trip_name: booking.trip_name,
    trip_type: booking.trip_type,
    trip_date: booking.departure_date,
    status: statusFields.status,
    raw_status: statusFields.raw_status,
    booking_type: booking.booking_type,
    traveler_name: travelerFields.traveler_name,
    role: travelerFields.role,
    _travellers: travelerFields._travellers,
    _primaryTraveller: travelerFields._primaryTraveller,
    requestedBy: travelerFields.traveler_name,
    requestedOn: booking.departure_date,
    paymentMethod: booking.payment_method,
    reason_for_travel: booking.reason_for_travel,
    travel_remark: appendDelegatedOnBehalf(booking.travel_remarks, booking),
    bill_to_client: booking.bill_to_client,
    additional_tr_number: booking.tr_number,
    is_refundable: firstSegment?.flight.refundable ?? false,
    service_reference: booking.pnr_number ?? booking.booking_reference,
    approved: booking.payment_status === 'completed',
    details,
    fareSummary: {
      baseFare: { flight: pricing.base_fare },
      otherServices: buildFlightOtherServices(pricing),
      taxesAndFees: pricing.taxes,
      platformFees: pricing.platform_fee,
      discounts:
        pricing.discount_amount > 0
          ? { percentage: 0, amount: pricing.discount_amount }
          : undefined,
      total: pricing.total_amount,
      currency: 'SAR',
    },
    _additionalTravellers: travelerFields._additionalTravellers,
    _seatsAndMealLine: buildSeatsAndMealLine(booking),
  };

  const flightSegments = [...booking.segments]
    .sort((a, b) => a.order - b.order)
    .map((segment) => mapApiSegmentToViewPnrFlight(segment, booking));

  return {
    bookingData,
    flightSegments,
    hotelSummary: null,
    cabSummary: null,
    trainSummary: null,
    cruiseSummary: null,
    serviceType: data.service_type,
  };
}

function mapHotelBookingDetailsApiToPageState(
  response: BookingDetailsApiResponse,
  booking: BookingDetailsHotelBooking,
): BookingDetailsPageState {
  const { data } = response;
  const pricing = booking.pricing;
  const statusFields = mapBookingDetailsStatusFields(booking.status);
  const hotelSummary = mapHotelToCardView(booking);
  const room = booking.rooms[0];
  const travelerFields = mapTravelersToPageFields(
    booking.travelers,
    booking.qr_data?.traveler_name,
  );

  const bookingData: Record<string, unknown> = {
    trip_id: String(data.trip_id),
    service: 'hotel',
    service_type: data.service_type,
    trip_name: booking.hotel.name,
    trip_type: booking.booking_for,
    trip_date: formatHotelCardDate(booking.check_in_date),
    status: statusFields.status,
    raw_status: statusFields.raw_status,
    booking_type: booking.booking_for,
    traveler_name: travelerFields.traveler_name,
    role: travelerFields.role,
    _travellers: travelerFields._travellers,
    _primaryTraveller: travelerFields._primaryTraveller,
    requestedBy: travelerFields.traveler_name,
    requestedOn: formatBookingDisplayDate(booking.booking_date ?? booking.check_in_date),
    approvalBy: '',
    approvedOn: booking.confirmed_at ? formatBookingDisplayDate(booking.confirmed_at) : '',
    paymentMethod: booking.payment?.method ?? '',
    reason_for_travel: booking.business_info?.reason_for_travel ?? '',
    travel_remark: appendDelegatedOnBehalf(booking.business_info?.travel_remarks ?? '', booking),
    corporate_name: '',
    cost_center: '',
    bill_to_client: '',
    additional_tr_number: booking.booking_code,
    is_refundable: booking.is_refundable,
    service_reference: booking.booking_id,
    approved: booking.payment?.status === 'completed',
    _additionalTravellers: travelerFields._additionalTravellers,
    details: {
      hotel_name: booking.hotel.name,
      location: hotelSummary.location,
      bed_type: room?.bed_type,
      room_type: room?.room_name,
      check_in: hotelSummary.checkIn,
      check_out: hotelSummary.checkOut,
      meal_plan: room?.package?.name,
      policy_status: {
        refundable: booking.is_refundable,
        in_policy: booking.is_in_policy,
      },
    },
    fareSummary: {
      baseFare: { room: pricing.base_fare },
      otherServices: buildHotelOtherServices(pricing),
      taxesAndFees: pricing.taxes_fees,
      platformFees: pricing.platform_fee,
      discounts:
        pricing.discount_amount > 0
          ? {
              percentage: pricing.discount_percentage,
              amount: pricing.discount_amount,
            }
          : undefined,
      total: pricing.total_amount,
      currency: pricing.currency || 'SAR',
    },
  };

  return {
    bookingData,
    flightSegments: [],
    hotelSummary,
    cabSummary: null,
    trainSummary: null,
    cruiseSummary: null,
    serviceType: data.service_type,
  };
}

function resolveBookingIsUpcoming(
  data: BookingDetailsApiResponse['data'],
  booking: BookingDetailsApiResponse['data']['booking'],
): boolean {
  const bookingUpcoming = (booking as { is_upcoming?: boolean }).is_upcoming;
  return Boolean(data.is_upcoming ?? bookingUpcoming);
}

export function mapBookingDetailsApiToPageState(
  response: BookingDetailsApiResponse,
): BookingDetailsPageState {
  const { data } = response;
  const booking = data.booking;
  const isUpcoming = resolveBookingIsUpcoming(data, booking);

  let pageState: BookingDetailsPageState;

  if (isHolidayBookingDetails(data.service_type)) {
    pageState = mapHolidayBookingDetailsApiToPageState(
      response,
      booking as HolidayPackageBookingPayloadDto,
    );
  } else if (isVisaBookingDetails(data.service_type)) {
    pageState = mapVisaBookingDetailsApiToPageState(
      response,
      booking as VisaBookingPayloadDto,
    );
  } else if (isInsuranceBookingDetails(data.service_type)) {
    pageState = mapInsuranceBookingDetailsApiToPageState(
      response,
      booking as InsuranceBookingPayloadDto,
    );
  } else if (isExcursionBookingDetails(data.service_type)) {
    pageState = mapExcursionBookingDetailsApiToPageState(
      response,
      booking as BookingDetailsExcursionBooking,
    );
  } else if (isHotelBookingDetails(data.service_type) && isHotelBookingPayload(booking)) {
    pageState = mapHotelBookingDetailsApiToPageState(response, booking);
  } else if (isCabBookingDetails(data.service_type) && isCabBookingPayload(booking)) {
    pageState = mapCabBookingDetailsApiToPageState(response, booking);
  } else if (isTrainBookingDetails(data.service_type) && isTrainBookingPayload(booking)) {
    pageState = mapTrainBookingDetailsApiToPageState(response, booking);
  } else if (isCruiseBookingDetails(data.service_type) && isCruiseBookingPayload(booking)) {
    pageState = mapCruiseBookingDetailsApiToPageState(response, booking);
  } else {
    pageState = mapFlightBookingDetailsApiToPageState(
      response,
      booking as BookingDetailsFlightBooking,
    );
  }

  return {
    ...pageState,
    bookingData: {
      ...pageState.bookingData,
      is_upcoming: isUpcoming,
    },
  };
}

/** Table `service` column value → API `service_type` query param. */
export function mapTableServiceToApiServiceType(service: string): string {
  if (service === 'hotel' || service === 'hotels') {
    return 'hotels';
  }
  if (service === 'cab' || service === 'cabs') {
    return 'cabs';
  }
  if (service === 'holiday' || service === 'holiday_packages') {
    return 'holiday_packages';
  }
  if (service === 'esim' || service === 'e-sim' || service === 'e_sim') {
    return 'esim';
  }
  return service;
}
