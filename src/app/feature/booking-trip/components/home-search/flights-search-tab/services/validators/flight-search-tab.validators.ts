import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import { toTravelerIdNumbers } from '../../../../../pages/trains-booking/utils/helpers/train-format.util';

export function bookingForTravelersRequired(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null =>
    toTravelerIdNumbers(control.value).length ? null : { required: true };
}
