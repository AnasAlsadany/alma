import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import type { OfflineTrainSegment, OfflineTrainTripType } from '../services/models/offline-bookings.model';

const SEGMENT_ROUTE_FIELDS = [
  'train_number',
  'from_station_id',
  'to_station_id',
  'from_location',
  'to_location',
  'departure_date',
  'arrival_date',
  'departure_time',
  'arrival_time',
  'coach',
  'seat',
  'duration_minutes',
] as const;

export function isSegmentedTrainTrip(tripType: unknown): boolean {
  return tripType === 'round_trip' || tripType === 'multi_city';
}

export function createTrainSegmentFormGroup(
  fb: FormBuilder,
  initial?: Partial<OfflineTrainSegment>,
): FormGroup {
  return fb.group({
    segment_order: [initial?.segment_order ?? null],
    train_number: [initial?.train_number ?? ''],
    operator_code: [initial?.operator_code ?? ''],
    from_station_id: [initial?.from_station_id ?? null],
    to_station_id: [initial?.to_station_id ?? null],
    from_location: [initial?.from_location ?? ''],
    to_location: [initial?.to_location ?? ''],
    departure_date: [initial?.departure_date ?? '', Validators.required],
    arrival_date: [initial?.arrival_date ?? ''],
    departure_time: [initial?.departure_time ?? ''],
    arrival_time: [initial?.arrival_time ?? ''],
    travel_class: [initial?.travel_class ?? ''],
    coach: [initial?.coach ?? ''],
    seat: [initial?.seat ?? ''],
    duration_minutes: [initial?.duration_minutes ?? null],
  });
}

export function getTrainSegmentsArray(detailsForm: FormGroup): FormArray {
  return detailsForm.get('segments') as FormArray;
}

export function clearTrainSegments(detailsForm: FormGroup): void {
  const segments = getTrainSegmentsArray(detailsForm);
  while (segments.length > 0) {
    segments.removeAt(0);
  }
}

export function setTrainSegments(
  fb: FormBuilder,
  detailsForm: FormGroup,
  items: OfflineTrainSegment[],
): void {
  clearTrainSegments(detailsForm);
  const segments = getTrainSegmentsArray(detailsForm);
  for (const item of items) {
    segments.push(createTrainSegmentFormGroup(fb, item));
  }
}

export function ensureTrainSegmentCount(
  fb: FormBuilder,
  detailsForm: FormGroup,
  count: number,
): void {
  const segments = getTrainSegmentsArray(detailsForm);
  while (segments.length < count) {
    segments.push(createTrainSegmentFormGroup(fb));
  }
  while (segments.length > count) {
    segments.removeAt(segments.length - 1);
  }
}

export function updateTrainTripTypeValidators(detailsForm: FormGroup): void {
  const tripType = detailsForm.get('trip_type')?.value as OfflineTrainTripType | '';
  const segmented = isSegmentedTrainTrip(tripType);

  const trainNumber = detailsForm.get('train_number');
  const departureDate = detailsForm.get('departure_date');
  if (trainNumber && departureDate) {
    if (segmented) {
      trainNumber.clearValidators();
      departureDate.clearValidators();
    } else {
      trainNumber.setValidators(Validators.required);
      departureDate.setValidators(Validators.required);
    }
    trainNumber.updateValueAndValidity({ emitEvent: false });
    departureDate.updateValueAndValidity({ emitEvent: false });
  }

  const segments = getTrainSegmentsArray(detailsForm);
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

export function normalizeTrainDetailsPayload(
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

  if (isSegmentedTrainTrip(tripType) && segments.length > 0) {
    for (const field of SEGMENT_ROUTE_FIELDS) {
      delete result[field];
    }
    result['segments'] = segments;
  } else {
    delete result['segments'];
  }

  return result;
}
