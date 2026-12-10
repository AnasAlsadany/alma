import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslateModule } from '@ngx-translate/core';
import { EsimAdditionalInfoDrawerComponent } from './esim-additional-info-drawer.component';
import {
  EsimPlanCancellation,
  EsimPlanDetail,
  EsimPlanSummary,
  EsimProduct,
} from '../../../../shared/models/esim-catalog.model';

function basePlan(): EsimPlanSummary {
  return {
    id: 11,
    esim_id: 1,
    name: 'Plan 11',
    provider_plan_code: 'P-11',
    plan_type: 'data_only',
    data_allowance: 20,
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
      base_price: 500,
      tax_amount: 50,
      platform_fee: 52,
      discount_amount: 0,
      total_price: 602,
      currency: 'SAR',
    },
    sort_order: 11,
    is_in_policy: true,
  };
}

function detailWithCancellation(
  cancellation: EsimPlanCancellation | undefined,
): EsimPlanDetail {
  return {
    ...basePlan(),
    destination: {
      id: 1,
      location_id: 1,
      name: 'France',
      slug: 'france',
      iso2: 'FR',
      flag_url: null,
    },
    provider: { id: 2, name: 'Liberation Mobile', code: 'liberation' },
    esim: {
      id: 3,
      name: 'France eSIM',
      slug: 'france',
      coverage_type: 'local',
      supported_countries_count: 146,
      starting_price: 602,
      currency: 'SAR',
    },
    cancellation,
  };
}

describe('EsimAdditionalInfoDrawerComponent cancellation tab', () => {
  let component: EsimAdditionalInfoDrawerComponent;
  let fixture: ComponentFixture<EsimAdditionalInfoDrawerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EsimAdditionalInfoDrawerComponent, TranslateModule.forRoot()],
    }).compileComponents();

    fixture = TestBed.createComponent(EsimAdditionalInfoDrawerComponent);
    component = fixture.componentInstance;

    fixture.componentRef.setInput('plan', basePlan());
    fixture.componentRef.setInput('product', {
      id: 3,
      name: 'France eSIM',
      slug: 'france',
      coverage_type: 'local',
      provider: { id: 2, name: 'Liberation Mobile', code: 'liberation' },
      supported_countries_count: 146,
      starting_price: 602,
      currency: 'SAR',
    } as EsimProduct);
    fixture.componentRef.setInput('destination', {
      id: 1,
      location_id: 1,
      name: 'France',
      slug: 'france',
      iso2: 'FR',
      flag_url: null,
    });
  });

  it('maps plan summary fields for the cancellation card', () => {
    fixture.componentRef.setInput(
      'detail',
      detailWithCancellation({
        title: 'Cancellation fee (Price per passenger)',
        rules: [],
      }),
    );

    const summary = component.summary();
    expect(summary?.countryName).toBe('France');
    expect(summary?.providerName).toBe('Liberation Mobile');
    expect(summary?.coverage).toBe('ESIM_BOOKING.COUNTRIES_COUNT|146');
    expect(summary?.dataLabel).toContain('20');
    expect(summary?.validity).toBe('ESIM_BOOKING.DAYS_COUNT|30');
    expect(summary?.currency).toBe('SAR');
    expect(summary?.price).toBe('602');
    expect(component.feeTitle()).toBe('ESIM_BOOKING.CANCELLATION_FEE_TITLE');
  });

  it('renders API fee rules sorted by sort_order', () => {
    fixture.componentRef.setInput(
      'detail',
      detailWithCancellation({
        rules: [
          {
            request_time_label: 'After Activated',
            cancellation_fee_label: 'Non-refundable. Tax non-refundable.',
            sort_order: 2,
          },
          {
            request_time_label: 'Within 24–48 hours, not activated',
            cancellation_fee_label: '5%–15% of plan value',
            sort_order: 1,
          },
        ],
      }),
    );

    expect(component.feeRules().map((rule) => rule.request_time_label)).toEqual([
      'Within 24–48 hours, not activated',
      'After Activated',
    ]);
  });

  it('maps policy sections from API texts and prefers refund_timeline_text', () => {
    fixture.componentRef.setInput(
      'detail',
      detailWithCancellation({
        free_cancellation_text:
          'Cancellation is only allowed if the eSIM has not been activated.',
        paid_cancellation_text:
          'A standard cancellation fee of 5%–15% of the plan value may be deducted.',
        refund_timeline_text:
          'Eligible refunds will be processed within 7–14 business days.',
        refund_text: 'Legacy refund note.',
        note_text:
          'Cancellation terms may vary based on the provider and plan types.',
      }),
    );

    const sections = component.policySections();
    expect(sections).toEqual([
      {
        labelKey: 'ESIM_BOOKING.FREE_CANCELLATION_LABEL',
        text: 'Cancellation is only allowed if the eSIM has not been activated.',
      },
      {
        labelKey: 'ESIM_BOOKING.PAID_CANCELLATION_LABEL',
        text: 'A standard cancellation fee of 5%–15% of the plan value may be deducted.',
      },
      {
        labelKey: 'ESIM_BOOKING.REFUND_TIMELINE_LABEL',
        text: 'Eligible refunds will be processed within 7–14 business days.',
      },
      {
        labelKey: 'ESIM_BOOKING.NOTE_LABEL',
        text: 'Cancellation terms may vary based on the provider and plan types.',
      },
    ]);
  });

  it('uses API description for the fee intro when present', () => {
    fixture.componentRef.setInput(
      'detail',
      detailWithCancellation({
        description:
          'Change and cancellation fees apply as per the provider policy.',
      }),
    );
    expect(component.feeDescription()).toBe(
      'Change and cancellation fees apply as per the provider policy.',
    );
  });

  it('falls back to refund_text when timeline key is absent', () => {
    fixture.componentRef.setInput(
      'detail',
      detailWithCancellation({ refund_text: 'Legacy refund note.' }),
    );
    expect(component.policySections()[0].text).toBe('Legacy refund note.');
  });

  it('reports no cancellation content when the detail has no cancellation block', () => {
    fixture.componentRef.setInput('detail', detailWithCancellation(undefined));
    expect(component.hasCancellationContent()).toBe(false);
    expect(component.cancellationLines()).toEqual([]);
  });

  it('emits coverageClick from the cancellation card link', () => {
    const spy = jasmine.createSpy('coverageClick');
    component.coverageClick.subscribe(spy);
    component.selectTab('Cancellation');
    fixture.detectChanges();

    const button = (
      fixture.nativeElement as HTMLElement
    ).querySelector('.coverage-link') as HTMLButtonElement | null;
    button?.click();
    expect(spy).toHaveBeenCalled();
  });
});
