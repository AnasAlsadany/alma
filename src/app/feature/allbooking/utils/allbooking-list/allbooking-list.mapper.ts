import type {
  AllBookingApiItem,
  AllBookingApiTraveler,
  AllBookingTableRow,
} from '../../models/allbooking-list.models';

/** Maps API `service_type` to the table `service` column value. */
export function mapServiceTypeForTable(serviceType: string): string {
  const normalized = serviceType.trim().toLowerCase();

  if (normalized === 'hotels' || normalized === 'hotel') {
    return 'hotel';
  }
  if (normalized === 'cabs' || normalized === 'cab') {
    return 'cab';
  }
  if (
    normalized === 'esim' ||
    normalized === 'esims' ||
    normalized === 'e_sim' ||
    normalized === 'e-sim'
  ) {
    return 'esim';
  }
  if (
    normalized === 'holiday_packages' ||
    normalized === 'holiday_package' ||
    normalized === 'holidays'
  ) {
    return 'holiday';
  }
  if (normalized === 'visas' || normalized === 'evisa') {
    return 'visa';
  }
  if (normalized === 'insurances' || normalized === 'travel_insurance') {
    return 'insurance';
  }
  if (normalized === 'excursions' || normalized === 'activity') {
    return 'excursion';
  }
  return serviceType;
}

function formatBusinessTypeLabel(value: string | null | undefined): string {
  if (!value) {
    return '';
  }
  return value
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

/** Formats API `status` for the bookings table without remapping values. */
export function formatBookingListStatusDisplay(status: string): string {
  const normalized = status?.trim().toLowerCase() ?? '';
  if (!normalized) {
    return '';
  }

  return normalized
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

/** @deprecated Use formatBookingListStatusDisplay for list rows. */
export const formatBookingStatusLabel = formatBookingListStatusDisplay;

export function mapTravelersToRowFields(
  travelers: readonly AllBookingApiTraveler[] | undefined,
  fallbackName: string | null | undefined,
): Pick<
  AllBookingTableRow,
  'traveler_name' | 'travelers_extra_count' | 'travelers_tooltip'
> {
  const names =
    travelers && travelers.length > 0
      ? travelers
          .map((traveler) => traveler.name?.trim())
          .filter((name): name is string => Boolean(name))
      : fallbackName?.trim()
        ? [fallbackName.trim()]
        : [];

  const extraCount = Math.max(0, names.length - 1);

  return {
    traveler_name: names[0] ?? '',
    travelers_extra_count: extraCount,
    travelers_tooltip: names.join(', '),
  };
}

export function mapApiBookingToTableRow(item: AllBookingApiItem): AllBookingTableRow {
  const travelerFields = mapTravelersToRowFields(
    item.travelers,
    item.traveler_name,
  );

  return {
    trip_id: item.trip_id,
    service_type: item.service_type,
    booking_type: formatBusinessTypeLabel(item.business_type),
    corporate_name: item.corporate_name?.trim() ?? '',
    ...travelerFields,
    trip_name: item.title,
    start_date: item.start_date,
    end_date: item.end_date ?? '',
    service: mapServiceTypeForTable(item.service_type),
    raw_status: item.status.trim().toLowerCase(),
    status: formatBookingListStatusDisplay(item.status),
  };
}
