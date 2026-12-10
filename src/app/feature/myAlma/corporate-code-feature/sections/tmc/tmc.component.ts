import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { CustomBtnComponent } from '../../../../../shared/components/button/custom-btn/custom-btn.component';
import { PageHeadComponent } from '../../../../../shared/components/page-head/page-head.component';
import {
  CustomTableComponent,
  TableAction,
  TableColumn,
  TableConfig,
} from '../../../../../shared/components/tables/custom-table/custom-table.component';
import {
  SelectInputComponent,
  SelectOption,
} from '../../../../../shared/components/inputs';
import {
  PaginationComponent,
  PaginationData,
} from '../../../../../shared/components/pagination';
import { Router } from '@angular/router';
import { CorporateCodeService } from '../../services/corporate-code.service';
import {
  CodeCategory,
  CodeProvider,
  CorporateCode,
} from '../../models/corporate-code.interface';

@Component({
  selector: 'app-tmc',
  imports: [
    FormsModule,
    TranslateModule,
    CustomBtnComponent,
    PageHeadComponent,
    CustomTableComponent,
    SelectInputComponent,
    PaginationComponent,
  ],
  templateUrl: './tmc.component.html',
  styleUrl: './tmc.component.css',
})
export class TMCComponent implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly router = inject(Router);
  private readonly corporateCodeService = inject(CorporateCodeService);

  tmcData: any[] = [];
  filteredData: any[] = [];
  tmcColumns: TableColumn[] = [];
  tmcActions: TableAction[] = [];
  tmcConfig: TableConfig = {
    showSearch: false,
    showPagination: false,
    showBulkActions: false,
    showPageSizeSelector: false,
    pageSize: 15,
    showRowSelection: false,
    showColumnFilters: false,
    bulkActions: [],
  };
  externalFilterValues: { [key: string]: any } = {};

  codeCategories: CodeCategory[] = [];
  codeProviders: CodeProvider[] = [];
  corporateCodes: CorporateCode[] = [];

  isLoadingCategories = false;
  isLoadingProviders = false;
  isLoadingCorporateCodes = false;

  error: string | null = null;

  searchTerm = '';
  entriesPerPage = 15;
  currentPage = 1;
  totalPages = 1;
  totalEntries = 0;

  paginationData: PaginationData = {
    current_page: 1,
    last_page: 0,
    per_page: 15,
    total: 0,
    from: 0,
    to: 0,
  };

  entriesOptions: SelectOption[] = [
    { label: '5', value: 5 },
    { label: '10', value: 10 },
    { label: '15', value: 15 },
  ];

  selectedCategoryId: number | null = null;
  selectedProviderId: number | null = null;

  ngOnInit() {
    this.initializeData();
    this.initializeColumns();
    this.initializeActions();
    this.loadInitialData();
  }

  private loadInitialData(): void {
    this.loadTmcCodes();
  }

  loadCodeCategories(): void {
    if (this.isLoadingCategories) {
      return;
    }

    this.isLoadingCategories = true;
    this.error = null;

    this.corporateCodeService
      .getCodeCategories(this.currentPage, this.entriesPerPage)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (response) => {
          if (response.success) {
            this.codeCategories = response.data.data;
            this.totalPages = response.data.last_page;
          }
          this.isLoadingCategories = false;
        },
        error: (error) => {
          console.error('Error loading code categories:', error);
          this.error = 'Failed to load code categories';
          this.isLoadingCategories = false;
        },
      });
  }

  loadCodeProviders(categoryId?: number): void {
    if (this.isLoadingProviders) {
      return;
    }

    this.isLoadingProviders = true;
    this.error = null;

    const observable = categoryId
      ? this.corporateCodeService.getCodeProvidersByCategory(categoryId)
      : this.corporateCodeService.getCodeProviders(
          this.currentPage,
          this.entriesPerPage
        );

    observable.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (response) => {
        if (response.success) {
          this.codeProviders = response.data.data;
        }
        this.isLoadingProviders = false;
      },
      error: (error) => {
        console.error('Error loading code providers:', error);
        this.error = 'Failed to load code providers';
        this.isLoadingProviders = false;
      },
    });
  }

  loadTmcCodes(): void {
    if (this.isLoadingCorporateCodes) {
      return;
    }

    this.isLoadingCorporateCodes = true;
    this.error = null;

    this.corporateCodeService
      .getAllTmcCodes(this.currentPage, this.entriesPerPage)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (response) => {
          if (response.success) {
            this.corporateCodes = response.data.data;
            this.syncPaginationFromResponse(response.data);
            this.updateTMCData();
          }
          this.isLoadingCorporateCodes = false;
        },
        error: (error) => {
          console.error('❌ TMC: Error loading TMC codes:', error);
          this.error = 'Failed to load TMC codes';
          this.isLoadingCorporateCodes = false;
        },
      });
  }

  updateTMCData(): void {
    this.tmcData = this.corporateCodes.map((code) => ({
      id: code.id,
      airlineName: code.code_provider?.name || 'Unknown Provider',
      validFrom: code.validity_start_date
        ? new Date(code.validity_start_date).toLocaleDateString()
        : 'N/A',
      expiresOn: code.validity_end_date
        ? new Date(code.validity_end_date).toLocaleDateString()
        : 'N/A',
      codeCount: 1,
      status: code.is_active ? 'Active' : 'Inactive',
      codes: [code],
    }));

    this.applySearchFilter();
  }

  onCategoryChange(categoryId: string): void {
    const id = parseInt(categoryId, 10);
    this.selectedCategoryId = id;
    this.selectedProviderId = null;

    if (id && id > 0) {
      this.loadCodeProviders(id);
      this.loadCorporateCodesByCategory(id);
    } else {
      this.loadTmcCodes();
    }
  }

  onProviderChange(providerId: string): void {
    const id = parseInt(providerId, 10);
    this.selectedProviderId = id;

    if (id && id > 0) {
      this.loadCorporateCodesByProvider(id);
    } else {
      this.loadTmcCodes();
    }
  }

  loadCorporateCodesByCategory(categoryId: number): void {
    this.isLoadingCorporateCodes = true;
    this.corporateCodeService
      .getCorporateCodesByCategory(categoryId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (response) => {
          if (response.success) {
            this.corporateCodes = response.data.data;
            this.syncPaginationFromResponse(response.data);
            this.updateTMCData();
          }
          this.isLoadingCorporateCodes = false;
        },
        error: (error) => {
          console.error('Error loading corporate codes by category:', error);
          this.error = 'Failed to load corporate codes';
          this.isLoadingCorporateCodes = false;
        },
      });
  }

  loadCorporateCodesByProvider(providerId: number): void {
    this.isLoadingCorporateCodes = true;
    this.corporateCodeService
      .getCorporateCodesByProvider(providerId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (response) => {
          if (response.success) {
            this.corporateCodes = response.data.data;
            this.syncPaginationFromResponse(response.data);
            this.updateTMCData();
          }
          this.isLoadingCorporateCodes = false;
        },
        error: (error) => {
          console.error('Error loading corporate codes by provider:', error);
          this.error = 'Failed to load corporate codes';
          this.isLoadingCorporateCodes = false;
        },
      });
  }

  private syncPaginationFromResponse(data: {
    current_page?: number;
    last_page?: number;
    per_page?: number;
    total?: number;
    from?: number;
    to?: number;
  }): void {
    this.currentPage = data.current_page || this.currentPage;
    this.totalPages = data.last_page || 1;
    this.totalEntries = data.total || 0;
    this.paginationData = {
      current_page: data.current_page || this.currentPage,
      last_page: data.last_page || 1,
      per_page: data.per_page || this.entriesPerPage,
      total: data.total || 0,
      from: data.from || 0,
      to: data.to || 0,
    };
  }

  onRefresh(): void {
    this.loadInitialData();
  }

  clearFilters(): void {
    this.selectedCategoryId = null;
    this.selectedProviderId = null;
    this.loadTmcCodes();
  }

  onCategoryDropdownOpen(): void {
    if (this.codeCategories.length === 0) {
      this.loadCodeCategories();
    }
  }

  onProviderDropdownOpen(): void {
    if (this.codeProviders.length === 0) {
      this.loadCodeProviders();
    }
  }

  onAddTmc() {
    this.router.navigate(['/alma/add-tmc']);
  }

  initializeData() {
    this.tmcData = [];
  }

  initializeColumns() {
    this.tmcColumns = [
      { key: 'airlineName', label: 'AIRLINE_NAME', sortable: true },
      { key: 'validFrom', label: 'VALID_FROM', sortable: true },
      { key: 'expiresOn', label: 'EXPIRE_ON', sortable: true },
      { key: 'codeCount', label: 'CODE_COUNT', sortable: true },
      {
        key: 'status',
        label: 'STATUS',
        sortable: true,
        formatter: (value: any) => this.formatStatus(value),
      },
    ];
  }

  initializeActions() {
    this.tmcActions = [
      { icon: 'edit', label: '', action: (row: any) => this.onEdit(row) },
      { icon: 'view', label: '', action: (row: any) => this.onView(row) },
    ];
  }

  formatStatus(status: string): string {
    if (status === 'Active') {
      return 'Active';
    } else if (status === 'Inactive') {
      return 'Inactive';
    }
    return status;
  }

  onEdit(row: any) {
    this.router.navigate(['/alma/edit-tmc', row.id]);
  }

  onView(row: any) {
    this.router.navigate(['/alma/details-tmc', row.id]);
  }

  onSearch() {
    this.applySearchFilter();
  }

  onEntriesChange(size?: string | number | (string | number)[]) {
    if (size !== undefined && !Array.isArray(size)) {
      this.entriesPerPage = Number(size);
    }
    this.currentPage = 1;
    this.loadTmcCodes();
  }

  applySearchFilter() {
    if (this.searchTerm) {
      this.filteredData = this.tmcData.filter((item) =>
        Object.values(item).some((value) =>
          value
            ?.toString()
            .toLowerCase()
            .includes(this.searchTerm.toLowerCase())
        )
      );
    } else {
      this.filteredData = [...this.tmcData];
    }
  }

  onPageChange(page: number) {
    if (page >= 1 && page <= this.totalPages && page !== this.currentPage) {
      this.currentPage = page;
      this.loadTmcCodes();
    }
  }
}
