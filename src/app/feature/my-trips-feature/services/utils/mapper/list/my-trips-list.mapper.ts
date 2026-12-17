import type { TripCardActions, TripCardModel, TripField } from 'src/app/shared/components/trips-card/trips-card.model';
import type { BookingDto, BookingSegmentDto } from '../../../model/my-trips-api.model';

const SERVICE_IMAGES: Record<string, string> = {
  flight: 'assets/FakeImage/Logo_of_Saudia 1.png',
  hotels: 'assets/FakeImage/hotel1.svg',
  cabs: 'assets/FakeImage/Cab model.svg',
  cruise: 'assets/FakeImage/hotel1.svg',
  train: 'assets/FakeImage/Logo_of_Saudia 1.png',
  holiday_packages: 'assets/FakeImage/hotel1.svg',
  holiday_package: 'assets/FakeImage/hotel1.svg',
  holidays: 'assets/FakeImage/hotel1.svg',
  visa: 'assets/FakeImage/Saudi Arabia (SA).svg',
  visas: 'assets/FakeImage/Saudi Arabia (SA).svg',
  insurance: 'assets/FakeImage/insturance.svg',
  insurances: 'assets/FakeImage/insturance.svg',
  esim: 'assets/FakeImage/esim.svg',
  esims: 'assets/FakeImage/esim.svg',
  excursion: 'assets/FakeImage/excuuser.svg',
  excursions: 'assets/FakeImage/excuuser.svg',
  activity: 'assets/FakeImage/excuuser.svg',
};

const STATUS_LABELS: Record<string, string> = {
  upcoming: 'Upcoming',
  pending: 'Pending',
  hold: 'Hold',
  completed: 'Completed',
  cancelled: 'Cancelled',
  rejected: 'Rejected',
};

export function mapBookingToTripCard(dto: BookingDto, index = 0): TripCardModel {
  const statusKey = getStatusKey(dto.status);
  const serviceType = dto.service_type.toLowerCase();
  const segments = dto.segments ?? [];
  const firstSegment = segments[0];
  const lastSegment = segments[segments.length - 1];

  return {
    id: String(dto.id),
    trackId: buildTrackId(dto, index),
    tripId: dto.booking_reference?.trim() || String(dto.id),
    serviceType: dto.service_type,
    serviceSubtype: dto.service_subtype,
    tripType: mapTripType(dto),
    title: dto.title,
    subtitle: mapSubtitle(dto),
    image: SERVICE_IMAGES[serviceType],
    status: STATUS_LABELS[statusKey] ?? capitalize(dto.status ?? ''),
    from: firstSegment ? formatLocation(firstSegment.from) : undefined,
    to: lastSegment ? formatLocation(lastSegment.to) : undefined,
    fields: mapFields(dto),
    price: formatPrice(dto.total_amount, dto.currency),
    notice: mapNotice(dto),
    traveler: formatTravelers(dto.travelers),
    bookedBy: formatBookedBy(readListBookedBy(dto), dto.travelers?.[0]?.name),
  };
}

export function getTripCardActions(
  status: string | undefined,
  activeTab?: string,
): TripCardActions | undefined {
  const statusKey = getStatusKey(status);
  const tabKey = getStatusKey(activeTab);

  if (
    (statusKey === 'completed' && tabKey === 'upcoming')
  ) {
    return { cancel: true, change: true };
  }

  return undefined;
}

export function getTripCardDownloadLabel(
  status: string | undefined,
  serviceType: string,
  serviceSubtype?: string | null,
): string | undefined {
  const statusKey = getStatusKey(status);
  const normalizedServiceType = serviceType.toLowerCase();

  if (statusKey !== 'completed' && statusKey !== 'cancelled') {
    return undefined;
  }

  if (
    normalizedServiceType === 'flight' ||
    (normalizedServiceType === 'cabs' && serviceSubtype === 'transfer')
  ) {
    return statusKey === 'completed' ? 'Download Ticket' : 'Download Invoice';
  }

  return 'Download Invoice';
}

function buildTrackId(dto: BookingDto, index: number): string {
  return [
    dto.id,
    dto.service_type,
    dto.service_subtype ?? '',
    dto.booking_reference ?? '',
    dto.start_date,
    dto.start_time,
    dto.created_at,
    index,
  ].join(':');
}

function mapTripType(dto: BookingDto): string {
  switch (dto.service_type.toLowerCase()) {
    case 'flight':
      return 'Flight';
    case 'hotels':
      return 'Hotel';
    case 'cabs':
      return dto.service_subtype === 'transfer' ? 'Transfer' : 'Cab';
    case 'cruise':
      return 'Cruise';
    case 'train':
      return 'Train';
    case 'holiday_packages':
    case 'holiday_package':
    case 'holidays':
    case 'holiday':
      return 'Holiday';
    case 'visa':
    case 'visas':
    case 'evisa':
      return 'Visa';
    case 'insurance':
    case 'insurances':
    case 'travel_insurance':
      return 'Insurance';
    default:
      return capitalize(dto.service_type);
  }
}

function mapSubtitle(dto: BookingDto): string | undefined {
  if (dto.service_type === 'hotels') {
    return dto.corporate_name || undefined;
  }

  if (dto.service_subtype && dto.service_type === 'cabs') {
    return capitalize(dto.service_subtype.replace(/_/g, ' '));
  }

  const serviceType = dto.service_type.toLowerCase();
  if (serviceType === 'visa' || serviceType === 'visas' || serviceType === 'evisa') {
    return dto.service_subtype
      ? capitalize(dto.service_subtype.replace(/_/g, ' '))
      : formatTripType(dto.trip_type) || 'E-Visa';
  }

  if (
    serviceType === 'insurance' ||
    serviceType === 'insurances' ||
    serviceType === 'travel_insurance'
  ) {
    return dto.corporate_name || formatTripType(dto.trip_type) || undefined;
  }

  return dto.booking_reference ?? undefined;
}

function mapFields(dto: BookingDto): TripField[] {
  const bookedOn = { label: 'Booked On', value: formatDateTime(dto.created_at) };
  const serviceType = dto.service_type.toLowerCase();
  const segments = dto.segments ?? [];

  switch (serviceType) {
    case 'flight':
    case 'train':
      return [
        bookedOn,
        { label: 'Departure', value: formatDate(dto.start_date) },
        {
          label: 'Time',
          value: formatTimeRange(dto.start_time, dto.end_time, segments[0]),
        },
        { label: 'Fare class', value: formatTripType(dto.trip_type) },
      ];

    case 'hotels':
      return [
        { label: 'Booked on', value: formatDateTime(dto.created_at) },
        {
          label: 'Check in-Checkout date',
          value: formatDateRange(dto.start_date, dto.end_date),
        },
        {
          label: 'Check in-Checkout Time',
          value: formatTimeRange(dto.start_time, dto.end_time),
        },
      ];

    case 'cabs':
      return [
        bookedOn,
        { label: 'Time', value: dto.start_time || '—' },
        {
          label: 'Pick up',
          value: segments[0]?.from ?? '—',
        },
        {
          label: 'Drop off',
          value: segments[segments.length - 1]?.to ?? segments[0]?.to ?? '—',
        },
      ];

    case 'cruise':
      return [
        bookedOn,
        { label: 'Departure', value: formatDate(dto.start_date) },
        {
          label: 'Time',
          value: formatTimeRange(dto.start_time, dto.end_time),
        },
        { label: 'Trip type', value: formatTripType(dto.trip_type) },
      ];

    case 'holiday_packages':
    case 'holiday_package':
    case 'holidays':
    case 'holiday':
      return [
        bookedOn,
        {
          label: 'Travel dates',
          value: formatDateRange(dto.start_date, dto.end_date),
        },
        {
          label: 'Duration',
          value: formatTripType(dto.trip_type) || '—',
        },
      ];

    case 'visa':
    case 'visas':
    case 'evisa':
      return [
        { label: 'Applied on', value: formatDateTime(dto.created_at) },
        {
          label: 'Visa Type',
          value:
            (dto.service_subtype
              ? capitalize(dto.service_subtype.replace(/_/g, ' '))
              : undefined) ||
            formatTripType(dto.trip_type) ||
            'E-Visa',
        },
        {
          label: 'Visa Plan',
          value: formatTripType(dto.trip_type) || '—',
        },
      ];

    case 'insurance':
    case 'insurances':
    case 'travel_insurance':
      return [
        bookedOn,
        { label: 'Start Date', value: formatDate(dto.start_date) },
        { label: 'End Date', value: formatDate(dto.end_date) },
        {
          label: 'Insurance Type',
          value:
            (dto.service_subtype
              ? capitalize(dto.service_subtype.replace(/_/g, ' '))
              : undefined) ||
            formatTripType(dto.trip_type) ||
            '—',
        },
      ];

    default:
      return [
        bookedOn,
        { label: 'Start Date', value: formatDate(dto.start_date) },
        { label: 'End Date', value: formatDate(dto.end_date) },
      ];
  }
}

function mapNotice(dto: BookingDto): string | undefined {
  if (getStatusKey(dto.status) !== 'pending' || !dto.policy) {
    return undefined;
  }

  if (dto.policy.is_in_policy) {
    return 'In Policy: Your booking request is pending from your manager';
  }

  if (dto.policy.out_of_policy_reasons?.length > 0) {
    return `Out of Policy: ${dto.policy.out_of_policy_reasons.join(', ')}`;
  }

  return undefined;
}

function formatTravelers(
  travelers: BookingDto['travelers'],
): string | undefined {
  if (!travelers?.length) {
    return undefined;
  }

  if (travelers.length === 1) {
    return travelers[0].name;
  }

  return `${travelers[0].name} +${travelers.length - 1}`;
}

function readListBookedBy(dto: BookingDto): unknown {
  const record = dto as BookingDto & Record<string, unknown>;
  if (record.booked_by != null) {
    return record.booked_by;
  }
  if (record['bookedBy'] != null) {
    return record['bookedBy'];
  }

  const nested = record['booking'];
  if (nested && typeof nested === 'object' && !Array.isArray(nested)) {
    const booking = nested as Record<string, unknown>;
    return booking['booked_by'] ?? booking['bookedBy'];
  }

  return undefined;
}

function formatBookedBy(
  bookedBy: unknown,
  travelerName?: string,
): string | undefined {
  const bookedByName = resolveListBookedByName(bookedBy);
  if (!bookedByName) {
    return undefined;
  }

  if (isTmcBooker(bookedBy)) {
    return bookedByName;
  }

  if (isEmployeeBooker(bookedBy)) {
    return undefined;
  }

  // Some services send booked_by as a string or without type/role.
  if (!travelerName || !namesMatch(bookedByName, travelerName)) {
    return bookedByName;
  }

  return undefined;
}

function resolveListBookedByName(bookedBy: unknown): string | undefined {
  if (typeof bookedBy === 'string') {
    return bookedBy.trim() || undefined;
  }
  if (!bookedBy || typeof bookedBy !== 'object' || Array.isArray(bookedBy)) {
    return undefined;
  }

  const record = bookedBy as Record<string, unknown>;
  const candidates = [
    record['name'],
    record['full_name'],
    record['display_name'],
    record['email'],
  ];
  for (const candidate of candidates) {
    if (typeof candidate === 'string' && candidate.trim()) {
      return candidate.trim();
    }
  }

  const first = typeof record['first_name'] === 'string' ? record['first_name'].trim() : '';
  const last = typeof record['last_name'] === 'string' ? record['last_name'].trim() : '';
  return [first, last].filter(Boolean).join(' ') || undefined;
}

function isTmcBooker(bookedBy: unknown): boolean {
  return readBookerKinds(bookedBy).some((kind) => kind.includes('tmc'));
}

function isEmployeeBooker(bookedBy: unknown): boolean {
  return readBookerKinds(bookedBy).some((kind) => kind === 'employee');
}

function readBookerKinds(bookedBy: unknown): string[] {
  if (!bookedBy || typeof bookedBy !== 'object' || Array.isArray(bookedBy)) {
    return [];
  }

  const record = bookedBy as Record<string, unknown>;
  return [record['type'], record['role'], record['user_type']]
    .filter((value): value is string => typeof value === 'string' && !!value.trim())
    .map((value) => value.trim().toLowerCase());
}

function namesMatch(left: string, right: string): boolean {
  return left.trim().toLowerCase() === right.trim().toLowerCase();
}

function formatPrice(amount: number, currency: string): string {
  return `${currency} ${amount.toLocaleString('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`;
}

function formatLocation(code: string): string {
  return code.includes('(') ? code : `(${code})`;
}

function formatDate(value: string | null | undefined): string {
  if (!value) {
    return '—';
  }

  return formatParsedDate(parseApiDate(value));
}

function formatDateTime(value: string): string {
  const parsed = parseApiDate(value);
  if (!parsed) {
    return value;
  }

  return formatParsedDate(parsed);
}

function formatDateRange(start: string, end: string | null): string {
  const startLabel = formatDate(start);
  const endLabel = end ? formatDate(end) : '—';
  return `${startLabel} - ${endLabel}`;
}

function formatTimeRange(
  startTime: string,
  endTime: string,
  segment?: BookingSegmentDto,
): string {
  const start = segment?.departure_time || startTime;
  const end = segment?.arrival_time || endTime;

  if (!start && !end) {
    return '—';
  }

  if (start && end) {
    return `${start} - ${end}`;
  }

  return start || end;
}

function formatTripType(tripType: string | null): string {
  if (!tripType) {
    return '—';
  }

  return capitalize(tripType.replace(/_/g, ' '));
}

function parseApiDate(value: string): Date | null {
  const normalized = value.includes('T') ? value : value.replace(' ', 'T');
  const parsed = new Date(normalized);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function formatParsedDate(date: Date | null): string {
  if (!date) {
    return '—';
  }

  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function capitalize(value: string): string {
  if (!value) {
    return value;
  }

  return value.charAt(0).toUpperCase() + value.slice(1);
}

function getStatusKey(status: string | null | undefined): string {
  return (status ?? '').toLowerCase();
}
