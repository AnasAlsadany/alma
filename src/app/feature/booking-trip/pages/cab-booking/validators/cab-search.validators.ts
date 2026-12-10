import { AbstractControl, ValidationErrors } from '@angular/forms';

/**
 * Validates that dropoff date is strictly after pickup date.
 * Attach to the parent FormGroup that contains `departureDate` and `returnDate`.
 */
export function returnAfterDepartureValidator(
  control: AbstractControl,
): ValidationErrors | null {
  const departure = control.get('departureDate')?.value;
  const returnDate = control.get('returnDate')?.value;

  if (!departure || !returnDate) return null;

  const d = new Date(departure);
  const r = new Date(returnDate);

  if (isNaN(d.getTime()) || isNaN(r.getTime())) return null;

  return r > d ? null : { returnBeforeDeparture: true };
}
