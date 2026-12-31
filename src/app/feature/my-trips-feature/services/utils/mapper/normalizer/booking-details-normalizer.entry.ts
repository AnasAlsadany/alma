import type {
  BookingDetailsApiResponse,
  BookingDetailsDataWrapper,
  BookingDetailsEnvelope,
  CabBookingPayloadDto,
  CruiseBookingPayloadDto,
  FlightBookingPayloadDto,
  HolidayPackageBookingPayloadDto,
  HotelBookingPayloadDto,
  BookingDetailsCancellationDto,
  EsimBookingPayloadDto,
  InsuranceBookingPayloadDto,
  TrainBookingPayloadDto,
  VisaBookingPayloadDto,
} from '../../../model/booking-details-api.model';
import {
  flattenCabBookingDetails,
  flattenCruiseBookingDetails,
  flattenEsimBookingDetails,
  flattenExcursionBookingDetails,
  flattenFlightBookingDetails,
  flattenGenericNestedBooking,
  flattenHolidayPackageBookingDetails,
  flattenHotelBookingDetails,
  flattenInsuranceBookingDetails,
  flattenTrainBookingDetails,
  flattenVisaBookingDetails,
} from './booking-details-normalizer.impl';
import {
  applyCompanyBillingDetails,
  resolveBookedOn,
} from './normalizer-shared.util';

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
  esim: (tripId, serviceType, serviceSubtype, booking) =>
    flattenEsimBookingDetails(tripId, serviceType, serviceSubtype, booking as EsimBookingPayloadDto),
  esims: (tripId, serviceType, serviceSubtype, booking) =>
    flattenEsimBookingDetails(tripId, serviceType, serviceSubtype, booking as EsimBookingPayloadDto),
  e_sim: (tripId, serviceType, serviceSubtype, booking) =>
    flattenEsimBookingDetails(tripId, serviceType, serviceSubtype, booking as EsimBookingPayloadDto),
  'e-sim': (tripId, serviceType, serviceSubtype, booking) =>
    flattenEsimBookingDetails(tripId, serviceType, serviceSubtype, booking as EsimBookingPayloadDto),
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
    return applyDetailsResponseFields(envelope as BookingDetailsApiResponse, envelope);
  }

  const data = envelope.data;
  if (!data) {
    return {} as BookingDetailsApiResponse;
  }

  if (isNestedDataWrapper(data)) {
    const serviceType = (data.service_type ?? '').toLowerCase();
    const normalizer = resolveNestedNormalizer(serviceType);

    if (normalizer) {
      const booking = withWrapperBookedBy(data);
      const normalized = normalizer(
        data.trip_id,
        data.service_type,
        data.service_subtype,
        booking,
      );
      const bookingUpcoming = (data.booking as { is_upcoming?: boolean } | undefined)?.is_upcoming;

      return applyDetailsResponseFields(
        {
          ...normalized,
          ...readDelegatedAccess(data),
          ...readDelegatedAccess(data.booking),
          is_upcoming: normalized.is_upcoming ?? bookingUpcoming ?? data.is_upcoming ?? false,
          cancellation:
            readCancellation(data.booking) ??
            readCancellation(data) ??
            normalized.cancellation,
        },
        booking,
        data,
      );
    }

    return applyDetailsResponseFields(
      flattenGenericNestedBooking(data),
      data.booking,
      data,
    );
  }

  return applyDetailsResponseFields(data as BookingDetailsApiResponse, data);
}

function applyDetailsResponseFields(
  normalized: BookingDetailsApiResponse,
  ...sources: unknown[]
): BookingDetailsApiResponse {
  const bookedOn = sources
    .map((source) => resolveBookedOn(source))
    .find((value) => value.length > 0);

  return applyCompanyBillingDetails(
    {
      ...normalized,
      created_at: bookedOn || normalized.created_at,
    },
    ...sources,
  );
}

function withWrapperBookedBy(data: BookingDetailsDataWrapper): unknown {
  const booking = data.booking;
  if (!booking || typeof booking !== 'object') {
    return booking;
  }

  const bookingRecord = booking as Record<string, unknown>;
  if (bookingRecord['booked_by'] != null) {
    return booking;
  }

  const wrapperBookedBy = (data as unknown as Record<string, unknown>)['booked_by'];
  if (wrapperBookedBy == null) {
    return booking;
  }

  return { ...bookingRecord, booked_by: wrapperBookedBy };
}

function readDelegatedAccess(
  source: unknown,
): Pick<
  BookingDetailsApiResponse,
  'via_delegated_access' | 'acted_by_user_name' | 'acted_for_user_name'
> {
  if (!source || typeof source !== 'object') {
    return {};
  }

  const record = source as Record<string, unknown>;
  const delegated: Pick<
    BookingDetailsApiResponse,
    'via_delegated_access' | 'acted_by_user_name' | 'acted_for_user_name'
  > = {};

  if (record['via_delegated_access'] === true) {
    delegated.via_delegated_access = true;
  }
  if (typeof record['acted_by_user_name'] === 'string') {
    delegated.acted_by_user_name = record['acted_by_user_name'];
  }
  if (typeof record['acted_for_user_name'] === 'string') {
    delegated.acted_for_user_name = record['acted_for_user_name'];
  }

  return delegated;
}

function readCancellation(booking: unknown): BookingDetailsCancellationDto | undefined {
  if (!booking || typeof booking !== 'object') {
    return undefined;
  }

  const cancellation = (booking as { cancellation?: BookingDetailsCancellationDto | null })
    .cancellation;

  return cancellation ?? undefined;
}
