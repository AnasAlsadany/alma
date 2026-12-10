import { FormArray, FormGroup, Validators } from '@angular/forms';

const MAIN_ROUTE_FIELDS = ['from_city_id', 'to_city_id', 'departure_date'] as const;
const SEGMENT_FIELDS = ['from_city_id', 'to_city_id', 'departure_date'] as const;

export function syncFlightSearchValidatorsForTripType(
  form: FormGroup,
  segments: FormArray,
  searchType: string | null | undefined,
): void {
  const isMultiCity = searchType === 'multi_city';
  setMainRouteValidatorsRequired(form, !isMultiCity);
  setSegmentValidatorsRequired(segments, isMultiCity);
}

function setMainRouteValidatorsRequired(form: FormGroup, required: boolean): void {
  for (const name of MAIN_ROUTE_FIELDS) {
    const control = form.get(name);
    if (!control) {
      continue;
    }
    if (required) {
      control.setValidators(Validators.required);
    } else {
      control.clearValidators();
    }
    control.updateValueAndValidity({ emitEvent: false });
  }
}

function setSegmentValidatorsRequired(segments: FormArray, required: boolean): void {
  for (const segmentControl of segments.controls) {
    const segment = segmentControl as FormGroup;
    for (const name of SEGMENT_FIELDS) {
      const control = segment.get(name);
      if (!control) {
        continue;
      }
      if (required) {
        control.setValidators(Validators.required);
      } else {
        control.clearValidators();
      }
      control.updateValueAndValidity({ emitEvent: false });
    }
  }
}
