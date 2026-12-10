import { TestBed } from '@angular/core/testing';
import { TranslateModule } from '@ngx-translate/core';
import { EsimFilterState, EsimFiltersComponent } from './esim-filters.component';

const BASE_STATE: EsimFilterState = {
  sortBy: null,
  search: '',
  sources: [],
  dataTypes: [],
  policies: [],
  minPrice: 270,
  maxPrice: 4595,
};

describe('EsimFiltersComponent policy section', () => {
  let component: EsimFiltersComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EsimFiltersComponent, TranslateModule.forRoot()],
    }).compileComponents();

    const fixture = TestBed.createComponent(EsimFiltersComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('value', BASE_STATE);
    fixture.componentRef.setInput('policyOptions', [
      { id: 'in_policy', name: 'In Policy' },
      { id: 'out_of_policy', name: 'Out of Policy' },
    ]);
    fixture.componentRef.setInput('priceMin', 270);
    fixture.componentRef.setInput('priceMax', 4595);
    fixture.detectChanges();
  });

  it('builds policy checkboxes from the facet options', () => {
    expect(component.policies().map((p) => p.id)).toEqual([
      'in_policy',
      'out_of_policy',
    ]);
    expect(component.policies().every((p) => !p.checked)).toBeTrue();
  });

  it('emits the selected policies on toggle', () => {
    const emitted: EsimFilterState[] = [];
    component.valueChange.subscribe((state) => emitted.push(state));

    component.setPolicyChecked('in_policy', true);

    expect(emitted.length).toBe(1);
    expect(emitted[0].policies).toEqual(['in_policy']);
  });

  it('clears policies on reset', () => {
    const emitted: EsimFilterState[] = [];
    component.valueChange.subscribe((state) => emitted.push(state));
    component.setPolicyChecked('out_of_policy', true);

    component.resetFilters();

    const last = emitted[emitted.length - 1];
    expect(last.policies).toEqual([]);
    expect(component.policies().every((p) => !p.checked)).toBeTrue();
  });
});
