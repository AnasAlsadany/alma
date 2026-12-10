import { DestroyRef } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AbstractControl } from '@angular/forms';

import { BookingStateService } from '../../pages/flight-bookings/services/state/booking.state';

export function clearBookingForControl(
  control: AbstractControl | null | undefined,
): void {
  if (!control) {
    return;
  }

  control.setValue([]);
  control.markAsPristine();
  control.updateValueAndValidity({ emitEvent: false });
}

export function subscribeClearBookingForOnCorporateChange(
  bookingState: BookingStateService,
  destroyRef: DestroyRef,
  getControl: () => AbstractControl | null | undefined,
): void {
  bookingState.corporateChanged$
    .pipe(takeUntilDestroyed(destroyRef))
    .subscribe(() => clearBookingForControl(getControl()));
}
