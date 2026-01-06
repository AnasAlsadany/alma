import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { CustomBtnComponent } from "../../../../../shared/components/button/custom-btn/custom-btn.component";
import { PageHeadComponent } from "../../../../../shared/components/page-head/page-head.component";
import { CustomTableComponent, TableAction, TableColumn, TableConfig } from "../../../../../shared/components/tables/custom-table/custom-table.component";
import { Router } from '@angular/router';
import { RouterModule } from '@angular/router';
import { CorporateCodeService } from '../../services/corporate-code.service';
import { CodeCategory, CodeProvider, CorporateCode } from '../../models/corporate-code.interface';

@Component({
  selector: 'app-tmc',
  imports: [CommonModule, FormsModule, TranslateModule, CustomBtnComponent, PageHeadComponent, CustomTableComponent, RouterModule],
  templateUrl: './tmc.component.html',
  styleUrl: './tmc.component.css'
})
export class TMCComponent implements OnInit {
  // Table Data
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
    bulkActions: []
  };
  externalFilters: { key: string; label: string; options: { label: string; value: any }[] }[] = [];
  externalFilterValues: { [key: string]: any } = {};

  // API Data
  codeCategories: CodeCategory[] = [];
  codeProviders: CodeProvider[] = [];
  corporateCodes: CorporateCode[] = [];

  // Loading states
  isLoadingCategories = false;
  isLoadingProviders = false;
  isLoadingCorporateCodes = false;

  // Error handling
  error: string | null = null;

  // External Controls
  searchTerm: string = '';
  entriesPerPage: number = 15;
  currentPage: number = 1;
  totalPages: number = 1;
  totalEntries: number = 0;
  totalItems: number = 0;
  itemsPerPage: number = 15;
  startEntry: number = 1;
  endEntry: number = 10;
  visiblePages: number[] = [];

  // Custom Dropdown
  entriesDropdownOpen: boolean = false;
  entriesOptions = [
    { label: '5', value: 5 },
    { label: '10', value: 10 },
    { label: '15', value: 15 },
  ];

  // Selected filters
  selectedCategoryId: number | null = null;
  selectedProviderId: number | null = null;

  constructor(
    private router: Router,
    private corporateCodeService: CorporateCodeService
  ) { }

  ngOnInit() {
    this.initializeData();
    this.initializeColumns();
    this.initializeActions();
    this.loadInitialData();
  }

  private loadInitialData(): void {
    // Only load TMC codes for the TMC list
    // Categories and providers will be loaded only when needed for filters
    this.loadTmcCodes();
  }

  loadCodeCategories(): void {
    // Prevent multiple simultaneous API calls
    if (this.isLoadingCategories) {
      return;
    }

    this.isLoadingCategories = true;
    this.error = null;

    this.corporateCodeService.getCodeCategories(this.currentPage, this.itemsPerPage)
      .subscribe({
        next: (response) => {
          if (response.success) {
            this.codeCategories = response.data.data;
            this.totalPages = response.data.last_page;
            this.totalItems = response.data.total;
          }
          this.isLoadingCategories = false;
        },
        error: (error) => {
          console.error('Error loading code categories:', error);
          this.error = 'Failed to load code categories';
          this.isLoadingCategories = false;
        }
      });
  }

  loadCodeProviders(categoryId?: number): void {
    // Prevent multiple simultaneous API calls
    if (this.isLoadingProviders) {
      return;
    }

    this.isLoadingProviders = true;
    this.error = null;

    const observable = categoryId
      ? this.corporateCodeService.getCodeProvidersByCategory(categoryId)
      : this.corporateCodeService.getCodeProviders(this.currentPage, this.itemsPerPage);

    observable.subscribe({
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
      }
    });
  }

  loadTmcCodes(): void {
    // Prevent multiple simultaneous API calls
    if (this.isLoadingCorporateCodes) {
      return;
    }

    this.isLoadingCorporateCodes = true;
    this.error = null;

    this.corporateCodeService.getAllTmcCodes(this.currentPage, this.itemsPerPage)
      .subscribe({
        next: (response) => {
          if (response.success) {
            this.corporateCodes = response.data.data;
            this.totalPages = response.data.last_page;
            this.totalItems = response.data.total;
            this.updateTMCData();
          }
          this.isLoadingCorporateCodes = false;
        },
        error: (error) => {
          console.error('❌ TMC: Error loading TMC codes:', error);
          this.error = 'Failed to load TMC codes';
          this.isLoadingCorporateCodes = false;
        }
      });
  }

  updateTMCData(): void {
    // Create TMC data - each row represents a single TMC code
    this.tmcData = this.corporateCodes.map(code => ({
      id: code.id, // Use the actual TMC code ID
      airlineName: code.code_provider?.name || 'Unknown Provider',
      validFrom: code.validity_start_date ? new Date(code.validity_start_date).toLocaleDateString() : 'N/A',
      expiresOn: code.validity_end_date ? new Date(code.validity_end_date).toLocaleDateString() : 'N/A',
      codeCount: 1, // Each row represents one code
      status: code.is_active ? 'Active' : 'Inactive',
      codes: [code] // Store the individual code
    }));

    // If no API data, keep the existing mock data
    this.applyFilters();
  }

  onCategoryChange(categoryId: string): void {
    const id = parseInt(categoryId, 10);
    this.selectedCategoryId = id;
    this.selectedProviderId = null;

    // Only load providers and corporate codes if a valid category is selected
    if (id && id > 0) {
      this.loadCodeProviders(id);
      this.loadCorporateCodesByCategory(id);
    } else {
      // If no category selected, load all TMC codes
      this.loadTmcCodes();
    }
  }

  onProviderChange(providerId: string): void {
    const id = parseInt(providerId, 10);
    this.selectedProviderId = id;

    // Only load corporate codes if a valid provider is selected
    if (id && id > 0) {
      this.loadCorporateCodesByProvider(id);
    } else {
      // If no provider selected, load all TMC codes
      this.loadTmcCodes();
    }
  }

  loadCorporateCodesByCategory(categoryId: number): void {
    this.isLoadingCorporateCodes = true;
    this.corporateCodeService.getCorporateCodesByCategory(categoryId)
      .subscribe({
        next: (response) => {
          if (response.success) {
            this.corporateCodes = response.data.data;
            this.updateTMCData();
          }
          this.isLoadingCorporateCodes = false;
        },
        error: (error) => {
          console.error('Error loading corporate codes by category:', error);
          this.error = 'Failed to load corporate codes';
          this.isLoadingCorporateCodes = false;
        }
      });
  }

  loadCorporateCodesByProvider(providerId: number): void {
    this.isLoadingCorporateCodes = true;
    this.corporateCodeService.getCorporateCodesByProvider(providerId)
      .subscribe({
        next: (response) => {
          if (response.success) {
            this.corporateCodes = response.data.data;
            this.updateTMCData();
          }
          this.isLoadingCorporateCodes = false;
        },
        error: (error) => {
          console.error('Error loading corporate codes by provider:', error);
          this.error = 'Failed to load corporate codes';
          this.isLoadingCorporateCodes = false;
        }
      });
  }

  onRefresh(): void {
    this.loadInitialData();
  }

  clearFilters(): void {
    this.selectedCategoryId = null;
    this.selectedProviderId = null;
    this.loadTmcCodes();
  }

  // Load categories only when filter dropdown is opened
  onCategoryDropdownOpen(): void {
    if (this.codeCategories.length === 0) {
      this.loadCodeCategories();
    }
  }

  // Load providers only when filter dropdown is opened
  onProviderDropdownOpen(): void {
    if (this.codeProviders.length === 0) {
      this.loadCodeProviders();
    }
  }

  onAddTmc() {
    this.router.navigate(['/alma/add-tmc']);
  }

  initializeData() {
    this.tmcData = []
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
        formatter: (value: any) => this.formatStatus(value)
      }
    ];
  }

  initializeActions() {
    this.tmcActions = [
      { icon: 'edit', label: '', action: (row: any) => this.onEdit(row) },
      { icon: 'view', label: '', action: (row: any) => this.onView(row) }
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
    // Only apply client-side filtering, no API call needed
    this.currentPage = 1;
    this.applyFilters();
  }

  onEntriesChange() {
    // Only apply client-side pagination, no API call needed
    this.currentPage = 1;
    this.applyFilters();
  }

  toggleEntriesDropdown() {
    this.entriesDropdownOpen = !this.entriesDropdownOpen;
  }

  selectEntriesOption(value: number) {
    this.entriesPerPage = value;
    this.entriesDropdownOpen = false;
    this.onEntriesChange();
  }

  applyFilters() {
    // Apply search filter
    let filtered = this.tmcData;

    if (this.searchTerm) {
      filtered = this.tmcData.filter(item =>
        Object.values(item).some(value =>
          value?.toString().toLowerCase().includes(this.searchTerm.toLowerCase())
        )
      );
    }

    // Update totals
    this.totalEntries = filtered.length;
    this.totalPages = Math.ceil(this.totalEntries / this.entriesPerPage);

    // Ensure current page is valid
    if (this.currentPage > this.totalPages) {
      this.currentPage = this.totalPages || 1;
    }

    // Apply pagination
    const startIndex = (this.currentPage - 1) * this.entriesPerPage;
    const endIndex = startIndex + this.entriesPerPage;
    this.filteredData = filtered.slice(startIndex, endIndex);

    // Update pagination info
    this.startEntry = this.totalEntries > 0 ? startIndex + 1 : 0;
    this.endEntry = Math.min(endIndex, this.totalEntries);

    // Update visible pages
    this.updateVisiblePages();
  }

  updateVisiblePages() {
    const maxVisible = 3;
    const half = Math.floor(maxVisible / 2);
    let start = Math.max(1, this.currentPage - half);
    let end = Math.min(this.totalPages, start + maxVisible - 1);

    if (end - start + 1 < maxVisible) {
      start = Math.max(1, end - maxVisible + 1);
    }

    this.visiblePages = [];
    for (let i = start; i <= end; i++) {
      this.visiblePages.push(i);
    }
  }

  goToPage(page: number) {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
      // Only apply client-side pagination, no API call needed
      this.applyFilters();
    }
  }
}
