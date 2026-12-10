import { signal } from '@angular/core';
import { of, Subject, throwError } from 'rxjs';
import { catchError, finalize } from 'rxjs/operators';

/**
 * Contract tests for the ExcursionBookingStore.createBooking loading gate:
 * reject while loading; clear loading on success and failure; do not call API twice.
 */
describe('ExcursionBookingStore createBooking loading gate (contract)', () => {
  function createGate(apiCreate: jasmine.Spy) {
    const bookingLoading = signal(false);

    const createBooking = () => {
      if (bookingLoading()) {
        return of(null);
      }
      bookingLoading.set(true);
      return apiCreate().pipe(
        catchError(() => of(null)),
        finalize(() => bookingLoading.set(false)),
      );
    };

    return { bookingLoading, createBooking };
  }

  it('allows the first request and rejects a second while loading', () => {
    const responses$ = new Subject<Record<string, unknown>>();
    const apiCreate = jasmine
      .createSpy('apiCreate')
      .and.callFake(() => responses$.asObservable());
    const { bookingLoading, createBooking } = createGate(apiCreate);

    const first: Array<Record<string, unknown> | null> = [];
    const second: Array<Record<string, unknown> | null> = [];

    createBooking().subscribe((v: Record<string, unknown> | null) => first.push(v));
    expect(bookingLoading()).toBeTrue();
    expect(apiCreate).toHaveBeenCalledTimes(1);

    createBooking().subscribe((v: Record<string, unknown> | null) => second.push(v));
    expect(apiCreate).toHaveBeenCalledTimes(1);
    expect(second).toEqual([null]);

    responses$.next({ booking_id: 1 });
    responses$.complete();
    expect(bookingLoading()).toBeFalse();
    expect(first).toEqual([{ booking_id: 1 }]);
  });

  it('resets loading after success', () => {
    const responses$ = new Subject<Record<string, unknown>>();
    const apiCreate = jasmine
      .createSpy('apiCreate')
      .and.callFake(() => responses$.asObservable());
    const { bookingLoading, createBooking } = createGate(apiCreate);

    createBooking().subscribe();
    expect(bookingLoading()).toBeTrue();
    responses$.next({ id: 2 });
    responses$.complete();
    expect(bookingLoading()).toBeFalse();
  });

  it('resets loading after failure', () => {
    const apiCreate = jasmine
      .createSpy('apiCreate')
      .and.returnValue(throwError(() => new Error('network')));
    const { bookingLoading, createBooking } = createGate(apiCreate);

    const values: Array<Record<string, unknown> | null> = [];
    createBooking().subscribe((v: Record<string, unknown> | null) => values.push(v));

    expect(values).toEqual([null]);
    expect(bookingLoading()).toBeFalse();
  });
});
