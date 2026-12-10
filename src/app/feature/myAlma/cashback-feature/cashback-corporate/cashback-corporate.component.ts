import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

import { CustomTableComponent } from '../../../../shared/components/tables/custom-table/custom-table.component';
import {
  SelectInputComponent,
  SelectOption,
} from '../../../../shared/components/inputs/select-input/select-input.component';
import { InputTextComponent } from '../../../../shared/components/inputs/input-text/input-text.component';
import { CustomDatePickerComponent } from '../../../../shared/components/inputs/custom-date-picker/custom-date-picker.component';

@Component({
  selector: 'app-cashback-corporate',
  imports: [
    FormsModule,
    TranslateModule,
    CustomTableComponent,
    SelectInputComponent,
    InputTextComponent,
    CustomDatePickerComponent,
  ],
  templateUrl: './cashback-corporate.component.html',
  styleUrl: './cashback-corporate.component.css',
})
export class CashbackCorporateComponent implements OnInit {
  private readonly translate = inject(TranslateService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  pageSize: string | number = 10;
  selectedTier: string | number = '';
  readonly selectedDateRange = signal<string | number>('');
  readonly showCustomRange = signal(false);
  readonly dateFrom = signal<Date | null>(null);
  readonly dateTo = signal<Date | null>(null);
  selectedStatus: string | number = '';
  searchTerm = '';

  filteredData: any[] = [];
  currentPage = 1;
  totalPages = 1;
  startItemIndex = 1;
  endItemIndex = 1;

  data = [
    {
      corporateName: 'Corporate 1',
      archivedDate: 'Archived date 1',
      totalAchievedAmount: 'Total Achieved Amount 1',
      tierLevel: 'Tier Level 1',
      cashbackEarned: 'Cashback Earned 1',
      status: 'Status 1',
    },
  ];

  columns: any[] = [];
  actions = [
    {
      label: '',
      icon: 'view',
      class: 'btn-secondary',
      action: (row: any) => this.viewRow(row),
    },
  ];

  config = {
    showSearch: false,
    showPagination: false,
    showPageSizeSelector: false,
    sortable: true,
  };

  pageSizeOptions: SelectOption[] = [
    { label: '5', value: 5 },
    { label: '10', value: 10 },
    { label: '15', value: 15 },
  ];

  tierOptions: SelectOption[] = [];
  dateRangeOptions: SelectOption[] = [];
  statusOptions: SelectOption[] = [];

  get pageNumbers(): number[] {
    return Array.from({ length: this.totalPages }, (_, i) => i + 1);
  }

  constructor() {
    this.filteredData = [...this.data];
    this.initTranslations();

    this.translate.onLangChange
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        this.initTranslations();
        this.setupColumns();
      });
  }

  ngOnInit(): void {
    this.setupColumns();
  }

  initTranslations(): void {
    this.tierOptions = [
      { label: this.translate.instant('ALL'), value: 'all' },
      { label: this.translate.instant('LEVEL_1'), value: 'level1' },
      { label: this.translate.instant('LEVEL_2'), value: 'level2' },
      { label: this.translate.instant('LEVEL_3'), value: 'level3' },
    ];

    this.dateRangeOptions = [
      { label: this.translate.instant('ALL'), value: 'all' },
      { label: this.translate.instant('LAST_7_DAYS'), value: 7 },
      { label: this.translate.instant('LAST_14_DAYS'), value: 14 },
      { label: this.translate.instant('LAST_30_DAYS'), value: 30 },
      { label: this.translate.instant('LAST_90_DAYS'), value: 90 },
      { label: this.translate.instant('CUSTOM_RANGE'), value: 'custom' },
    ];

    this.statusOptions = [
      { label: this.translate.instant('ALL'), value: 'all' },
      { label: this.translate.instant('ISSUED'), value: 'issued' },
      { label: this.translate.instant('PENDING'), value: 'pending' },
    ];
  }

  get dateRangePlaceholder(): string {
    return this.translate.instant('DATE_RANGE');
  }

  setupColumns(): void {
    this.columns = [
      {
        key: 'corporateName',
        label: this.translate.instant('CORPORATE_NAME'),
        sortable: true,
      },
      {
        key: 'archivedDate',
        label: this.translate.instant('ARCHIVED_DATE'),
        sortable: true,
      },
      {
        key: 'totalAchievedAmount',
        label: this.translate.instant('TOTAL_ACHIEVED_AMOUNT'),
        sortable: true,
      },
      {
        key: 'tierLevel',
        label: this.translate.instant('TIER_LEVEL'),
        sortable: true,
      },
      {
        key: 'cashbackEarned',
        label: this.translate.instant('CASHBACK_EARNED'),
        sortable: true,
      },
      {
        key: 'status',
        label: this.translate.instant('STATUS'),
        sortable: true,
      },
    ];
  }

  onPageSizeChange(value: string | number | (string | number)[]): void {
    this.pageSize = Array.isArray(value) ? value[0] : value;
    this.currentPage = 1;
    this.updatePagination();
  }

  onTierChange(value: string | number | (string | number)[]): void {
    this.selectedTier = Array.isArray(value) ? value[0] : value;
  }

  onDateRangeChange(
    value: string | number | (string | number)[] | null | undefined,
  ): void {
    let normalized: string | number;
    if (value == null) {
      normalized = '';
    } else if (Array.isArray(value)) {
      normalized = value[0] ?? '';
    } else {
      normalized = value;
    }
    this.selectedDateRange.set(normalized);
    this.showCustomRange.set(normalized === 'custom');
    if (normalized !== 'custom') {
      this.dateFrom.set(null);
      this.dateTo.set(null);
    }
  }

  onDateFromChange(date: Date | string | null): void {
    if (date == null || date === '') {
      this.dateFrom.set(null);
    } else {
      this.dateFrom.set(date instanceof Date ? date : new Date(date));
    }
  }

  onDateToChange(date: Date | string | null): void {
    if (date == null || date === '') {
      this.dateTo.set(null);
    } else {
      this.dateTo.set(date instanceof Date ? date : new Date(date));
    }
  }

  onStatusChange(value: string | number | (string | number)[]): void {
    this.selectedStatus = Array.isArray(value) ? value[0] : value;
  }

  onSearchChange(value: string): void {
    this.searchTerm = value;
  }

  updatePagination(): void {
    const pageSizeNum = Number(this.pageSize) || 10;
    this.totalPages = Math.ceil(this.filteredData.length / pageSizeNum);
    this.startItemIndex =
      this.filteredData.length === 0
        ? 0
        : (this.currentPage - 1) * pageSizeNum + 1;
    this.endItemIndex = Math.min(
      this.currentPage * pageSizeNum,
      this.filteredData.length,
    );
  }

  onPageChange(page: number): void {
    this.currentPage = page;
    this.updatePagination();
  }

  onPrevPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.updatePagination();
    }
  }

  onNextPage(): void {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
      this.updatePagination();
    }
  }

  viewRow(row: any): void {
    const id = row.id || row.corporateName || '1';
    this.router.navigate(['/alma/cashback/corporate-details', id]);
  }
}
