import { AbstractControl, ValidationErrors } from '@angular/forms';

export function travelerIdsRequiredValidator(
  control: AbstractControl<unknown>,
): ValidationErrors | null {
  return Array.isArray(control.value) && control.value.length > 0
    ? null
    : { required: true };
}
