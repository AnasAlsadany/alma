import { Component, DestroyRef, computed, effect, inject, input } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, FormGroup } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';

import { ToggleInputComponent } from 'shared/components/inputs/toggle-input/toggle-input.component';
import { SelectInputComponent } from 'shared/components/inputs/select-input/select-input.component';

import { PolicyMetadataStore } from '../../../services/state';
import {
  applyPolicyFormEnabledState,
  getBudgetUnitDisplayLabel,
  readBudgetFlexibilityFromPreset,
  setupPolicyFormEnabledSync,
} from '../../../services/utils';

export type BudgetCardLayout = 'flight' | 'simple' | 'flexibilityOnly' | 'singleBudget';

@Component({
  selector: 'app-budget-payment-card',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    TranslateModule,
    ToggleInputComponent,
    SelectInputComponent,
  ],
  templateUrl: './budget-payment-card.component.html',
  styleUrl: './budget-payment-card.component.css',
})
export class BudgetPaymentCardComponent {
  private readonly fb = inject(FormBuilder);
  private readonly destroyRef = inject(DestroyRef);
  private readonly metadataStore = inject(PolicyMetadataStore);

  readonly layout = input<BudgetCardLayout>('flight');
  readonly simpleBudgetTitleKey = input<string>('ADD_TRAVEL_POLICY_LAYOUT.HOTEL.GLOBAL_BUDGET');
  readonly simpleBudgetDescKey = input<string>('ADD_TRAVEL_POLICY_LAYOUT.HOTEL.GLOBAL_BUDGET_DESC');
  readonly returnDescKey = input<string>('ADD_TRAVEL_POLICY_LAYOUT.FLIGHT.RETURN_DESC');
  readonly onewayDescKey = input<string>('ADD_TRAVEL_POLICY_LAYOUT.FLIGHT.ONEWAY_DESC');
  readonly preset = input<unknown>(null);

  readonly budgetOptions = this.metadataStore.budgetComparisonSelectOptions;
  readonly budgetUnitOptions = this.metadataStore.budgetUnitSelectOptions;

  private readonly metadataBudgetUnits = computed(
    () => this.metadataStore.metadata()?.budget_units ?? [],
  );

  readonly form: FormGroup = this.fb.nonNullable.group({
    enabled: [true],
    global_budget: [],
    return_first_budget: ['0'],
    return_first_comparison: [''],
    return_second_comparison: [''],
    return_second_budget: ['0'],
    return_budget_unit: [''],
    one_way_first_budget: ['0'],
    one_way_first_comparison: [''],
    one_way_second_comparison: [''],
    one_way_second_budget: ['0'],
    one_way_budget_unit: [''],
    budget_flexibility_budget: [''],
    budget_flexibility_budget_unit: [''],
  });

  constructor() {
    setupPolicyFormEnabledSync(this.form, this.destroyRef);
  }

  private readonly patchOnPreset = effect(() => {
    const block = this.preset();
    if (!block || typeof block !== 'object') {
      return;
    }

    const data = block as Record<string, unknown>;
    const str = (key: string, fallbackKey?: string): string => {
      const value = data[key] ?? (fallbackKey ? data[fallbackKey] : undefined);
      return value != null ? String(value) : '';
    };
    const tripStr = (
      tripKey: 'return' | 'one_way',
      field: string,
      flatKey: string,
      legacyFlatKey?: string,
    ): string => {
      const trip = data[tripKey];
      if (trip && typeof trip === 'object') {
        const tripData = trip as Record<string, unknown>;
        const nested = tripData[field];
        if (nested != null) {
          return String(nested);
        }
      }
      return str(flatKey, legacyFlatKey);
    };
    const flexibility = readBudgetFlexibilityFromPreset(data, this.metadataBudgetUnits());

    this.form.patchValue({
      enabled: true,
      global_budget: Number(data['global_budget'] ?? 0),
      return_first_budget: tripStr('return', 'first_budget', 'return_first_budget', 'return_maximum_percentage'),
      return_first_comparison: tripStr('return', 'first_comparison', 'return_first_comparison'),
      return_second_comparison: tripStr('return', 'second_comparison', 'return_second_comparison'),
      return_second_budget: tripStr('return', 'second_budget', 'return_second_budget', 'return_maximum_cap_percentage'),
      return_budget_unit: tripStr('return', 'budget_unit', 'return_budget_unit'),
      one_way_first_budget: tripStr('one_way', 'first_budget', 'one_way_first_budget', 'oneway_maximum_percentage'),
      one_way_first_comparison: tripStr('one_way', 'first_comparison', 'one_way_first_comparison', 'oneway_first_comparison'),
      one_way_second_comparison: tripStr('one_way', 'second_comparison', 'one_way_second_comparison', 'oneway_second_comparison'),
      one_way_second_budget: tripStr('one_way', 'second_budget', 'one_way_second_budget', 'oneway_maximum_cap_percentage'),
      one_way_budget_unit: tripStr('one_way', 'budget_unit', 'one_way_budget_unit'),
      budget_flexibility_budget: flexibility.budget,
      budget_flexibility_budget_unit: flexibility.unit,
    });
    applyPolicyFormEnabledState(this.form);
  });

  private readonly defaultFlexibilityUnit = effect(() => {
    const units = this.budgetUnitOptions();
    const current = String(this.form.get('budget_flexibility_budget_unit')?.value ?? '').trim();
    if (!current && units.length > 0) {
      this.form.patchValue({ budget_flexibility_budget_unit: String(units[0].value) });
      applyPolicyFormEnabledState(this.form);
    }
  });

  get isCardEnabled(): boolean {
    return !!this.form.get('enabled')?.value;
  }

  isFlexibilityUnitActive(unitValue: string | number): boolean {
    return String(this.form.get('budget_flexibility_budget_unit')?.value ?? '') === String(unitValue);
  }

  setBudgetFlexibilityUnit(unitValue: string | number): void {
    if (!this.isCardEnabled) {
      return;
    }
    this.form.patchValue({ budget_flexibility_budget_unit: String(unitValue) });
  }

  budgetUnitButtonLabel(value: string | number, label: string): string {
    return getBudgetUnitDisplayLabel(value, label);
  }

  getFormValue(): Record<string, unknown> {
    return this.form.getRawValue();
  }
}
