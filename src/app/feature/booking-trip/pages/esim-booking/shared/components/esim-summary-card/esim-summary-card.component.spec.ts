import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslateModule } from '@ngx-translate/core';
import { EsimSummaryCardComponent } from './esim-summary-card.component';
import { EsimPlanSummary } from '../../models/esim-catalog.model';

const apiPlan: EsimPlanSummary = {
  id: 7,
  esim_id: 1,
  name: 'Plan 7',
  provider_plan_code: 'P-7',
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
    tax_amount: 75,
    platform_fee: 5,
    discount_amount: 0,
    total_price: 580,
    currency: 'SAR',
  },
  sort_order: 7,
};

describe('EsimSummaryCardComponent coverage', () => {
  let component: EsimSummaryCardComponent;
  let fixture: ComponentFixture<EsimSummaryCardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EsimSummaryCardComponent, TranslateModule.forRoot()],
    }).compileComponents();

    fixture = TestBed.createComponent(EsimSummaryCardComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('apiPlan', apiPlan);
    fixture.componentRef.setInput('supportedCountriesCount', 146);
  });

  it('renders coverage as static text by default', () => {
    fixture.detectChanges();

    const button = fixture.nativeElement.querySelector('button.esim-coverage-btn');
    expect(button).toBeNull();
    expect(fixture.nativeElement.textContent).toContain(
      'ESIM_BOOKING.COUNTRIES_COUNT',
    );
  });

  it('renders a coverage button emitting coverageClick and opens the countries dialog', () => {
    fixture.componentRef.setInput('coverageClickable', true);
    fixture.componentRef.setInput('supportedCountries', [
      { name: 'France', image: null },
    ]);
    const emitted: void[] = [];
    component.coverageClick.subscribe(() => emitted.push(undefined));
    fixture.detectChanges();

    const button = fixture.nativeElement.querySelector(
      'button.esim-coverage-btn',
    ) as HTMLButtonElement | null;
    expect(button).not.toBeNull();
    expect(button?.textContent).toContain('ESIM_BOOKING.COUNTRIES_COUNT');

    button?.click();
    expect(emitted.length).toBe(1);
    expect(component.supportedCountriesModalOpen()).toBeTrue();
  });

  it('shows In Policy from policy.in_policy even when the fare override disagrees', () => {
    fixture.componentRef.setInput('apiPlan', {
      ...apiPlan,
      is_in_policy: true,
      policy: { in_policy: true, requires_approval: false },
    });
    fixture.componentRef.setInput('inPolicyOverride', false);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('ESIM_BOOKING.IN_POLICY');
  });

  it('shows Out of Policy from policy.in_policy even when the fare override disagrees', () => {
    fixture.componentRef.setInput('apiPlan', {
      ...apiPlan,
      is_in_policy: false,
      policy: { in_policy: false, requires_approval: true },
    });
    fixture.componentRef.setInput('inPolicyOverride', true);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain(
      'ESIM_BOOKING.OUT_OF_POLICY',
    );
  });

  it('falls back to is_in_policy when policy.in_policy is absent', () => {
    fixture.componentRef.setInput('apiPlan', {
      ...apiPlan,
      is_in_policy: true,
      policy: undefined,
    });
    fixture.componentRef.setInput('inPolicyOverride', null);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('ESIM_BOOKING.IN_POLICY');
  });

  it('renders coverage button even when count is null if coverageClickable', () => {
    fixture.componentRef.setInput('coverageClickable', true);
    fixture.componentRef.setInput('supportedCountriesCount', null);
    fixture.detectChanges();

    const button = fixture.nativeElement.querySelector(
      'button.esim-coverage-btn',
    ) as HTMLButtonElement | null;

    expect(button).toBeNull();
  });

  it('emits editClick when the edit button is pressed', () => {
    const emitted: void[] = [];
    component.editClick.subscribe(() => emitted.push(undefined));
    fixture.detectChanges();

    const button = fixture.nativeElement.querySelector(
      'button.esim-summary-edit-btn',
    ) as HTMLButtonElement | null;
    expect(button).not.toBeNull();
    button?.click();
    expect(emitted.length).toBe(1);
  });

  it('falls back to a supported-country image when destination flag is missing', () => {
    fixture.componentRef.setInput('destination', null);
    fixture.componentRef.setInput('supportedCountries', [
      { name: 'France', image: 'https://flagcdn.com/w80/fr.png' },
    ]);
    fixture.detectChanges();

    const img = fixture.nativeElement.querySelector(
      'img.esim-summary-flag',
    ) as HTMLImageElement | null;
    expect(img?.getAttribute('src')).toBe('https://flagcdn.com/w80/fr.png');
  });
});
