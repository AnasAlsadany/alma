import { Component, signal, inject, effect, DoCheck } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { Router, ActivatedRoute } from '@angular/router';
import { SelectInputComponent, SelectOption } from 'src/app/shared/components/inputs/select-input/select-input.component';
import { CheckboxInputComponent } from 'src/app/shared/components/inputs/checkbox-input/checkbox-input.component';
import { CabFiltersStore } from '../../../services/state/cab-filters.store';

/** Uniform shape used by every checkbox list in the template. */
interface FilterItem {
  id: string | number;
  name: string;
  checked: boolean;
}

@Component({
  selector: 'app-sidebar-filters-cab',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    TranslateModule,
    SelectInputComponent,
    CheckboxInputComponent,
  ],
  templateUrl: './sidebar-filters-cab.component.html',
  styleUrl: './sidebar-filters-cab.component.css',
})
export class SidebarFiltersCabComponent implements DoCheck {
  private readonly filtersStore = inject(CabFiltersStore);
  private readonly translate = inject(TranslateService);

  // Accordion open/closed state — same keys used in the template
  expanded = signal<Record<string, boolean>>({
    source: true,
    cabType: true,
    fuelType: false,
    carModel: true,
    policy: false,
  });

  // ── Filter arrays populated from the API ──────────────────────────────────
  sources: FilterItem[] = [];
  cabTypesData: FilterItem[] = [];
  fuelTypesData: FilterItem[] = [];
  carModels: FilterItem[] = [];
  policiesData: FilterItem[] = [];

  /** Plain property so [(ngModel)] two-way binding works correctly. */
  selectedSortBy = '';

  // ── Getters expected by the template ─────────────────────────────────────

  get sortOptions(): SelectOption[] {
    const storeFilters = this.filtersStore.availableFilters();
    if (storeFilters?.sort_options?.options?.length) {
      return storeFilters.sort_options.options.map((o) => ({
        value: String(o.value),
        label: o.label,
      }));
    }
    return [
      { value: 'recommended', label: this.translate.instant('CAB_BOOKING.RECOMMENDED') },
      { value: 'price_low', label: this.translate.instant('CAB_BOOKING.PRICE_LOW_HIGH') },
      { value: 'price_high', label: this.translate.instant('CAB_BOOKING.PRICE_HIGH_LOW') },
      { value: 'rating', label: this.translate.instant('CAB_BOOKING.RATING') },
    ];
  }

  /** Returns the backing array directly so [(ngModel)] mutations persist. */
  get cabTypes(): FilterItem[] {
    return this.cabTypesData;
  }

  get fuelTypes(): FilterItem[] {
    return this.fuelTypesData;
  }

  get policies(): FilterItem[] {
    return this.policiesData;
  }

  // ── Store sync ────────────────────────────────────────────────────────────

  private _prevFilterHash = '';

  constructor() {
    // Populate filter arrays whenever the API response arrives
    effect(() => {
      const filters = this.filtersStore.availableFilters();
      if (!filters) return;

      this.sources = (filters.providers?.options ?? []).map((opt) => ({
        id: opt.value,
        name: opt.label,
        checked: false,
      }));

      this.cabTypesData = (filters.vehicle_types?.options ?? []).map((opt) => ({
        id: String(opt.value),
        name: opt.label,
        checked: false,
      }));

      this.fuelTypesData = (filters.fuel_types?.options ?? []).map((opt) => ({
        id: String(opt.value),
        name: opt.label,
        checked: false,
      }));

      this.carModels = (filters.manufacturers?.options ?? []).map((mfr) => ({
        id: mfr.manufacturer,
        name: mfr.manufacturer,
        checked: false,
      }));

      this.policiesData = (filters.cancellation_policies?.options ?? []).map((p) => ({
        id: p.id,
        name: p.name,
        checked: false,
      }));

      // Apply the API default sort
      if (filters.sort_options?.default && !this.selectedSortBy) {
        this.selectedSortBy = filters.sort_options.default;
      }
    });
  }

  /** Syncs checkbox state to the store on every change-detection cycle (cheap hash diff). */
  ngDoCheck(): void {
    const hash = this._buildFilterHash();
    if (hash === this._prevFilterHash) return;
    this._prevFilterHash = hash;
    this._syncToStore();
  }

  private _buildFilterHash(): string {
    const checked = (arr: FilterItem[]) =>
      arr
        .filter((x) => x.checked)
        .map((x) => x.id)
        .join(',');
    return [
      checked(this.sources),
      checked(this.cabTypesData),
      checked(this.fuelTypesData),
      checked(this.carModels),
      this.selectedSortBy,
    ].join('|');
  }

  private _syncToStore(): void {
    const providerIds = this.sources.filter((s) => s.checked).map((s) => Number(s.id));
    const vehicleTypes = this.cabTypesData.filter((c) => c.checked).map((c) => String(c.id));
    const fuelTypes = this.fuelTypesData.filter((f) => f.checked).map((f) => String(f.id));
    const manufacturers = this.carModels.filter((m) => m.checked).map((m) => String(m.id));

    this.filtersStore.updateFilters({
      provider_ids: providerIds,
      vehicle_type: vehicleTypes,
      fuel_type: fuelTypes,
      manufacturers: manufacturers,
      ...(this.selectedSortBy ? { sort_by: this.selectedSortBy } : {}),
    });
  }

  // ── Accordion ─────────────────────────────────────────────────────────────

  toggle(section: string): void {
    this.expanded.update((prev) => ({ ...prev, [section]: !prev[section] }));
  }

  // ── Reset ─────────────────────────────────────────────────────────────────

  resetFilters(): void {
    this.selectedSortBy = '';
    this.sources.forEach((s) => (s.checked = false));
    this.cabTypesData.forEach((c) => (c.checked = false));
    this.fuelTypesData.forEach((f) => (f.checked = false));
    this.carModels.forEach((m) => (m.checked = false));
    this.policiesData.forEach((p) => (p.checked = false));
    this.filtersStore.resetFilters();
  }

  // ── Select all / none helpers ─────────────────────────────────────────────

  selectAllCabTypes(): void {
    this.cabTypesData.forEach((c) => (c.checked = true));
  }

  selectNoneCabTypes(): void {
    this.cabTypesData.forEach((c) => (c.checked = false));
  }

  selectAllCarModels(): void {
    this.carModels.forEach((m) => (m.checked = true));
  }

  selectNoneCarModels(): void {
    this.carModels.forEach((m) => (m.checked = false));
  }

  showMoreCarModels = signal(false);

  toggleViewMoreCarModels(): void {
    this.showMoreCarModels.update((prev) => !prev);
  }
}
