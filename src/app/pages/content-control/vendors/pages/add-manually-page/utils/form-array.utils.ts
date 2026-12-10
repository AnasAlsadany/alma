import { FormArray, AbstractControl } from '@angular/forms';

/** Removes every item from a FormArray without emitting value change events. */
export function clearFormArray<T extends AbstractControl>(arr: FormArray<T>): void {
  while (arr.length > 0) {
    arr.removeAt(0, { emitEvent: false });
  }
}

/** Replaces the contents of a FormArray with new controls. */
export function resetFormArray<T extends AbstractControl>(
  arr: FormArray<T>,
  controls: T[]
): void {
  clearFormArray(arr);
  controls.forEach((ctrl) => arr.push(ctrl, { emitEvent: false }));
  arr.updateValueAndValidity();
}
