import { ComponentFixture, TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';
import { TranslateModule } from '@ngx-translate/core';
import { EsimReviewBookingPaymentComponent } from './esim-review-booking-payment.component';
import { EsimPlanDetail, EsimProduct } from '../../../../shared/models/esim-catalog.model';
import { EsimBookingStateService } from '../../../../shared/state/esim-booking-state.service';
import { EsimBookingService } from '../../../../shared/services/esim-booking.service';
import { EsimCheckoutHydrationService } from '../../../../shared/services/esim-checkout-hydration.service';
import { EsimBookingsApiService } from '../../../../shared/api/esim-bookings-api.service';
import { BookingStateService } from '../../../../../../pages/flight-bookings/services/state/booking.state';
import { RoutingUtil } from 'src/app/feature/booking-trip/utils/routing.util';
import {
  BookingTripVisibilityService,
} from 'src/app/feature/booking-trip/shared/services/booking-trip-visibility.service';

describe('EsimReviewBookingPaymentComponent (EB-001/EB-003/EB-004)', () => {
  let fixture: ComponentFixture<EsimReviewBookingPaymentComponent>;
  let component: EsimReviewBookingPaymentComponent;
  let state: EsimBookingStateService;
  let hydration: {
    hydrate: jasmine.Spy;
    loadCheckoutContext: jasmine.Spy;
    loadPlanBilling: jasmine.Spy;
    resolveBookingFor: jasmine.Spy;
    isBusinessBooking: jasmine.Spy;
  };

  beforeEach(async () => {
    hydration = {
      hydrate: jasmine.createSpy('hydrate').and.returnValue(of('ready')),
      loadCheckoutContext: jasmine
        .createSpy('loadCheckoutContext')
        .and.returnValue(of(true)),
      loadPlanBilling: jasmine
        .createSpy('loadPlanBilling')
        .and.returnValue(of(true)),
      resolveBookingFor: jasmine
        .createSpy('resolveBookingFor')
        .and.returnValue('personal'),
      isBusinessBooking: jasmine
        .createSpy('isBusinessBooking')
        .and.returnValue(false),
    };

    await TestBed.configureTestingModule({
      imports: [EsimReviewBookingPaymentComponent, TranslateModule.forRoot()],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        EsimBookingStateService,
        EsimBookingService,
        { provide: EsimCheckoutHydrationService, useValue: hydration },
        {
          provide: EsimBookingsApiService,
          useValue: { createBooking: () => of({}) },
        },
        {
          provide: BookingStateService,
          useValue: {
            bookingType: signal('personal'),
            tripName: signal('France Trip'),
            corporateId: signal(null),
          },
        },
        {
          provide: BookingTripVisibilityService,
          useValue: {
            canShowPaymentOptions: signal(true),
            isPersonalBooking: signal(true),
            isBusinessBooking: signal(false),
            requiresPaymentValidation: signal(false),
            bookingType: signal('personal'),
          },
        },
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { paramMap: { get: () => '7' } } },
        },
        {
          provide: RoutingUtil,
          useValue: {
            navigate: jasmine.createSpy('navigate'),
            buildRoute: jasmine
              .createSpy('buildRoute')
              .and.callFake((path: string) => `/alma/booking-trip/${path}`),
          },
        },
      ],
    }).compileComponents();

    state = TestBed.inject(EsimBookingStateService);
    state.setSearchContext({
      booking_for: 'personal',
      travelers: [{ traveler_type: 'user', traveler_id: 10 }],
      destination_id: 1,
      trip_date: '2025-07-31',
    });
    state.setDestinations([
      {
        id: 1,
        location_id: 1,
        name: 'France',
        slug: 'france',
        iso2: 'FR',
        flag_url: null,
      },
    ]);

    fixture = TestBed.createComponent(EsimReviewBookingPaymentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('uses Plan ID as Trip ID and real trip metadata (EB-001)', () => {
    const details = component.bookingDetails();
    expect(details.find((row) => row.key === 'ESIM_BOOKING.TRIP_TYPE')?.value).toBe(
      'ESIM_BOOKING.TRIP_TYPE_PERSONAL',
    );
    expect(details.find((row) => row.key === 'ESIM_BOOKING.TRIP_ID')?.value).toBe(
      '#7',
    );
    expect(
      details.find((row) => row.key === 'ESIM_BOOKING.TRIP_DATE')?.value,
    ).not.toBe('');
    expect(component.tripName()).toContain('France');
  });

  it('hides company billing for personal bookings (EB-003)', () => {
    expect(component.isBusinessBooking()).toBe(false);
    const html = fixture.nativeElement as HTMLElement;
    expect(html.querySelector('app-company-billing-details-form')).toBeNull();
  });

  it('shows company billing for business bookings (EB-003)', () => {
    state.setSearchContext({
      booking_for: 'business',
      travelers: [{ traveler_type: 'user', traveler_id: 10 }],
      destination_id: 1,
      trip_date: '2025-07-31',
    });
    fixture.detectChanges();

    expect(component.isBusinessBooking()).toBe(true);
    expect(
      (fixture.nativeElement as HTMLElement).querySelector(
        'app-company-billing-details-form',
      ),
    ).not.toBeNull();
  });

  it('hydrates fare/plan then loads checkout-context on init (EB-002/EB-004)', () => {
    expect(hydration.hydrate).toHaveBeenCalledWith(7);
    expect(hydration.loadCheckoutContext).toHaveBeenCalledWith(7);
    expect(hydration.loadPlanBilling).toHaveBeenCalledWith(7);
  });

  it('shows payment options for personal bookings (EB-021)', () => {
    expect(component.canShowPaymentOptions()).toBe(true);
    expect(
      (fixture.nativeElement as HTMLElement).querySelector(
        'app-payment-options-card',
      ),
    ).not.toBeNull();
  });

  it('allows personal submit validation without billing form (EB-003)', () => {
    expect(
      (
        component as unknown as {
          validateForms: () => boolean;
        }
      ).validateForms(),
    ).toBe(true);
  });

  it('wires success modal redirectOnOk to esim home (EB-006)', () => {
    expect(component.ordersRedirectPath()).toBe('/alma/booking-trip/esim');
  });

  it('points a completed booking at the order success page', () => {
    state.setLastCreatedBooking({ id: 77, status: 'confirmed', creation_outcome: 'completed' } as never);

    expect(component.ordersRedirectPath()).toBe(
      '/alma/booking-trip/esim/order-success/77',
    );
    expect(component.ordersOkText()).toBe('ESIM_BOOKING.GO_TO_MY_ORDER');
  });

  it('keeps the plain OK label and esim home for a hold booking', () => {
    state.setLastCreatedBooking({ id: 78, status: 'on_hold', creation_outcome: 'hold' } as never);

    expect(component.ordersRedirectPath()).toBe('/alma/booking-trip/esim');
    expect(component.ordersOkText()).toBe('OK');
  });

  it('keeps confirmed success copy and home redirect (EB-006/EB-017)', () => {
    (
      component as unknown as {
        handleCreatedBooking: (booking: {
          creation_outcome: string;
          status: string;
        }) => void;
      }
    ).handleCreatedBooking({
      creation_outcome: 'confirmed',
      status: 'confirmed',
    });

    expect(state.isSuccessModalOpen()).toBe(true);
    expect(state.successModalTitle()).toBe(
      'ESIM_BOOKING.BOOKING_CONFIRMED_TITLE',
    );
    expect(component.ordersRedirectPath()).toMatch(/\/esim$/);
    expect(component.pendingAmazonPayUrl()).toBeNull();
  });

  it('keeps approval-pending success copy (EB-006)', () => {
    (
      component as unknown as {
        handleCreatedBooking: (booking: {
          creation_outcome: string;
          status: string;
        }) => void;
      }
    ).handleCreatedBooking({
      creation_outcome: 'under_review',
      status: 'pending_approval',
    });

    expect(state.successModalTitle()).toBe('HOTEL_BOOKING.TRIP_REQUEST');
    expect(component.ordersRedirectPath()).toMatch(/\/esim$/);
  });

  it('keeps hold success copy (EB-006/EB-017)', () => {
    (
      component as unknown as {
        handleCreatedBooking: (booking: {
          creation_outcome: string;
          status: string;
        }) => void;
      }
    ).handleCreatedBooking({
      creation_outcome: 'hold',
      status: 'on_hold',
    });

    expect(state.successModalTitle()).toBe(
      'ESIM_BOOKING.PROCESSING_HOLD_TITLE',
    );
    expect(component.ordersRedirectPath()).toMatch(/\/esim$/);
  });

  it('shows review title and keeps TR/approval forms deferred (EB-008/EB-011)', () => {
    const html = fixture.nativeElement as HTMLElement;
    expect(html.textContent).toContain('ESIM_BOOKING.REVIEW_DETAILS');
    expect(html.querySelector('app-esim-summary-card')).not.toBeNull();
    expect(html.querySelector('app-line-details-card')).not.toBeNull();

    expect(
      html.querySelector('app-additional-booking-information-form'),
    ).toBeNull();
    expect(html.querySelector('app-approval-required-form')).toBeNull();
  });

  it('sets Amazon pending external URL without inventing redirects (EB-006)', () => {
    (
      component as unknown as {
        handleCreatedBooking: (booking: {
          creation_outcome: string;
          status: string;
          amazon_pay?: { redirect_url: string };
        }) => void;
      }
    ).handleCreatedBooking({
      creation_outcome: 'amazon_pay_pending',
      status: 'pending_payment',
      amazon_pay: { redirect_url: 'https://pay.amazon.example/checkout' },
    });

    expect(state.successModalTitle()).toBe(
      'ESIM_BOOKING.AMAZON_PAY_PENDING_TITLE',
    );
    expect(component.pendingAmazonPayUrl()).toBe(
      'https://pay.amazon.example/checkout',
    );
    expect(component.ordersRedirectPath()).toMatch(/\/esim$/);
  });

  it('fills cost center and billing entity from the eSIM plan', () => {
    state.selectApiPlan({ id: 1 } as EsimProduct, {
      id: 1,
      cost_center: {
        id: 8,
        code: 'CC-101',
        name: 'Facilitys',
      },
      billing_entity: {
        id: 10,
        display_name: 'dsad',
        billing_entity_name: 'dssds',
      },
    } as EsimPlanDetail);
    fixture.detectChanges();

    expect(component.billingPrefill()).toEqual({
      billingEntity: 'dssds',
      costCenter: 'CC-101 - Facilitys',
    });
  });

  it('shows "-" when checkout-context cost_center and billing_entity are null', () => {
    state.setCheckoutContext({
      esim: {} as never,
      destination: { id: 1, location_id: 1, name: 'Saudi Arabia' } as never,
      plan: { id: 7 } as never,
      booking_for: 'business',
      paying_wallet: {
        found: true,
        balance: 100,
        currency: 'SAR',
        is_active: true,
      },
      payment_options: [],
      fare: {} as never,
      is_in_policy: true,
      cost_center: null,
      billing_entity: null,
    });
    fixture.detectChanges();

    expect(component.billingPrefill()).toEqual({
      billingEntity: '-',
      costCenter: '-',
    });
  });
});
