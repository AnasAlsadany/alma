import { FormArray, FormGroup } from '@angular/forms';

export interface FlightSearchValidationContext {
  readonly submitted: boolean;
  readonly form: FormGroup;
  readonly segments: FormArray;
}

export function collectFlightSearchValidationErrors(
  ctx: FlightSearchValidationContext,
): string[] {
  if (!ctx.submitted) {
    return [];
  }

  const errors: string[] = [];
  const searchType = ctx.form.get('search_type')?.value;

  if (searchType === 'multi_city') {
    ctx.segments.controls.forEach((control, index) => {
      const segment = control as FormGroup;
      const leg = index + 1;
      if (segment.get('from_city_id')?.invalid) {
        errors.push(`City ${leg}: From is required`);
      }
      if (segment.get('to_city_id')?.invalid) {
        errors.push(`City ${leg}: To is required`);
      }
      if (segment.get('departure_date')?.invalid) {
        errors.push(`City ${leg}: Departure date is required`);
      }
    });
  } else {
    if (ctx.form.get('from_city_id')?.invalid) {
      errors.push('From city is required');
    }
    if (ctx.form.get('to_city_id')?.invalid) {
      errors.push('To city is required');
    }
    if (ctx.form.get('departure_date')?.invalid) {
      errors.push('Departure date is required');
    }
    if (ctx.form.get('travelers')?.invalid) {
      errors.push('Travelers is required');
    }
  }

  if (ctx.form.get('class')?.invalid) {
    errors.push('Class is required');
  }
  if (ctx.form.get('booking_for')?.invalid) {
    errors.push('Booking for is required');
  }

  return errors;
}
