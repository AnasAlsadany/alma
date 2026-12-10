import { ComponentFixture, TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';
import { TranslateModule } from '@ngx-translate/core';
import { EsimCompleteBookingComponent } from './esim-complete-booking.component';
import { EsimBookingStateService } from '../../../../shared/state/esim-booking-state.service';
import { EsimBookingService } from '../../../../shared/services/esim-booking.service';
import { EsimCheckoutHydrationService } from '../../../../shared/services/esim-checkout-hydration.service';
import { EsimBookingsApiService } from '../../../../shared/api/esim-bookings-api.service';
import { BookingStateService } from '../../../../../../pages/flight-bookings/services/state/booking.state';
import { RoutingUtil } from 'src/app/feature/booking-trip/utils/routing.util';
import { EsimPlanSummary, EsimProduct } from '../../../../shared/models/esim-catalog.model';

describe('EsimCompleteBookingComponent (EB-005/EB-006)', () => {
  let fixture: ComponentFixture<EsimCompleteBookingComponent>;
  let component: EsimCompleteBookingComponent;
  let state: EsimBookingStateService;
  let routingUtil: {
    navigate: jasmine.Spy;
    buildRoute: jasmine.Spy;
  };

  const plan = { id: 7, name: 'Europe 5GB' } as EsimPlanSummary;
  const product = {
    id: 3,
    name: 'Airalo Europe',
    provider: { id: 1, name: 'Airalo', code: 'airalo' },
  } as EsimProduct;

  beforeEach(async () => {
    routingUtil = {
      navigate: jasmine.createSpy('navigate'),
      buildRoute: jasmine
        .createSpy('buildRoute')
        .and.callFake((path: string) => `/alma/booking-trip/${path}`),
    };

    await TestBed.configureTestingModule({
      imports: [EsimCompleteBookingComponent, TranslateModule.forRoot()],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        EsimBookingStateService,
        EsimBookingService,
        {
          provide: EsimCheckoutHydrationService,
          useValue: { hydrate: () => of('ready') },
        },
        {
          provide: EsimBookingsApiService,
          useValue: { createBooking: () => of({}) },
        },
        {
          provide: BookingStateService,
          useValue: {
            bookingType: signal('personal'),
            tripName: signal('France Trip'),
          },
        },
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { paramMap: { get: () => '7' } } },
        },
        { provide: RoutingUtil, useValue: routingUtil },
      ],
    }).compileComponents();

    state = TestBed.inject(EsimBookingStateService);
    state.setSearchContext({
      booking_for: 'personal',
      travelers: [{ traveler_type: 'user', traveler_id: 10 }],
      destination_id: 1,
      trip_date: '2025-07-31',
    });
    state.selectApiPlan(product, plan);
    state.setSelectedTravelers([
      { traveler_type: 'user', traveler_id: 10 },
    ]);
    state.setFarePreview({
      currency: 'SAR',
      base_fare: 40,
      taxes_fees: 0,
      platform_fee: 0,
      total_amount: 40,
      adults: 1,
      children: 0,
      is_in_policy: true,
      policy: null,
    } as never);

    fixture = TestBed.createComponent(EsimCompleteBookingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('uses Plan ID as Trip ID consistently (product decision)', () => {
    const details = component.bookingDetails();
    expect(details.find((row) => row.key === 'ESIM_BOOKING.TRIP_ID')?.value).toBe(
      '#7',
    );
    expect(details.every((row) => row.value.trim() !== '')).toBeTrue();
  });

  it('navigates to details-booking on traveler edit (EB-005)', () => {
    const selectedPlanBefore = state.selectedApiPlan();
    const bookingForBefore = state.searchContext()?.booking_for;

    component.onTravelerEdit();

    expect(routingUtil.navigate).toHaveBeenCalledWith(
      'esim/details-booking/7',
    );
    expect(state.selectedApiPlan()).toBe(selectedPlanBefore);
    expect(state.searchContext()?.booking_for).toBe(bookingForBefore);
    expect(state.searchContext()?.booking_for).toBe('personal');
  });

  it('navigates to plan details on summary edit', () => {
    component.onSummaryEdit();
    expect(routingUtil.navigate).toHaveBeenCalledWith('esim/details/3');
  });

  it('preserves return path to checkout after edit (EB-005)', () => {
    component.onTravelerEdit();
    expect(routingUtil.navigate).toHaveBeenCalledWith(
      'esim/details-booking/7',
    );

    expect(state.selectedApiPlan()?.id).toBe(7);
  });

  it('wires success modal redirectOnOk to esim home (EB-006)', () => {
    expect(component.ordersRedirectPath).toBe('/alma/booking-trip/esim');
    expect(routingUtil.buildRoute).toHaveBeenCalledWith('esim');

    const modal = (fixture.nativeElement as HTMLElement).querySelector(
      'app-booking-success-modal',
    );
    expect(modal).not.toBeNull();
  });

  it('opens hold success modal without inventing booking ids (EB-006)', () => {
    state.openSuccessModal({
      title: 'ESIM_BOOKING.PROCESSING_HOLD_TITLE',
      icon: '/assets/icons/rihgt.svg',
      subtitle: 'ESIM_BOOKING.HOLD_REQUEST_SENT',
      description: 'ESIM_BOOKING.HOLD_REQUEST_DESC',
    });
    fixture.detectChanges();

    expect(state.isSuccessModalOpen()).toBe(true);
    expect(state.successModalTitle()).toBe(
      'ESIM_BOOKING.PROCESSING_HOLD_TITLE',
    );
    expect(component.ordersRedirectPath).toMatch(/\/esim$/);
  });

  it('navigates to booking-trip home for ADD MORE SERVICES (EB-010)', () => {
    component.onAddMoreServices();
    expect(routingUtil.navigate).toHaveBeenCalledWith('');
  });

  it('renders eSIM summary with clickable coverage and page title (EB-010/EB-011)', () => {
    const html = fixture.nativeElement as HTMLElement;
    expect(html.querySelector('app-esim-summary-card')).not.toBeNull();
    expect(html.querySelector('app-line-details-card')).not.toBeNull();
    expect(html.textContent).toContain('ESIM_BOOKING.COMPLETE_YOUR_BOOKINGS');
  });
});
