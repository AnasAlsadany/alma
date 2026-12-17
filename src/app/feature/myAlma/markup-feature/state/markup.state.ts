import { DestroyRef, Injectable, inject, signal, computed, effect } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MarkupService } from '../services/markup.service';
import type {
  MarkupConfig,
  MarkupCorporateOption,
  MarkupRow,
  MarkupTabType,
  MarkupTableColumn,
  MarkupViewStatus,
} from '../models/markup.model';

export const MARKUP_TABS: MarkupTabType[] = [
  'FLIGHT', 'HOTEL', 'CAB', 'TRAIN', 'CRUISE', 'HOLIDAYS', 'VISA', 'INSURANCE', 'ESIM', 'EXCURSION', 'CORPORATE',
];

const TABLE_COLUMNS: Record<MarkupTabType, MarkupTableColumn[]> = {
  FLIGHT: [
    { key: 'tripType', label: 'TRIP_TYPE', sortable: true },
    { key: 'supplier', label: 'SUPPLIER', sortable: true },
    { key: 'airlines', label: 'AIRLINES', sortable: true },
    { key: 'fairClass', label: 'FAIR_CLASS', sortable: true },
    { key: 'sector', label: 'SECTOR', sortable: true },
    { key: 'markup', label: 'MARK_UP', sortable: true },
  ],
  HOTEL: [
    { key: 'supplier', label: 'SUPPLIER', sortable: true },
    { key: 'city', label: 'CITY', sortable: true },
    { key: 'sector', label: 'SECTOR', sortable: true },
    { key: 'markup', label: 'MARK_UP', sortable: true },
  ],
  CAB: [
    { key: 'supplier', label: 'SUPPLIER', sortable: true },
    { key: 'country', label: 'COUNTRY', sortable: true },
    { key: 'sector', label: 'SECTOR', sortable: true },
    { key: 'markup', label: 'MARK_UP', sortable: true },
  ],
  TRAIN: [
    { key: 'supplier', label: 'SUPPLIER', sortable: true },
    { key: 'country', label: 'COUNTRY', sortable: true },
    { key: 'fairClass', label: 'FAIR_CLASS', sortable: true },
    { key: 'sector', label: 'SECTOR', sortable: true },
    { key: 'markup', label: 'MARK_UP', sortable: true },
  ],
  CRUISE: [
    { key: 'supplier', label: 'SUPPLIER', sortable: true },
    { key: 'duration', label: 'DURATION', sortable: true },
    { key: 'roomCategory', label: 'ROOM_CATEGORY', sortable: true },
    { key: 'sector', label: 'SECTOR', sortable: true },
    { key: 'markup', label: 'MARK_UP', sortable: true },
  ],
  HOLIDAYS: [
    { key: 'supplier', label: 'SUPPLIER', sortable: true },
    { key: 'duration', label: 'DURATION', sortable: true },
    { key: 'roomCategory', label: 'ROOM_CATEGORY', sortable: true },
    { key: 'sector', label: 'SECTOR', sortable: true },
    { key: 'markup', label: 'MARK_UP', sortable: true },
  ],
  INSURANCE: [
    { key: 'supplier', label: 'INSURANCE_TYPE', sortable: true },
    { key: 'sector', label: 'SECTOR', sortable: true },
    { key: 'markup', label: 'MARK_UP', sortable: true },
  ],
  EXCURSION: [
    { key: 'city', label: 'CITY', sortable: true },
    { key: 'excursionType', label: 'EXCURSION_TYPE', sortable: true },
    { key: 'duration', label: 'DURATION', sortable: true },
    { key: 'sector', label: 'SECTOR', sortable: true },
    { key: 'markup', label: 'MARK_UP', sortable: true },
  ],
  VISA: [
    { key: 'country', label: 'COUNTRY', sortable: true },
    { key: 'sector', label: 'SECTOR', sortable: true },
    { key: 'markup', label: 'MARK_UP', sortable: true },
  ],
  ESIM: [
    { key: 'category', label: 'CATEGORY', sortable: true },
    { key: 'dataPlan', label: 'DATA_PLAN', sortable: true },
    { key: 'sector', label: 'SECTOR', sortable: true },
    { key: 'markup', label: 'MARK_UP', sortable: true },
  ],
  CORPORATE: [
    { key: 'supplier', label: 'SUPPLIER', sortable: true },
    { key: 'sector', label: 'SECTOR', sortable: true },
    { key: 'markup', label: 'MARK_UP', sortable: true },
  ],
};

@Injectable({ providedIn: 'root' })
export class MarkupState {
  private readonly markupService = inject(MarkupService);
  private readonly destroyRef = inject(DestroyRef);

  private readonly _configs = signal<MarkupConfig[]>([]);
  private readonly _corporates = signal<MarkupCorporateOption[]>([]);
  private readonly _selectedCorporate = signal<MarkupCorporateOption | null>(null);
  private readonly _corporatesLoading = signal<boolean>(false);
  private readonly _selectedConfig = signal<MarkupConfig | null>(null);
  private readonly _activeTab = signal<MarkupTabType>('FLIGHT');
  private readonly _rows = signal<MarkupRow[]>([]);
  private readonly _viewStatus = signal<MarkupViewStatus>('idle');
  private readonly _errorMessage = signal<string | null>(null);

  readonly configs = this._configs.asReadonly();
  readonly corporates = this._corporates.asReadonly();
  readonly selectedCorporate = this._selectedCorporate.asReadonly();
  readonly corporatesLoading = this._corporatesLoading.asReadonly();
  readonly selectedConfig = this._selectedConfig.asReadonly();
  readonly activeTab = this._activeTab.asReadonly();
  readonly rows = this._rows.asReadonly();
  readonly errorMessage = this._errorMessage.asReadonly();

  readonly currentColumns = computed<MarkupTableColumn[]>(() => {
    return TABLE_COLUMNS[this._activeTab()] ?? TABLE_COLUMNS.CORPORATE;
  });

  readonly isLoading = computed(() => this._viewStatus() === 'loading');
  readonly isEmpty = computed(() => this._viewStatus() === 'empty' || (this._viewStatus() === 'success' && this._rows().length === 0));
  readonly isError = computed(() => this._viewStatus() === 'error');

  private readonly loadRowsOnConfigOrTabChange = effect(() => {
    const config = this._selectedConfig();
    this._activeTab();
    if (config) {
      this.loadRows();
    } else {
      this._rows.set([]);
      this._viewStatus.set('idle');
    }
  });

  loadCorporates(search?: string): void {
    this._corporatesLoading.set(true);
    this.markupService
      .getCorporates(search)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (res) => {
          this._corporates.set(res.data ?? []);
          this._corporatesLoading.set(false);
          if (!search?.trim() && !this._selectedCorporate() && (res.data ?? []).length) {
            this.setSelectedCorporate(res.data![0] ?? null);
          }
        },
        error: () => {
          this._corporates.set([]);
          this._corporatesLoading.set(false);
        },
      });
  }

  setSelectedCorporate(corporate: MarkupCorporateOption | null): void {
    this._selectedCorporate.set(corporate);
    this.loadConfigs();
  }

  loadConfigs(): void {
    this._viewStatus.set('loading');
    this.markupService.getConfigs().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (res) => {
        if (res.success && res.data) {
          this._configs.set(res.data);
          this._viewStatus.set('success');
          if (res.data.length > 0 && !this._selectedConfig()) {
            this._selectedConfig.set(res.data[0] ?? null);
          }
        } else {
          this._viewStatus.set('error');
          this._errorMessage.set(res.message ?? 'Failed to load configs');
        }
      },
      error: (err) => {
        this._viewStatus.set('error');
        this._errorMessage.set(err?.message ?? 'Network error');
      },
    });
  }

  loadRows(): void {
    const config = this._selectedConfig();
    if (!config) {
      this._rows.set([]);
      return;
    }
    this._viewStatus.set('loading');
    this.markupService.getMarkupList({ configId: config.id, type: this._activeTab() }).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (res) => {
        if (res.success && res.data) {
          this._rows.set(res.data);
          this._viewStatus.set(res.data.length === 0 ? 'empty' : 'success');
        } else {
          this._viewStatus.set('error');
          this._errorMessage.set(res.message ?? 'Failed to load rows');
        }
      },
      error: (err) => {
        this._viewStatus.set('error');
        this._errorMessage.set(err?.message ?? 'Network error');
      },
    });
  }

  setSelectedConfig(config: MarkupConfig | null): void {
    this._selectedConfig.set(config);
  }

  setActiveTab(tab: MarkupTabType): void {
    this._activeTab.set(tab);
  }
}
