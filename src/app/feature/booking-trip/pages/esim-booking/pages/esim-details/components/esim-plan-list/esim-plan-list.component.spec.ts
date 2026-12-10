import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslateModule } from '@ngx-translate/core';
import { of } from 'rxjs';
import { EsimPlanListComponent, EsimPlanCardItem } from './esim-plan-list.component';
import { EsimCatalogApiService } from '../../../../shared/api/esim-catalog-api.service';
import { EsimPlanSummary, EsimProduct } from '../../../../shared/models/esim-catalog.model';

function plan(id: number, overrides: Partial<EsimPlanSummary> = {}): EsimPlanSummary {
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
    ...overrides,
  };
}

const product: EsimProduct = {
  id: 1,
  name: 'France eSIM',
  slug: 'france-esim',
  coverage_type: 'local',
  provider: { id: 1, name: 'Liberation Mobile', code: 'liberation' },
  supported_countries_count: 146,
  starting_price: 120,
  currency: 'SAR',
  is_active: true,
};

function item(id: number, overrides: Partial<EsimPlanSummary> = {}): EsimPlanCardItem {
  return { product, plan: plan(id, overrides) };
}

describe('EsimPlanListComponent grouping (Phase 3.2)', () => {
  let component: EsimPlanListComponent;
  let fixture: ComponentFixture<EsimPlanListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EsimPlanListComponent, TranslateModule.forRoot()],
      providers: [
        {
          provide: EsimCatalogApiService,
          useValue: { getPlan: () => of(null) },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(EsimPlanListComponent);
    component = fixture.componentInstance;
  });

  function setPlans(items: EsimPlanCardItem[]): void {
    fixture.componentRef.setInput('plans', items);
  }

  it('renders ungrouped when no plan is recommended', () => {
    const items = [item(1), item(2), item(3)];
    setPlans(items);
    expect(component.hasRecommended()).toBeFalse();
    expect(component.recommendedPlans()).toEqual([]);
    expect(component.otherPlans()).toEqual(items);
  });

  it('partitions recommended and others exactly once each', () => {
    const items = [
      item(1),
      item(2, { is_recommended: true }),
      item(3),
      item(4, { is_recommended: true }),
    ];
    setPlans(items);

    expect(component.hasRecommended()).toBeTrue();
    expect(component.recommendedPlans().map((i) => i.plan.id)).toEqual([2, 4]);
    expect(component.otherPlans().map((i) => i.plan.id)).toEqual([1, 3]);

    const renderedIds = [
      ...component.recommendedPlans(),
      ...component.otherPlans(),
    ].map((i) => i.plan.id);
    expect([...renderedIds].sort()).toEqual([1, 2, 3, 4]);
  });

  it('treats missing or false is_recommended as Others', () => {
    setPlans([item(1, { is_recommended: false }), item(2)]);
    expect(component.hasRecommended()).toBeFalse();
    expect(component.otherPlans().length).toBe(2);
  });

  it('keeps non-flight recommendation messages verbatim', () => {
    const message = 'Recommended plan for better coverage in this destination.';
    const recommended = item(2, {
      is_recommended: true,
      recommended: { message },
    });
    expect(component.recommendationMessage(recommended)).toBe(message);
    expect(component.isRecommendationI18nKey(message)).toBeFalse();
  });

  it('replaces flight/route recommendation copy with eSIM i18n hint', () => {
    const message =
      'A corporate fare is available for this route. Switching to the recommended flight could save SAR 100 on this booking.';
    const recommended = item(2, {
      is_recommended: true,
      recommended: { message },
    });
    expect(component.recommendationMessage(recommended)).toBe(
      'ESIM_BOOKING.RECOMMENDED_PLAN_HINT',
    );
    expect(
      component.isRecommendationI18nKey('ESIM_BOOKING.RECOMMENDED_PLAN_HINT'),
    ).toBeTrue();
  });

  it('returns null when recommendation data is missing or empty', () => {
    expect(component.recommendationMessage(item(1))).toBeNull();
    expect(
      component.recommendationMessage(item(2, { recommended: null })),
    ).toBeNull();
    expect(
      component.recommendationMessage(
        item(3, { recommended: { message: '   ' } }),
      ),
    ).toBeNull();
  });
});
