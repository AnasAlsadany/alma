import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { EsimBookingStateService } from './esim-booking-state.service';
import { EsimBookingService } from '../services/esim-booking.service';
import { EsimPlanFilters, EsimPlanSummary } from '../models/esim-catalog.model';

function plan(id: number): EsimPlanSummary {
  return {
    id,
    esim_id: 1,
    name: `Plan ${id}`,
    provider_plan_code: `P-${id}`,
    plan_type: 'data_only',
    data_allowance: 10,
    data_unit: 'GB',
    validity_days: 30,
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
    sort_order: id,
  };
}

const filtersFixture: EsimPlanFilters = {
  sort_by: [{ value: 'price_asc', label: 'Price: Low to High' }],
  country: { type: 'text', label: 'Country', query_keys: ['country'] },
  plan_type: [{ value: 'data_only', label: 'Data only' }],
  price: { min: 100, max: 500, currency: 'SAR', query_keys: ['min_price', 'max_price'] },
  source: [{ id: 1, name: 'Liberation Mobile', code: 'liberation' }],
  policy: [{ value: 'all', label: 'All' }],
  is_refundable: [{ value: true, label: 'Refundable' }],
  pagination: {
    page: { default: 1, min: 1 },
    per_page: { default: 15, min: 1, max: 50 },
  },
};

describe('EsimBookingStateService plan/filter caches (B2, B5)', () => {
  let service: EsimBookingStateService;

  beforeEach(() => {
    sessionStorage.removeItem('alma.esim.search-context');
    TestBed.configureTestingModule({
      providers: [{ provide: EsimBookingService, useValue: { isApprovalRequired: signal(false) } }],
    });
    service = TestBed.inject(EsimBookingStateService);
  });

  it('returns undefined for an unknown plans cache key', () => {
    expect(service.getCachedPlans('1|personal|user:5|')).toBeUndefined();
  });

  it('reuses cached plans for the identical policy context', () => {
    const key = '1|personal|user:5|2026-01-01';
    const plans = [plan(11), plan(12)];
    service.setCachedPlans(key, { plans, pagination: null });
    expect(service.getCachedPlans(key)).toEqual({ plans, pagination: null });
  });

  it('keeps the latest pagination block with the accumulated plans', () => {
    const pagination = {
      total: 3,
      per_page: 2,
      current_page: 2,
      last_page: 2,
      from: 3,
      to: 3,
    };
    service.setCachedPlans('1|personal|user:5|', {
      plans: [plan(11), plan(12), plan(13)],
      pagination,
    });
    expect(service.getCachedPlans('1|personal|user:5|')?.pagination).toEqual(
      pagination,
    );
  });

  it('isolates cached plans across traveler contexts', () => {
    service.setCachedPlans('1|personal|user:5|', {
      plans: [plan(11)],
      pagination: null,
    });
    expect(service.getCachedPlans('1|personal|user:9|')).toBeUndefined();
    expect(service.getCachedPlans('1|business|user:5|')).toBeUndefined();
    expect(service.getCachedPlans('1|personal|user:5|2026-02-02')).toBeUndefined();
    expect(service.getCachedPlans('2|personal|user:5|')).toBeUndefined();
  });

  it('invalidates cached plans when the search context changes', () => {
    const key = '1|personal|user:5|';
    service.setCachedPlans(key, { plans: [plan(11)], pagination: null });
    service.setSearchContext({ travelers: [], destination_id: 3 });
    expect(service.getCachedPlans(key)).toBeUndefined();
  });

  it('caches plan filters per product without leaking between products', () => {
    service.setCachedPlanFilters(1, filtersFixture);
    expect(service.getCachedPlanFilters(1)).toEqual(filtersFixture);
    expect(service.getCachedPlanFilters(2)).toBeUndefined();
  });

  it('shares the loaded travelers list across booking steps', () => {
    expect(service.apiTravelers()).toEqual([]);
    service.setApiTravelers([
      {
        id: 42,
        type: 'user',
        name: 'Ahmed Raisi',
        email: 'ahmed@example.com',
        has_complete_profile: true,
        profile_gaps: [],
        data: {},
      },
    ]);
    expect(service.apiTravelers().map((t) => t.id)).toEqual([42]);
    expect(service.apiTravelers()[0].name).toBe('Ahmed Raisi');
  });
});
