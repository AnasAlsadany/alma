import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { CustomTableComponent } from "../../../../shared/components/tables/custom-table/custom-table.component";
import { SelectInputComponent, SelectOption } from "../../../../shared/components/inputs/select-input/select-input.component";
import { InputTextComponent } from "../../../../shared/components/inputs/input-text/input-text.component";

@Component({
  selector: 'app-cashback-corporate',
  imports: [
    CommonModule,
    FormsModule,
    TranslateModule,
    CustomTableComponent,
    SelectInputComponent,
    InputTextComponent
  ],
  templateUrl: './cashback-corporate.component.html',
  styleUrl: './cashback-corporate.component.css'
})
export class CashbackCorporateComponent implements OnInit {

  pageSize: string | number = 10;
  selectedTier: string | number = '';
  selectedDateRange: string | number = '';
  selectedStatus: string | number = '';
  searchTerm: string = '';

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
    { label: '', icon: 'view', class: 'btn-secondary', action: (row: any) => this.viewRow(row) },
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

  constructor(
    private translate: TranslateService,
    private router: Router
  ) {
    this.filteredData = [...this.data];
    this.initTranslations();

    // Subscribe to language changes
    this.translate.onLangChange.subscribe(() => {
      this.initTranslations();
      this.setupColumns();
    });
  }

  ngOnInit() {
    this.setupColumns();
  }

  initTranslations() {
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
    ];

    this.statusOptions = [
      { label: this.translate.instant('ALL'), value: 'all' },
      { label: this.translate.instant('ISSUED'), value: 'issued' },
      { label: this.translate.instant('PENDING'), value: 'pending' },
    ];
  }

  setupColumns() {
    this.columns = [
      { key: 'corporateName', label: this.translate.instant('CORPORATE_NAME') },
      { key: 'archivedDate', label: this.translate.instant('ARCHIVED_DATE') },
      { key: 'totalAchievedAmount', label: this.translate.instant('TOTAL_ACHIEVED_AMOUNT') },
      { key: 'tierLevel', label: this.translate.instant('TIER_LEVEL') },
      { key: 'cashbackEarned', label: this.translate.instant('CASHBACK_EARNED') },
      { key: 'status', label: this.translate.instant('STATUS') },
    ];
  }

  onPageSizeChange(value: string | number | (string | number)[]) {
    this.pageSize = Array.isArray(value) ? value[0] : value;
    this.currentPage = 1;
    this.updatePagination();
  }

  onTierChange(value: string | number | (string | number)[]) {
    this.selectedTier = Array.isArray(value) ? value[0] : value;
    this.applyFilters();
  }

  onDateRangeChange(value: string | number | (string | number)[]) {
    this.selectedDateRange = Array.isArray(value) ? value[0] : value;
    this.applyFilters();
  }

  onStatusChange(value: string | number | (string | number)[]) {
    this.selectedStatus = Array.isArray(value) ? value[0] : value;
    this.applyFilters();
  }

  onSearchChange(value: string) {
    this.searchTerm = value;
    this.applyFilters();
  }

  applyFilters() {
    let filtered = [...this.data];

    // Apply tier filter
    if (this.selectedTier) {
      filtered = filtered.filter(item =>
        item.tierLevel?.toLowerCase().includes(String(this.selectedTier).toLowerCase())
      );
    }

    // Apply date range filter
    if (this.selectedDateRange) {
      const days = Number(this.selectedDateRange);
      if (!isNaN(days) && days > 0) {
        const cutoffDate = new Date();
        cutoffDate.setDate(cutoffDate.getDate() - days);
        // Add your date filtering logic here based on archivedDate
      }
    }

    // Apply status filter
    if (this.selectedStatus) {
      filtered = filtered.filter(item =>
        item.status?.toLowerCase() === String(this.selectedStatus).toLowerCase()
      );
    }

    // Apply search filter
    if (this.searchTerm) {
      filtered = filtered.filter(item =>
        Object.values(item).some(val =>
          String(val).toLowerCase().includes(this.searchTerm.toLowerCase())
        )
      );
    }

    this.filteredData = filtered;
    this.currentPage = 1;
    this.updatePagination();
  }

  updatePagination() {
    const pageSizeNum = Number(this.pageSize) || 10;
    this.totalPages = Math.ceil(this.filteredData.length / pageSizeNum);
    this.startItemIndex = this.filteredData.length === 0 ? 0 : ((this.currentPage - 1) * pageSizeNum) + 1;
    this.endItemIndex = Math.min(this.currentPage * pageSizeNum, this.filteredData.length);
  }

  onPageChange(page: number) {
    this.currentPage = page;
    this.updatePagination();
  }

  onPrevPage() {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.updatePagination();
    }
  }

  onNextPage() {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
      this.updatePagination();
    }
  }

  editRow(row: any) {
    // Edit row implementation
  }

  viewRow(row: any) {
    // Navigate to corporate cashback details page
    // Assuming row has an id or we use corporateName as identifier
    const id = row.id || row.corporateName || '1';
    this.router.navigate(['/alma/cashback/corporate-details', id]);
  }
}
