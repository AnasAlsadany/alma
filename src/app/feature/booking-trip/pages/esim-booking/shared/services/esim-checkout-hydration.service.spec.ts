import { TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { signal } from '@angular/core';
import { EsimCheckoutHydrationService } from './esim-checkout-hydration.service';
import { EsimBookingStateService } from '../state/esim-booking-state.service';
import { EsimCatalogApiService } from '../api/esim-catalog-api.service';
import { EsimCheckoutApiService } from '../api/esim-checkout-api.service';
import { BookingStateService } from '../../../flight-bookings/services/state/booking.state';
import { EsimBookingService } from './esim-booking.service';
import { EsimPlanDetail, EsimPlanSummary, EsimProduct } from '../models/esim-catalog.model';
import { EsimFarePreview } from '../models/esim-checkout.model';

function planSummary(id: number): EsimPlanSummary {
  return {
    id,
    esim_id: 3,
    name: `Plan ${id}`,
    provider_plan_code: `P-${id}`,
    plan_type: 'data_only',
    data_allowance: 5,
    data_unit: 'GB',
    validity_days: 7,
    calling_credit_supported: false,
    ip_routing_supported: false,
    ekyc_required: false,
    topup_available: false,
    is_refundable: true,
    upgrade_available: false,
    is_active: true,
    pricing: {
      base_price: 100,
      tax_amount: 15,
      platform_fee: 5,
      discount_amount: 0,
      total_price: 120,
      currency: 'SAR',
    },
    sort_order: 1,
  };
}

function planDetail(id: number): EsimPlanDetail {
  return {
    ...planSummary(id),
    esim: {
      id: 3,
      name: 'Holafly Saudi Local',
      slug: 'holafly-saudi-local',
      coverage_type: 'local',
      supported_countries_count: 1,
      starting_price: 119,
      currency: 'SAR',
    },
    provider: { id: 3, name: 'Holafly', code: 'holafly' },
    destination: {
      id: 1,
      location_id: 1,
      name: 'Saudi Arabia',
      slug: 'saudi-arabia',
      iso2: 'SA',
      flag_url: null,
    },
  };
}

function farePreview(): EsimFarePreview {
  return {
    adults: 1,
    children: 0,
    quantity: 1,
    unit_price: 119,
    base_fare: 119,
    taxes_fees: 17.85,
    platform_fee: 5,
    gift_voucher_discount: 0,
    discount_amount: 0,
    total_amount: 141.85,
    currency: 'SAR',
    is_in_policy: true,
  };
}

describe('EsimCheckoutHydrationService (EB-004)', () => {
  let service: EsimCheckoutHydrationService;
  let state: EsimBookingStateService;
  let catalogApi: { getPlan: jasmine.Spy };
  let checkoutApi: { getFarePreview: jasmine.Spy; getCheckoutContext: jasmine.Spy };

  beforeEach(() => {
    catalogApi = {
      getPlan: jasmine.createSpy('getPlan').and.returnValue(of(planDetail(7))),
    };
    checkoutApi = {
      getFarePreview: jasmine
        .createSpy('getFarePreview')
        .and.returnValue(of(farePreview())),
      getCheckoutContext: jasmine.createSpy('getCheckoutContext').and.returnValue(
        of({
          esim: {
            id: 3,
            name: 'Holafly Saudi Local',
            slug: 'holafly-saudi-local',
            coverage_type: 'local',
            provider: { id: 3, name: 'Holafly', code: 'holafly' },
            supported_countries_count: 1,
            starting_price: 119,
            currency: 'SAR',
            is_active: true,
          },
          destination: planDetail(7).destination,
          plan: planSummary(7),
          booking_for: 'personal',
          paying_wallet: {
            found: true,
            balance: 2300,
            currency: 'SAR',
            is_active: true,
          },
          payment_options: ['wallet', 'amazon'],
          fare: farePreview(),
          is_in_policy: true,
          policy: { in_policy: true, requires_approval: false },
        }),
      ),
    };

    TestBed.configureTestingModule({
      providers: [
        EsimCheckoutHydrationService,
        EsimBookingStateService,
        { provide: EsimBookingService, useValue: { isApprovalRequired: signal(false) } },
        {
          provide: BookingStateService,
          useValue: {
            bookingType: signal('personal'),
            tripName: signal(''),
            corporateId: signal(null),
          },
        },
        { provide: EsimCatalogApiService, useValue: catalogApi },
        { provide: EsimCheckoutApiService, useValue: checkoutApi },
      ],
    });

    service = TestBed.inject(EsimCheckoutHydrationService);
    state = TestBed.inject(EsimBookingStateService);
    state.setSearchContext({
      booking_for: 'personal',
      travelers: [{ traveler_type: 'user', traveler_id: 1147 }],
      destination_id: 1,
      trip_date: '2025-07-31',
    });
  });

  it('redirects to list when travelers are missing', (done) => {
    state.setSearchContext({
      booking_for: 'personal',
      travelers: [],
      destination_id: 1,
    });

    service.hydrate(7).subscribe((result) => {
      expect(result).toBe('redirect-list');
      expect(catalogApi.getPlan).not.toHaveBeenCalled();
      done();
    });
  });

  it('returns ready without API calls when plan and fare are already present', (done) => {
    const product: EsimProduct = {
      id: 3,
      name: 'Holafly Saudi Local',
      slug: 'holafly-saudi-local',
      coverage_type: 'local',
      provider: { id: 3, name: 'Holafly', code: 'holafly' },
      supported_countries_count: 1,
      starting_price: 119,
      currency: 'SAR',
      is_active: true,
      destination: {
        id: 1,
        location_id: 1,
        name: 'Saudi Arabia',
        slug: 'saudi-arabia',
        iso2: 'SA',
        flag_url: null,
      },
    };
    state.selectApiPlan(product, planSummary(7));
    state.setFarePreview(farePreview());

    service.hydrate(7).subscribe((result) => {
      expect(result).toBe('ready');
      expect(catalogApi.getPlan).not.toHaveBeenCalled();
      expect(checkoutApi.getFarePreview).not.toHaveBeenCalled();
      done();
    });
  });

  it('rehydrates plan and fare from existing APIs', (done) => {
    service.hydrate(7).subscribe((result) => {
      expect(result).toBe('ready');
      expect(catalogApi.getPlan).toHaveBeenCalled();
      expect(checkoutApi.getFarePreview).toHaveBeenCalled();
      expect(state.selectedApiPlan()?.id).toBe(7);
      expect(state.farePreview()?.total_amount).toBe(141.85);
      expect(state.resolveBookingTravelers().length).toBe(1);
      expect(service.resolveBookingFor()).toBe('personal');
      done();
    });
  });

  it('redirects to details when fare recovery fails', (done) => {
    checkoutApi.getFarePreview.and.returnValue(
      throwError(() => new Error('fare failed')),
    );

    service.hydrate(7).subscribe((result) => {
      expect(result).toBe('redirect-details');
      expect(state.farePreview()).toBeNull();
      done();
    });
  });

  it('redirects to list when plan recovery fails', (done) => {
    catalogApi.getPlan.and.returnValue(
      throwError(() => new Error('plan missing')),
    );

    service.hydrate(999).subscribe((result) => {
      expect(result).toBe('redirect-list');
      expect(checkoutApi.getFarePreview).not.toHaveBeenCalled();
      done();
    });
  });

  it('treats business booking_for as business for billing gates (EB-003)', () => {
    state.setSearchContext({
      booking_for: 'business',
      travelers: [{ traveler_type: 'user', traveler_id: 1 }],
      destination_id: 1,
    });
    expect(service.isBusinessBooking()).toBe(true);

    state.setSearchContext({
      booking_for: 'personal',
      travelers: [{ traveler_type: 'user', traveler_id: 1 }],
      destination_id: 1,
    });
    expect(service.isBusinessBooking()).toBe(false);
  });

  it('loads checkout-context and stores payment_options/wallet (EB-002)', (done) => {
    service.loadCheckoutContext(7).subscribe((ok) => {
      expect(ok).toBe(true);
      expect(checkoutApi.getCheckoutContext).toHaveBeenCalled();
      expect(state.checkoutContext()?.payment_options).toEqual([
        'wallet',
        'amazon',
      ]);
      expect(state.checkoutContext()?.paying_wallet.balance).toBe(2300);
      done();
    });
  });

  it('soft-fails checkout-context without clearing fare hydration (EB-002)', (done) => {
    checkoutApi.getCheckoutContext.and.returnValue(
      throwError(() => new Error('checkout failed')),
    );

    service.loadCheckoutContext(7).subscribe((ok) => {
      expect(ok).toBe(false);
      expect(state.checkoutContext()).toBeNull();
      expect(state.checkoutContextError()).toBe('checkout-context-failed');
      done();
    });
  });

  it('skips duplicate checkout-context requests for the same key (EB-002)', (done) => {
    service.loadCheckoutContext(7).subscribe(() => {
      service.loadCheckoutContext(7).subscribe((ok) => {
        expect(ok).toBe(true);
        expect(checkoutApi.getCheckoutContext).toHaveBeenCalledTimes(1);
        done();
      });
    });
  });
});
