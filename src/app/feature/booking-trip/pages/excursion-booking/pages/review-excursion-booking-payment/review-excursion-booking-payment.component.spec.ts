import { signal } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Subject } from 'rxjs';
import { finalize } from 'rxjs/operators';
import { ReviewExcursionBookingPaymentComponent } from './review-excursion-booking-payment.component';

/**
 * Focused duplicate-submission tests. Avoids full TestBed UI compile by
 * exercising the component instance with a store-shaped stub.
 */
describe('ReviewExcursionBookingPaymentComponent – duplicate booking prevention', () => {
  let component: ReviewExcursionBookingPaymentComponent;
  let bookingLoading: ReturnType<typeof signal<boolean>>;
  let createBookingSpy: jasmine.Spy;
  let openBookingModalSpy: jasmine.Spy;
  let openApprovalModalSpy: jasmine.Spy;
  let inFlight$: Subject<Record<string, unknown>>;

  function createValidBillingForm(): FormGroup {
    return new FormGroup({
      company: new FormControl('Alma', Validators.required),
    });
  }

  function setup(options?: {
    bookingFor?: 'business' | 'personal';
    useAmazonPay?: boolean;
    approvalRequired?: boolean;
  }): void {
    bookingLoading = signal(false);
    inFlight$ = new Subject<Record<string, unknown>>();
    createBookingSpy = jasmine.createSpy('createBooking').and.callFake(() => {
      // Mirror store: flip loading synchronously when a real request starts.
      bookingLoading.set(true);
      return inFlight$.asObservable().pipe(
        finalize(() => bookingLoading.set(false)),
      );
    });
    openBookingModalSpy = jasmine.createSpy('openBookingModal');
    openApprovalModalSpy = jasmine.createSpy('openApprovalModal');

    component = Object.create(
      ReviewExcursionBookingPaymentComponent.prototype,
    ) as ReviewExcursionBookingPaymentComponent;

    Object.assign(component, {
      bookingStore: {
        bookingLoading: bookingLoading.asReadonly(),
        createBooking: createBookingSpy,
        context: signal({
          bookingFor: options?.bookingFor ?? 'business',
        }),
        details: signal(null),
        movieFareLoading: signal(false),
        error: signal(null),
        movieFareError: signal(null),
        hydrateForActivity: jasmine.createSpy('hydrateForActivity'),
        loadDetails: jasmine.createSpy('loadDetails'),
        loadFarePreview: jasmine.createSpy('loadFarePreview'),
        loadMovieFarePreview: jasmine.createSpy('loadMovieFarePreview'),
      },
      bookingService: {
        isApprovalRequired: signal(options?.approvalRequired ?? false),
        reviewExcursionData: signal({ name: 'Desert Safari' }),
        bookingDetails: signal([]),
        baseFare: signal({}),
        baseFareParams: signal({}),
        otherServices: signal([]),
        discounts: signal({ percentage: 0, amount: 0 }),
        totalCost: signal(0),
        currency: signal('SAR'),
        setStep: jasmine.createSpy('setStep'),
        openBookingModal: openBookingModalSpy,
        openApprovalModal: openApprovalModalSpy,
        closeApprovalModal: jasmine.createSpy('closeApprovalModal'),
        ensureMovieFare: jasmine.createSpy('ensureMovieFare'),
      },
      toastService: {
        error: jasmine.createSpy('toastError'),
      },
      paymentOptions: {
        useAmazonPay: options?.useAmazonPay ?? false,
      },
      billingFormComp: {
        form: createValidBillingForm(),
      },
      pendingAmazonPayUrl: signal<string | null>(null),
      travelers: signal([]),
    });
  }

  it('allows the first valid submission to proceed', () => {
    setup();

    component.onBook();

    expect(createBookingSpy).toHaveBeenCalledTimes(1);
    expect(createBookingSpy).toHaveBeenCalledWith({
      bookingStatus: undefined,
      paymentMethod: 'wallet',
    });
    expect(bookingLoading()).toBeTrue();

    inFlight$.next({ booking_id: 42 });
    inFlight$.complete();

    expect(bookingLoading()).toBeFalse();
    expect(openBookingModalSpy).toHaveBeenCalled();
  });

  it('does not submit again via onBook while bookingLoading is true', () => {
    setup();
    bookingLoading.set(true);

    component.onBook();

    expect(createBookingSpy).not.toHaveBeenCalled();
  });

  it('blocks rapid repeated submissions from producing duplicate createBooking calls', () => {
    setup();

    component.onBook();
    component.onBook();
    component.onFareAction('book');

    expect(createBookingSpy).toHaveBeenCalledTimes(1);

    inFlight$.next({ booking_id: 7 });
    inFlight$.complete();
    expect(bookingLoading()).toBeFalse();
  });

  it('preserves wallet vs amazon payment_method selection', () => {
    setup({ bookingFor: 'personal', useAmazonPay: true });

    component.onBook();

    expect(createBookingSpy).toHaveBeenCalledWith({
      bookingStatus: undefined,
      paymentMethod: 'amazon',
    });

    inFlight$.next({
      booking_id: 9,
      amazon_pay: { redirect_url: 'https://pay.example/redirect' },
    });
    inFlight$.complete();

    expect(component.pendingAmazonPayUrl()).toBe(
      'https://pay.example/redirect',
    );
  });

  it('preserves hold and approval entry points without duplicate submits', () => {
    setup();

    component.onFareAction('processing_hold');
    component.onFareAction('processing_hold');

    expect(createBookingSpy).toHaveBeenCalledTimes(1);
    expect(createBookingSpy).toHaveBeenCalledWith({
      bookingStatus: 'hold',
      paymentMethod: undefined,
    });

    inFlight$.next({ booking_id: 11 });
    inFlight$.complete();
    expect(bookingLoading()).toBeFalse();

    setup({ approvalRequired: true });
    component.onFareAction('submit_approval');
    expect(createBookingSpy).toHaveBeenCalledTimes(1);
    expect(createBookingSpy).toHaveBeenCalledWith({
      bookingStatus: undefined,
      paymentMethod: 'wallet',
    });

    inFlight$.next({ booking_id: 12 });
    inFlight$.complete();
    expect(openApprovalModalSpy).toHaveBeenCalled();
  });

  it('resets loading after a failed booking response', () => {
    setup();

    component.onBook();
    expect(bookingLoading()).toBeTrue();

    // Store maps HTTP errors to of(null); loading still clears in finalize.
    inFlight$.next(null as unknown as Record<string, unknown>);
    inFlight$.complete();

    expect(bookingLoading()).toBeFalse();
    expect(openBookingModalSpy).not.toHaveBeenCalled();
  });
});
