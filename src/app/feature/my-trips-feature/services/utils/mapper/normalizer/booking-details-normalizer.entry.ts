import type {
  BookingDetailsApiResponse,
  BookingDetailsDataWrapper,
  BookingDetailsEnvelope,
  CabBookingPayloadDto,
  CruiseBookingPayloadDto,
  FlightBookingPayloadDto,
  HolidayPackageBookingPayloadDto,
  HotelBookingPayloadDto,
  InsuranceBookingPayloadDto,
  TrainBookingPayloadDto,
  VisaBookingPayloadDto,
} from '../../../model/booking-details-api.model';
import {
  flattenCabBookingDetails,
  flattenCruiseBookingDetails,
  flattenExcursionBookingDetails,
  flattenFlightBookingDetails,
  flattenGenericNestedBooking,
  flattenHolidayPackageBookingDetails,
  flattenHotelBookingDetails,
  flattenInsuranceBookingDetails,
  flattenTrainBookingDetails,
  flattenVisaBookingDetails,
} from './booking-details-normalizer.impl';

type NestedNormalizer = (
  tripId: number | string,
  serviceType: string,
  serviceSubtype: string | null | undefined,
  booking: unknown,
) => BookingDetailsApiResponse;

const DETAILS_NORMALIZERS: Record<string, NestedNormalizer> = {
  cruise: (tripId, serviceType, _subtype, booking) =>
    flattenCruiseBookingDetails(tripId, serviceType, booking as CruiseBookingPayloadDto),
  cabs: (tripId, serviceType, serviceSubtype, booking) =>
    flattenCabBookingDetails(tripId, serviceType, serviceSubtype, booking as CabBookingPayloadDto),
  cab: (tripId, serviceType, serviceSubtype, booking) =>
    flattenCabBookingDetails(tripId, serviceType, serviceSubtype, booking as CabBookingPayloadDto),
  train: (tripId, serviceType, serviceSubtype, booking) =>
    flattenTrainBookingDetails(tripId, serviceType, serviceSubtype, booking as TrainBookingPayloadDto),
  hotels: (tripId, serviceType, serviceSubtype, booking) =>
    flattenHotelBookingDetails(tripId, serviceType, serviceSubtype, booking as HotelBookingPayloadDto),
  hotel: (tripId, serviceType, serviceSubtype, booking) =>
    flattenHotelBookingDetails(tripId, serviceType, serviceSubtype, booking as HotelBookingPayloadDto),
  flight: (tripId, serviceType, serviceSubtype, booking) =>
    flattenFlightBookingDetails(tripId, serviceType, serviceSubtype, booking as FlightBookingPayloadDto),
  holiday_packages: (tripId, serviceType, serviceSubtype, booking) =>
    flattenHolidayPackageBookingDetails(
      tripId,
      serviceType,
      serviceSubtype,
      booking as HolidayPackageBookingPayloadDto,
    ),
  holiday_package: (tripId, serviceType, serviceSubtype, booking) =>
    flattenHolidayPackageBookingDetails(
      tripId,
      serviceType,
      serviceSubtype,
      booking as HolidayPackageBookingPayloadDto,
    ),
  holidays: (tripId, serviceType, serviceSubtype, booking) =>
    flattenHolidayPackageBookingDetails(
      tripId,
      serviceType,
      serviceSubtype,
      booking as HolidayPackageBookingPayloadDto,
    ),
  holiday: (tripId, serviceType, serviceSubtype, booking) =>
    flattenHolidayPackageBookingDetails(
      tripId,
      serviceType,
      serviceSubtype,
      booking as HolidayPackageBookingPayloadDto,
    ),
  visa: (tripId, serviceType, serviceSubtype, booking) =>
    flattenVisaBookingDetails(
      tripId,
      serviceType,
      serviceSubtype,
      booking as VisaBookingPayloadDto,
    ),
  visas: (tripId, serviceType, serviceSubtype, booking) =>
    flattenVisaBookingDetails(
      tripId,
      serviceType,
      serviceSubtype,
      booking as VisaBookingPayloadDto,
    ),
  evisa: (tripId, serviceType, serviceSubtype, booking) =>
    flattenVisaBookingDetails(
      tripId,
      serviceType,
      serviceSubtype,
      booking as VisaBookingPayloadDto,
    ),
  insurance: (tripId, serviceType, serviceSubtype, booking) =>
    flattenInsuranceBookingDetails(
      tripId,
      serviceType,
      serviceSubtype,
      booking as InsuranceBookingPayloadDto,
    ),
  insurances: (tripId, serviceType, serviceSubtype, booking) =>
    flattenInsuranceBookingDetails(
      tripId,
      serviceType,
      serviceSubtype,
      booking as InsuranceBookingPayloadDto,
    ),
  travel_insurance: (tripId, serviceType, serviceSubtype, booking) =>
    flattenInsuranceBookingDetails(
      tripId,
      serviceType,
      serviceSubtype,
      booking as InsuranceBookingPayloadDto,
    ),
  excursion: (tripId, serviceType, serviceSubtype, booking) =>
    flattenExcursionBookingDetails(tripId, serviceType, serviceSubtype, booking as never),
  excursions: (tripId, serviceType, serviceSubtype, booking) =>
    flattenExcursionBookingDetails(tripId, serviceType, serviceSubtype, booking as never),
  activity: (tripId, serviceType, serviceSubtype, booking) =>
    flattenExcursionBookingDetails(tripId, serviceType, serviceSubtype, booking as never),
};

function isNestedDataWrapper(
  data: BookingDetailsDataWrapper | BookingDetailsApiResponse,
): data is BookingDetailsDataWrapper {
  return 'booking' in data && data.booking != null;
}

function isEnvelope(
  value: BookingDetailsEnvelope | BookingDetailsApiResponse,
): value is BookingDetailsEnvelope {
  return (
    'success' in value ||
    ('data' in value && value.data != null && 'booking' in (value.data as object))
  );
}

function resolveNestedNormalizer(serviceType: string): NestedNormalizer | null {
  const key = (serviceType ?? '').toLowerCase();
  return DETAILS_NORMALIZERS[key] ?? null;
}

export function normalizeBookingDetailsResponse(raw: unknown): BookingDetailsApiResponse {
  const envelope = raw as BookingDetailsEnvelope | BookingDetailsApiResponse;

  if (!isEnvelope(envelope)) {
    return envelope as BookingDetailsApiResponse;
  }

  const data = envelope.data;
  if (!data) {
    return {} as BookingDetailsApiResponse;
  }

  if (isNestedDataWrapper(data)) {
    const serviceType = (data.service_type ?? '').toLowerCase();
    const normalizer = resolveNestedNormalizer(serviceType);

    if (normalizer) {
      const normalized = normalizer(
        data.trip_id,
        data.service_type,
        data.service_subtype,
        data.booking,
      );
      const bookingUpcoming = (data.booking as { is_upcoming?: boolean } | undefined)?.is_upcoming;

      return {
        ...normalized,
        is_upcoming: normalized.is_upcoming ?? bookingUpcoming ?? data.is_upcoming ?? false,
      };
    }

    return flattenGenericNestedBooking(data);
  }

  return data as BookingDetailsApiResponse;
}
