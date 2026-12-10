import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { SelectInputComponent, SelectOption } from 'src/app/shared/components/inputs/select-input/select-input.component';
import { CheckboxInputComponent } from 'src/app/shared/components/inputs/checkbox-input/checkbox-input.component';
import { InsuranceSearchFacade, InsuranceSearchStore } from '../../../../services';
import type { InsuranceFilterOption } from '../../../../services/models/insurance-search.models';

const FALLBACK_SORT = 'price_asc';

@Component({
  selector: 'app-filters-sidebar-insurance-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    TranslateModule,
    SelectInputComponent,
    CheckboxInputComponent,
  ],
  templateUrl: './filters-sidebar-insurance-list.component.html',
  styleUrl: './filters-sidebar-insurance-list.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FiltersSidebarInsuranceListComponent implements OnInit {
  private readonly translate = inject(TranslateService);
  private readonly searchStore = inject(InsuranceSearchStore);
  private readonly searchFacade = inject(InsuranceSearchFacade);

  readonly expanded = signal<Record<string, boolean>>({
    insuranceType: true,
    price: false,
    insurerCompany: true,
  });

  readonly price = signal(0);
  private readonly languageChange = signal(this.translate.currentLang || 'en');

  readonly sortOptions = computed<SelectOption[]>(() => {
    this.languageChange();
    const raw = this.searchFacade.filters()?.sort_options as
      | InsuranceFilterOption[]
      | { default?: string; options?: InsuranceFilterOption[] }
      | null
      | undefined;

    const apiOptions = Array.isArray(raw)
      ? raw
      : Array.isArray(raw?.options)
        ? raw.options
        : [];

    if (apiOptions.length) {
      return apiOptions
        .map((option) => ({
          value: String(option.value ?? option.code ?? option.id ?? ''),
          label: option.label || option.name || String(option.value ?? ''),
        }))
        .filter((option) => option.value);
    }

    return [
      {
        value: 'price_asc',
        label: this.translate.instant('HOTEL_LIST.PRICE_LOW_TO_HIGH'),
      },
      {
        value: 'price_desc',
        label: this.translate.instant('HOTEL_LIST.PRICE_HIGH_TO_LOW'),
      },
    ];
  });

  readonly defaultSortValue = computed(() => {
    const options = this.sortOptions();
    const raw = this.searchFacade.filters()?.sort_options as
      | { default?: string }
      | InsuranceFilterOption[]
      | null
      | undefined;
    const apiDefault =
      raw && !Array.isArray(raw) && raw.default ? String(raw.default) : '';
    if (apiDefault && options.some((option) => String(option.value) === apiDefault)) {
      return apiDefault;
    }
    return options[0] ? String(options[0].value) : FALLBACK_SORT;
  });

  readonly selectedSortBy = computed(() => {
    const current = this.searchStore.sort();
    const options = this.sortOptions();
    if (current && options.some((option) => String(option.value) === String(current))) {
      return String(current);
    }
    return this.defaultSortValue();
  });

  readonly insurerCompanies = computed(() => {
    const providers = this.searchFacade.filters()?.providers ?? [];
    const selected = new Set(this.searchStore.providerIds());
    return providers.map((provider) => ({
      id: Number(provider.id ?? provider.value ?? 0),
      name: provider.name || provider.label || String(provider.code ?? ''),
      checked: selected.has(Number(provider.id ?? provider.value ?? 0)),
    }));
  });

  readonly planTypeOptions = computed(() => {
    const types =
      this.searchFacade.filters()?.plan_types ??
      this.searchFacade.filters()?.insurance_types ??
      [];
    const selected = new Set([
      ...this.searchStore.planTypes(),
      ...this.searchStore.insuranceTypes(),
    ]);
    return types.map((type) => ({
      id: String(type.value ?? type.code ?? type.id ?? type.name ?? ''),
      name: type.label || type.name || String(type.value ?? ''),
      checked: selected.has(String(type.value ?? type.code ?? type.id ?? type.name ?? '')),
    }));
  });

  constructor() {
    effect(() => {
      // Sort sync is handled in InsuranceSearchFacade.loadFilters.
      // Keep a lightweight UI guard if options change after load.
      if (!this.searchFacade.filtersReady()) return;
      const defaultSort = this.defaultSortValue();
      const current = this.searchStore.sort();
      const options = this.sortOptions();
      const isValid =
        !!current && options.some((option) => String(option.value) === String(current));
      if (!isValid && defaultSort && defaultSort !== current) {
        this.searchStore.setSort(defaultSort);
      }
    });
  }

  ngOnInit(): void {
    this.translate.onLangChange.subscribe(() => {
      this.languageChange.set(this.translate.currentLang);
    });
    this.price.set(this.searchStore.priceMax() ?? this.searchFacade.filters()?.price_max ?? 0);
  }

  toggle(section: string): void {
    this.expanded.update((prev) => ({ ...prev, [section]: !prev[section] }));
  }

  selectAll(): void {
    const ids = this.insurerCompanies()
      .map((company) => company.id)
      .filter((id) => id > 0);
    this.searchStore.setFilters({ providerIds: ids });
  }

  selectNone(): void {
    this.searchStore.setFilters({ providerIds: [] });
  }

  resetFilters(): void {
    const defaultSort = this.defaultSortValue();
    this.price.set(0);
    this.searchStore.setFilters({
      providerIds: [],
      planTypes: [],
      insuranceTypes: [],
      priceMin: null,
      priceMax: null,
      policy: null,
      sort: defaultSort,
    });
    this.expanded.set({ insuranceType: true, price: false, insurerCompany: true });
  }

  onPriceChange(value: string | number): void {
    const priceMax = Number(value);
    this.price.set(priceMax);
    this.searchStore.setFilters({
      priceMax: Number.isFinite(priceMax) && priceMax > 0 ? priceMax : null,
    });
  }

  onSortChange(value: string | number | null): void {
    const sort = String(value || this.defaultSortValue());
    this.searchStore.setSort(sort);
  }

  onProviderToggle(providerId: number, checked: boolean): void {
    const current = new Set(this.searchStore.providerIds());
    if (checked) current.add(providerId);
    else current.delete(providerId);
    this.searchStore.setFilters({ providerIds: Array.from(current) });
  }

  onPlanTypeToggle(planType: string, checked: boolean): void {
    const current = new Set(this.searchStore.planTypes());
    if (checked) current.add(planType);
    else current.delete(planType);
    this.searchStore.setFilters({ planTypes: Array.from(current) });
  }
}
