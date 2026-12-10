import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import type { OfflineFlightSegment, OfflineFlightTripType } from '../services/models/offline-bookings.model';

const SEGMENT_ROUTE_FIELDS = [
  'flight_number',
  'from_airport_id',
  'to_airport_id',
  'from_location',
  'to_location',
  'departure_date',
  'arrival_date',
  'departure_time',
  'arrival_time',
  'stops',
  'duration_minutes',
] as const;

export function isSegmentedFlightTrip(tripType: unknown): boolean {
  return tripType === 'round_trip' || tripType === 'multi_city';
}

export function createFlightSegmentFormGroup(
  fb: FormBuilder,
  initial?: Partial<OfflineFlightSegment>,
): FormGroup {
  return fb.group({
    segment_order: [initial?.segment_order ?? null],
    flight_number: [initial?.flight_number ?? ''],
    airline_code: [initial?.airline_code ?? ''],
    operating_airline_code: [initial?.operating_airline_code ?? ''],
    from_airport_id: [initial?.from_airport_id ?? null],
    to_airport_id: [initial?.to_airport_id ?? null],
    from_location: [initial?.from_location ?? ''],
    to_location: [initial?.to_location ?? ''],
    departure_date: [initial?.departure_date ?? '', Validators.required],
    arrival_date: [initial?.arrival_date ?? ''],
    departure_time: [initial?.departure_time ?? ''],
    arrival_time: [initial?.arrival_time ?? ''],
    departure_terminal: [initial?.departure_terminal ?? ''],
    arrival_terminal: [initial?.arrival_terminal ?? ''],
    stops: [initial?.stops ?? null],
    duration_minutes: [initial?.duration_minutes ?? null],
    cabin_class: [initial?.cabin_class ?? ''],
    fare_class: [initial?.fare_class ?? ''],
    craft: [initial?.craft ?? ''],
    checkin_baggage: [initial?.checkin_baggage ?? ''],
    cabin_baggage: [initial?.cabin_baggage ?? ''],
    seat: [initial?.seat ?? ''],
  });
}

export function getFlightSegmentsArray(detailsForm: FormGroup): FormArray {
  return detailsForm.get('segments') as FormArray;
}

export function clearFlightSegments(detailsForm: FormGroup): void {
  const segments = getFlightSegmentsArray(detailsForm);
  while (segments.length > 0) {
    segments.removeAt(0);
  }
}

export function setFlightSegments(
  fb: FormBuilder,
  detailsForm: FormGroup,
  items: OfflineFlightSegment[],
): void {
  clearFlightSegments(detailsForm);
  const segments = getFlightSegmentsArray(detailsForm);
  for (const item of items) {
    segments.push(createFlightSegmentFormGroup(fb, item));
  }
}

export function ensureFlightSegmentCount(
  fb: FormBuilder,
  detailsForm: FormGroup,
  count: number,
): void {
  const segments = getFlightSegmentsArray(detailsForm);
  while (segments.length < count) {
    segments.push(createFlightSegmentFormGroup(fb));
  }
  while (segments.length > count) {
    segments.removeAt(segments.length - 1);
  }
}

export function updateFlightTripTypeValidators(detailsForm: FormGroup): void {
  const tripType = detailsForm.get('trip_type')?.value as OfflineFlightTripType | '';
  const segmented = isSegmentedFlightTrip(tripType);

  const flightNumber = detailsForm.get('flight_number');
  const departureDate = detailsForm.get('departure_date');
  if (flightNumber && departureDate) {
    if (segmented) {
      flightNumber.clearValidators();
      departureDate.clearValidators();
    } else {
      flightNumber.setValidators(Validators.required);
      departureDate.setValidators(Validators.required);
    }
    flightNumber.updateValueAndValidity({ emitEvent: false });
    departureDate.updateValueAndValidity({ emitEvent: false });
  }

  const segments = getFlightSegmentsArray(detailsForm);
  for (let i = 0; i < segments.length; i++) {
    const leg = segments.at(i) as FormGroup;
    const legDeparture = leg.get('departure_date');
    if (!legDeparture) continue;
    if (segmented) {
      legDeparture.setValidators(Validators.required);
    } else {
      legDeparture.clearValidators();
    }
    legDeparture.updateValueAndValidity({ emitEvent: false });
  }

  if (segmented && segments.length < 2) {
    segments.setErrors({ minSegments: true });
  } else {
    segments.setErrors(null);
  }
}

function stripEmptySegment(segment: Record<string, unknown>): Record<string, unknown> {
  const result: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(segment)) {
    if (value === null || value === undefined || value === '') {
      continue;
    }
    result[key] = value;
  }
  return result;
}

export function normalizeFlightDetailsPayload(
  details: Record<string, unknown>,
): Record<string, unknown> {
  const tripType = details['trip_type'];
  const rawSegments = Array.isArray(details['segments']) ? details['segments'] : [];
  const segments = rawSegments
    .map((segment, index) => {
      const cleaned = stripEmptySegment(segment as Record<string, unknown>);
      if (!cleaned['departure_date']) {
        return null;
      }
      return {
        ...cleaned,
        segment_order: cleaned['segment_order'] ?? index + 1,
      } as Record<string, unknown>;
    })
    .filter((segment): segment is Record<string, unknown> => segment !== null);

  const result: Record<string, unknown> = { ...details };

  if (isSegmentedFlightTrip(tripType) && segments.length > 0) {
    for (const field of SEGMENT_ROUTE_FIELDS) {
      delete result[field];
    }
    result['segments'] = segments;
  } else {
    delete result['segments'];
  }

  return result;
}
