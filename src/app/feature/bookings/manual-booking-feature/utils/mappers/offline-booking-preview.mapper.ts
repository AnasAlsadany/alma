import type {
  ManualBookingWizardState,
  OfflineServiceType,
  TravelerBillingDisplay,
} from '../../services/models/offline-bookings.model';

export interface PreviewDetailRow {
  key: string;
  label: string;
  value: string;
}

export interface PreviewTripData {
  corporate: string;
  travelerNames: string;
  bookingType: string;
  serviceType: string;
  paymentMode: string;
  sourceLabel: string;
  billingEntity: string;
  costCenter: string;
  travelerBilling: TravelerBillingDisplay[];
  reasonForTravel: string;
  travelRemarks: string;
  billToClient: boolean;
  fareRows: PreviewDetailRow[];
  serviceDetails: PreviewDetailRow[];
  totalFare: string;
}

const SERVICE_LABELS: Record<OfflineServiceType, string> = {
  flight: 'FLIGHT',
  hotel: 'HOTEL',
  train: 'TRAIN',
  cab: 'CAB',
  cruise: 'CRUISE',
  holiday_package: 'HOLIDAY_PACKAGE',
  excursion: 'EXCURSION',
  visa: 'VISA',
  insurance: 'INSURANCE',
};

const DETAIL_LABELS: Record<string, string> = {
  flight_number: 'FLIGHT_NUMBER',
  departure_date: 'DEPARTURE_DATE',
  pnr: 'PNR_NUMBER',
  airline_code: 'AIRLINE_CODE',
  trip_type: 'FLIGHT_TRIP_TYPE',
  trip_name: 'TRIP_NAME',
  cabin_class: 'FARE_CLASS',
  fare_class: 'FARE_CLASS_CODE',
  fare_type: 'FARE_TYPE',
  from_location: 'FROM_LOCATION',
  to_location: 'TO_LOCATION',
  check_in_date: 'CHECK_IN_DATE',
  check_out_date: 'CHECK_OUT_DATE',
  rooms_count: 'ROOMS_COUNT',
  hotel_name: 'HOTEL_NAME',
  confirmation_number: 'CONFIRMATION_NUMBER',
  train_number: 'TRAIN_NUMBER',
  travel_class: 'FARE_CLASS',
  subtype: 'SERVICE_TYPE',
  pickup_date: 'PICKUP_DATE',
  departure_datetime: 'DEPARTURE_DATE',
  arrival_datetime: 'ARRIVAL_DATE',
  nights: 'NIGHTS',
  cabin_category: 'CABIN_CATEGORY',
  duration_minutes: 'DURATION',
  seat: 'SEAT',
  is_round_trip: 'ROUND_TRIP',
  excursion_type: 'EXCURSION_TYPE',
  activity_date: 'ACTIVITY_DATE',
  location_id: 'LOCATION',
  category_id: 'CATEGORY',
  category_name: 'CATEGORY_NAME',
  activity_id: 'ACTIVITY',
  activity_name: 'ACTIVITY_NAME',
  package_id: 'PACKAGE',
  package_name: 'PACKAGE_NAME',
  time: 'TIME',
  start_time: 'START_TIME',
  movie_showtime_id: 'SHOWTIME',
  cinema_name: 'CINEMA_NAME',
  seat_ids: 'SEATS',
  seat_labels: 'SEAT_LABELS',
  meals: 'FNB',
  adults: 'ADULTS',
  children: 'CHILDREN',
  infants: 'INFANTS',
  special_requests: 'SPECIAL_REQUESTS',
  holiday_package_id: 'HOLIDAY_PACKAGE',
  package_type: 'PACKAGE_TYPE',
  duration: 'DURATION',
  destination_id: 'DESTINATION',
  visa_plan_id: 'VISA_PLAN',
  visa_type: 'VISA_TYPE',
  entry_type: 'ENTRY_TYPE',
  return_date: 'RETURN_DATE',
  plan_id: 'INSURANCE_PLAN',
  start_date: 'START_DATE',
  end_date: 'END_DATE',
};

const SEGMENT_FIELD_LABELS: Record<string, string> = {
  flight_number: 'FLIGHT_NUMBER',
  airline_code: 'AIRLINE_CODE',
  train_number: 'TRAIN_NUMBER',
  operator_code: 'OPERATOR_CODE',
  from_station_id: 'FROM_LOCATION',
  to_station_id: 'TO_LOCATION',
  from_location: 'FROM_LOCATION',
  to_location: 'TO_LOCATION',
  departure_date: 'DEPARTURE_DATE',
  arrival_date: 'ARRIVAL_DATE',
  departure_time: 'DEPARTURE_TIME',
  arrival_time: 'ARRIVAL_TIME',
  travel_class: 'FARE_CLASS',
  coach: 'COACH',
  stops: 'STOPS',
  duration_minutes: 'DURATION',
  seat: 'SEAT',
};

const PREVIEW_SKIP_KEYS = new Set(['catalog_mode', 'meal_item_id', 'meal_qty']);

function formatDetailValue(key: string, value: unknown): string {
  if (key === 'meals' && Array.isArray(value)) {
    return value
      .map((meal) => {
        const item = meal as { item_id?: unknown; qty?: unknown };
        return item?.item_id != null ? `${item.item_id} × ${item.qty ?? 1}` : '';
      })
      .filter(Boolean)
      .join(', ');
  }
  if (Array.isArray(value)) {
    return value.map((item) => String(item)).filter(Boolean).join(', ');
  }
  return String(value);
}

function mapServiceDetails(details: Record<string, unknown>): PreviewDetailRow[] {
  const rows: PreviewDetailRow[] = [];

  for (const [key, value] of Object.entries(details)) {
    if (PREVIEW_SKIP_KEYS.has(key) || value === null || value === undefined || value === '') {
      continue;
    }

    if (key === 'segments' && Array.isArray(value)) {
      value.forEach((segment, index) => {
        if (!segment || typeof segment !== 'object') {
          return;
        }
        const leg = index + 1;
        for (const [segmentKey, segmentValue] of Object.entries(segment as Record<string, unknown>)) {
          if (segmentValue === null || segmentValue === undefined || segmentValue === '') {
            continue;
          }
          rows.push({
            key: `segments.${index}.${segmentKey}`,
            label: SEGMENT_FIELD_LABELS[segmentKey] ?? segmentKey.toUpperCase(),
            value: `Leg ${leg}: ${String(segmentValue)}`,
          });
        }
      });
      continue;
    }

    rows.push({
      key,
      label: DETAIL_LABELS[key] ?? key.toUpperCase(),
      value: formatDetailValue(key, value),
    });
  }

  return rows;
}

export function mapWizardStateToPreview(state: ManualBookingWizardState): PreviewTripData {
  const fare = state.fare;
  const fareRows: PreviewDetailRow[] = [
    { key: 'base_fare', label: 'BASE_FARE', value: formatAmount(fare.base_fare) },
    { key: 'tax', label: 'TAX', value: formatAmount(fare.tax) },
    { key: 'service_fee', label: 'SERVICE_FEE', value: formatAmount(fare.service_fee ?? 0) },
  ];

  if (fare.discount) {
    fareRows.push({ key: 'discount', label: 'DISCOUNT', value: formatAmount(fare.discount) });
  }
  if (fare.markup) {
    fareRows.push({ key: 'markup', label: 'MARK_UP', value: formatAmount(fare.markup) });
  }

  const serviceDetails = mapServiceDetails(state.details);

  return {
    corporate: state.corporateName,
    travelerNames: state.travelerLabels.join(', ') || '—',
    bookingType: state.bookingType.toUpperCase(),
    serviceType: SERVICE_LABELS[state.serviceType] ?? state.serviceType,
    paymentMode: state.paymentMode.toUpperCase(),
    sourceLabel: state.sourceLabel ?? state.manualSupplier?.name ?? '—',
    billingEntity: state.billingEntityLabel ?? '—',
    costCenter: state.costCenterLabel ?? '—',
    travelerBilling: state.travelerBilling ?? [],
    reasonForTravel: state.reasonForTravel || '—',
    travelRemarks: state.travelRemarks || '—',
    billToClient: state.billToClient,
    fareRows,
    serviceDetails,
    totalFare: formatAmount(fare.total_fare ?? 0),
  };
}

function formatAmount(value: number): string {
  return `SAR ${Number(value).toFixed(2)}`;
}

export function mapOfflineBookingErrorKey(apiKey: string): string {
  const rootMap: Record<string, string> = {
    corporate_id: 'corporateId',
    traveler_ids: 'travelerIds',
    payment_mode: 'paymentMode',
    service_type: 'serviceType',
    'fare.base_fare': 'baseFare',
    'fare.tax': 'tax',
    'fare.service_fee': 'serviceFee',
    'fare.discount': 'discount',
    'fare.markup': 'markup',
    'fare.total_fare': 'totalFare',
    'billing_entity.invoice_profile_id': 'invoiceProfileId',
    'billing_entity.cost_center_id': 'costCenterId',
    'billing_entity.reason_for_travel': 'reasonForTravel',
    'billing_entity.travel_remarks': 'travelRemarks',
    'billing_entity.bill_to_client': 'billToClient',
    source_id: 'sourceId',
    'supplier.name': 'supplierName',
    'supplier.code': 'supplierCode',
    'supplier.phone': 'phoneNumber',
    'supplier.email': 'email',
    'supplier.address': 'address',
  };

  if (rootMap[apiKey]) {
    return rootMap[apiKey];
  }

  if (apiKey.startsWith('details.')) {
    return apiKey.slice('details.'.length);
  }

  return apiKey;
}

export function mapOfflineBookingValidationErrors(
  errors: Record<string, string[]>,
): Record<string, string> {
  const mapped: Record<string, string> = {};
  for (const [key, messages] of Object.entries(errors)) {
    const msg = Array.isArray(messages) ? messages[0] : String(messages);
    mapped[mapOfflineBookingErrorKey(key)] = msg;
  }
  return mapped;
}
