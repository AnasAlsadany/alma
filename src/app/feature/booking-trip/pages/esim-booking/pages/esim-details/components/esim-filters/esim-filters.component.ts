import { ChangeDetectionStrategy, Component, computed, effect, input, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { SelectInputComponent } from 'src/app/shared/components/inputs/select-input/select-input.component';
import { InputTextComponent } from 'src/app/shared/components/inputs/input-text/input-text.component';
import { CheckboxInputComponent } from 'src/app/shared/components/inputs/checkbox-input/checkbox-input.component';

export interface EsimFilterState {
    sortBy: string | null;
  search: string;
  sources: string[];
  dataTypes: string[];
  policies: string[];
  minPrice: number;
  maxPrice: number;
}

const EMPTY_STATE: EsimFilterState = {
  sortBy: null,
  search: '',
  sources: [],
  dataTypes: [],
  policies: [],
  minPrice: 0,
  maxPrice: 0,
};

interface SourceOption {
  id: string;
  name: string;
  checked: boolean;
}

interface DataTypeOption {
  id: string;
  name: string;
  checked: boolean;
}

interface PolicyOption {
  id: string;
  name: string;
  checked: boolean;
}

@Component({
  selector: 'app-esim-filters',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    TranslateModule,
    SelectInputComponent,
    InputTextComponent,
    CheckboxInputComponent
  ],
  templateUrl: './esim-filters.component.html',
  styleUrl: './esim-filters.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class EsimFiltersComponent {
  readonly value = input<EsimFilterState | null>(null);
  readonly valueChange = output<EsimFilterState>();

  readonly sourceOptions = input<{ id: string; name: string }[]>([]);

  readonly planTypeOptions = input<{ id: string; name: string }[]>([]);

  readonly policyOptions = input<{ id: string; name: string }[]>([]);

  readonly priceMin = input<number>(0);
  readonly priceMax = input<number>(0);

  readonly currency = input<string>('SAR');

  readonly currencyLabel = computed(() => this.currency()?.trim() || 'SAR');

  readonly sortOptions = input<{ value: string; label: string }[]>([
    { value: 'price_low_high', label: 'ESIM_LIST.SORT.PRICE_LOW_HIGH' },
    { value: 'price_high_low', label: 'ESIM_LIST.SORT.PRICE_HIGH_LOW' }
  ]);

  readonly sources = signal<SourceOption[]>([]);

  readonly dataTypes = signal<DataTypeOption[]>([
    { id: 'data_only', name: 'ESIM_BOOKING.PLAN_TYPE_DATA_ONLY', checked: false },
    { id: 'data_calls', name: 'ESIM_BOOKING.PLAN_TYPE_DATA_CALLS', checked: false }
  ]);

  readonly policies = signal<PolicyOption[]>([]);

  readonly price = signal(0);

  readonly expanded = signal<Record<string, boolean>>({
    source: false,
    dataType: true,
    price: true,
    policy: false,
  });

  constructor() {
    effect(() => {
      const v = this.value();
      if (!v) return;
      this.sources.update(list =>
        list.map(s => ({ ...s, checked: v.sources.includes(s.id) }))
      );
      this.dataTypes.update(list =>
        list.map(d => ({ ...d, checked: v.dataTypes.includes(d.id) }))
      );
      this.policies.update(list =>
        list.map(p => ({ ...p, checked: v.policies.includes(p.id) }))
      );
      this.price.set(v.maxPrice);
    });

    effect(() => {
      const options = this.sourceOptions();
      const checkedIds = new Set(this.value()?.sources ?? []);
      this.sources.set(
        options.map(option => ({
          id: option.id,
          name: option.name,
          checked: checkedIds.has(option.id),
        })),
      );
    });

    effect(() => {
      const options = this.planTypeOptions();
      if (!options.length) return;
      const checkedIds = new Set(this.value()?.dataTypes ?? []);
      this.dataTypes.set(
        options.map(option => ({
          id: option.id,
          name: option.name,
          checked: checkedIds.has(option.id),
        })),
      );
    });

    effect(() => {
      const options = this.policyOptions();
      const checkedIds = new Set(this.value()?.policies ?? []);
      this.policies.set(
        options.map(option => ({
          id: option.id,
          name: option.name,
          checked: checkedIds.has(option.id),
        })),
      );
    });
  }

  toggle(section: string): void {
    this.expanded.update(prev => ({ ...prev, [section]: !prev[section] }));
  }


  pricePercent(): number {
    const min = this.priceMin();
    const max = this.priceMax();
    const span = max - min;
    if (!Number.isFinite(span) || span <= 0) {
      return 0;
    }
    const value = Math.min(max, Math.max(min, this.price()));
    return ((value - min) / span) * 100;
  }

  onPriceChange(value: number): void {
    this.price.set(value);
    this.emitState();
  }

  onPriceInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    const value = input?.value ? parseInt(input.value, 10) : this.priceMax();
    this.onPriceChange(value);
  }

  onSortByChange(sortBy: string | null): void {
    this.emitState({ sortBy: sortBy ?? null });
  }

  onSearchChange(search: string): void {
    this.emitState({ search: search ?? '' });
  }

  setSourceChecked(id: string, checked: boolean): void {
    this.sources.update(list =>
      list.map(s => (s.id === id ? { ...s, checked } : s))
    );
    this.emitState();
  }

  setDataTypeChecked(id: string, checked: boolean): void {
    this.dataTypes.update(list =>
      list.map(d => (d.id === id ? { ...d, checked } : d))
    );
    this.emitState();
  }

  setPolicyChecked(id: string, checked: boolean): void {
    this.policies.update(list =>
      list.map(p => (p.id === id ? { ...p, checked } : p))
    );
    this.emitState();
  }

  resetFilters(): void {
    this.sources.update(list => list.map(s => ({ ...s, checked: false })));
    this.dataTypes.update(list => list.map(d => ({ ...d, checked: false })));
    this.policies.update(list => list.map(p => ({ ...p, checked: false })));
    this.price.set(this.priceMax());
    this.valueChange.emit({
      ...EMPTY_STATE,
      minPrice: this.priceMin(),
      maxPrice: this.priceMax(),
      sortBy: null,
      search: '',
    });
  }

  private emitState(override: Partial<EsimFilterState> = {}): void {
    const current = this.value() ?? EMPTY_STATE;
    const next: EsimFilterState = {
      ...current,
      ...override,
      sources: this.sources().filter(s => s.checked).map(s => s.id),
      dataTypes: this.dataTypes().filter(d => d.checked).map(d => d.id),
      policies: this.policies().filter(p => p.checked).map(p => p.id),
      maxPrice: this.price()
    };
    this.valueChange.emit(next);
  }
}
