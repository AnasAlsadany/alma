import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PageHeadComponent } from '../../../../../shared/components/page-head/page-head.component';
import { TranslateModule } from '@ngx-translate/core';
import { CustomBtnComponent } from '../../../../../shared/components/button/custom-btn/custom-btn.component';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CustomTableComponent } from '../../../../../shared/components/tables/custom-table/custom-table.component';
import { CorporateCodeService } from '../../services/corporate-code.service';
import {
  CodeCategory,
  CodeProvider,
  CorporateCode,
} from '../../models/corporate-code.interface';
import { SnackbarService } from '../../../../../shared/components/snackbar/snackbar.service';

interface AirlineData {
  id: string;
  airlineName: string;
  corporateCode: string;
  validFrom: string;
  expiresOn: string;
  status: string;
}

@Component({
  selector: 'app-corporate-section',
  imports: [
    CommonModule,
    PageHeadComponent,
    TranslateModule,
    CustomBtnComponent,
    FormsModule,
    CustomTableComponent,
  ],
  templateUrl: './corporate-section.component.html',
  styleUrl: './corporate-section.component.css',
})
export class CorporateSectionComponent implements OnInit {
  searchTerm: string = '';
  corporateCards: any[] = [];
  router = inject(Router);
  private corporateCodeService = inject(CorporateCodeService);

  // API Data
  codeCategories: CodeCategory[] = [];
  codeProviders: CodeProvider[] = [];
  corporateCodes: CorporateCode[] = [];

  // Loading states
  isLoadingCategories = false;
  isLoadingProviders = false;
  isLoadingCorporateCodes = false;

  snackbarService = inject(SnackbarService);

  // Error handling
  error: string | null = null;

  // Pagination
  currentPage = 1;
  totalPages = 1;
  totalItems = 0;
  itemsPerPage = 15;

  // Selected filters
  selectedCategoryId: number | null = null;
  selectedProviderId: number | null = null;

  // Modal properties
  isModalOpen: boolean = false;
  selectedCorporate: any | null = null;
  airlineData: AirlineData[] = [];

  // Custom table configuration
  tableColumns: any[] = [];
  tableActions: any[] = [];
  tableConfig: any = {};
  ngOnInit() {
    this.initializeCorporateData();
    this.initializeTableConfig();
    this.loadInitialData();
  }

  private loadInitialData(): void {
    // Only load corporate codes - categories and providers are included in the response
    this.loadCorporateCodes();
  }

  loadCodeCategories(): void {
    this.isLoadingCategories = true;
    this.error = null;

    this.corporateCodeService
      .getCodeCategories(this.currentPage, this.itemsPerPage)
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
        },
      });
  }

  loadCodeProviders(categoryId?: number): void {
    this.isLoadingProviders = true;
    this.error = null;

    const observable = categoryId
      ? this.corporateCodeService.getCodeProvidersByCategory(categoryId)
      : this.corporateCodeService.getCodeProviders(
          this.currentPage,
          this.itemsPerPage
        );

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
      },
    });
  }

  loadCorporateCodes(): void {
    this.isLoadingCorporateCodes = true;
    this.error = null;

    this.corporateCodeService
      .getCorporateCodes(this.currentPage, this.itemsPerPage)
      .subscribe({
        next: (response) => {
          if (response.success) {
            this.corporateCodes = response.data.data;
            this.totalPages = response.data.last_page;
            this.totalItems = response.data.total;

            // Extract categories and providers from corporate codes response
            this.extractCategoriesAndProviders();
            this.updateCorporateCards();
          }
          this.isLoadingCorporateCodes = false;
        },
        error: (error) => {
          console.error('Error loading corporate codes:', error);
          this.error = 'Failed to load corporate codes';
          this.isLoadingCorporateCodes = false;
        },
      });
  }

  private extractCategoriesAndProviders(): void {
    // Extract unique categories from corporate codes
    const categoryMap = new Map<number, CodeCategory>();
    const providerMap = new Map<number, CodeProvider>();

    this.corporateCodes.forEach((code) => {
      if (code.code_category && !categoryMap.has(code.code_category.id)) {
        categoryMap.set(code.code_category.id, code.code_category);
      }
      if (code.code_provider && !providerMap.has(code.code_provider.id)) {
        providerMap.set(code.code_provider.id, code.code_provider);
      }
    });

    this.codeCategories = Array.from(categoryMap.values());
    this.codeProviders = Array.from(providerMap.values());
  }

  updateCorporateCards(): void {
    // Group corporate codes by corporate_id and create cards
    const corporateMap = new Map<number, any>();

    this.corporateCodes.forEach((code) => {
      if (!corporateMap.has(code.corporate_id)) {
        const logoUrl =
          code.corporate?.profile_image_url || '/assets/FakeImage/images.png';

        corporateMap.set(code.corporate_id, {
          id: code.corporate_id.toString(), // Use corporate_id for API calls
          name: code.corporate?.name || 'Unknown Corporate',
          logo: logoUrl,
          airlines: {
            airline1: '',
            airline2: '',
          },
          codes: [],
        });
      }

      const corporate = corporateMap.get(code.corporate_id);
      corporate.codes.push(code);
    });

    // After all codes are processed, set airline names and counts
    corporateMap.forEach((corporate) => {
      // Set airline names based on the number of codes
      if (corporate.codes.length >= 1) {
        corporate.airlines.airline1 =
          corporate.codes[0].code_provider?.name || 'Unknown Provider';
      }
      if (corporate.codes.length >= 2) {
        corporate.airlines.airline2 =
          corporate.codes[1].code_provider?.name || 'Unknown Provider';
      }

      // Set additional airlines info for "View More" functionality
      corporate.totalAirlines = corporate.codes.length;
      corporate.hasMoreAirlines = corporate.codes.length > 2;
    });

    // Merge with existing mock data if API data is available
    if (this.corporateCodes.length > 0) {
      this.corporateCards = Array.from(corporateMap.values());
    }
    // If no API data, keep the existing mock data
  }

  onCategoryChange(categoryId: string): void {
    const id = parseInt(categoryId, 10);
    this.selectedCategoryId = id;
    this.selectedProviderId = null;
    this.loadCodeProviders(id);
    this.loadCorporateCodesByCategory(id);
  }

  onProviderChange(providerId: string): void {
    const id = parseInt(providerId, 10);
    this.selectedProviderId = id;
    this.loadCorporateCodesByProvider(id);
  }

  loadCorporateCodesByCategory(categoryId: number): void {
    this.isLoadingCorporateCodes = true;
    this.corporateCodeService
      .getCorporateCodesByCategory(categoryId)
      .subscribe({
        next: (response) => {
          if (response.success) {
            this.corporateCodes = response.data.data;
            this.updateCorporateCards();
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
      .subscribe({
        next: (response) => {
          if (response.success) {
            this.corporateCodes = response.data.data;
            this.updateCorporateCards();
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

  onPageChange(page: number): void {
    this.currentPage = page;
    this.loadCorporateCodes();
  }

  onRefresh(): void {
    this.loadInitialData();
  }

  clearFilters(): void {
    this.selectedCategoryId = null;
    this.selectedProviderId = null;
    this.loadCorporateCodes();
  }

  getCategoryName(categoryId: number): string {
    const category = this.codeCategories.find((c) => c.id === categoryId);
    return category ? category.name : 'Unknown Category';
  }

  getProviderName(providerId: number): string {
    const provider = this.codeProviders.find((p) => p.id === providerId);
    return provider ? provider.name : 'Unknown Provider';
  }

  initializeCorporateData() {
    this.corporateCards = [];
  }

  initializeTableConfig() {
    this.tableColumns = [
      {
        key: 'airlineName',
        label: 'AIRLINE_NAME',
        sortable: true,
      },
      {
        key: 'corporateCode',
        label: 'CORPORATE_CODE',
        sortable: true,
      },
      {
        key: 'validFrom',
        label: 'VALID_FROM',
        sortable: true,
      },
      {
        key: 'expiresOn',
        label: 'EXPIRE_ON',
        sortable: true,
      },
      {
        key: 'status',
        label: 'STATUS',
        sortable: true,
      },
    ];

    this.tableActions = [
      {
        icon: 'view',
        label: '',
        action: (row: any) => this.onViewAirline(row),
      },
      {
        icon: 'edit',
        label: '',
        action: (row: any) => this.onEditAirline(row),
      },
      {
        icon: 'delete',
        label: '',
        action: (row: any) => this.onDeleteAirline(row),
      },
    ];

    this.tableConfig = {
      showSearch: true,
      showPagination: true,
      pageSize: 10,
      sortable: true,
    };
  }

  onSearch() {
    // Filter corporate cards based on search term
    if (this.searchTerm) {
      this.corporateCards = this.corporateCards.filter(
        (card) =>
          card.name.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
          card.airlines.airline1
            .toLowerCase()
            .includes(this.searchTerm.toLowerCase()) ||
          card.airlines.airline2
            .toLowerCase()
            .includes(this.searchTerm.toLowerCase())
      );
    } else {
      // Reset to all cards
      this.updateCorporateCards();
    }
  }

  onAddCorporate() {
    this.router.navigate(['/alma/create-corporate-section']);
  }

  onViewMore(corporate: any) {
    // Use the corporate ID for details (will fetch all corporate codes for this corporate)
    this.router.navigate(['/alma/details-corporate-section', corporate.id]);
  }

  onAddAction(corporate: any) {
    this.selectedCorporate = corporate;
    this.loadAirlineData(corporate);
    this.isModalOpen = true;
  }

  loadAirlineData(corporate: any) {
    // Convert corporate codes to airline data format
    this.airlineData =
      corporate.codes?.map((code: any) => ({
        id: code.id.toString(), // Add the airline ID for navigation
        airlineName: code.code_provider?.name || 'Unknown Provider',
        corporateCode: code.code,
        validFrom: code.validity_start_date
          ? new Date(code.validity_start_date).toLocaleDateString()
          : 'N/A',
        expiresOn: code.validity_end_date
          ? new Date(code.validity_end_date).toLocaleDateString()
          : 'N/A',
        status: code.is_active ? 'Active' : 'Inactive',
      })) || [];
  }

  closeModal() {
    this.isModalOpen = false;
    this.selectedCorporate = null;
    this.airlineData = [];
  }

  onViewAirline(airline: AirlineData) {
    // Close modal and navigate to details page
    this.closeModal();
    this.router.navigate(['/alma/details-corporate-section', airline.id]);
  }

  onEditAirline(airline: AirlineData) {
    // Close modal and navigate to edit page
    this.closeModal();
    this.router.navigate(['/alma/edit-corporate-section', airline.id]);
  }

  onDeleteAirline(airline: AirlineData) {
    this.corporateCodeService
      .deleteCorporateCode(parseInt(airline.id))
      .subscribe({
        next: (response) => {
          if (response.success) {
            // Show success message
            // Reload the data
            this.loadCorporateCodes();
            this.closeModal();
            this.snackbarService.success('Corporate code deleted successfully');
          } else {
            this.snackbarService.error('Failed to delete corporate code');
          }
        },
        error: (error) => {
          this.snackbarService.error(
            error.error.message || 'Failed to delete corporate code'
          );
        },
      });
  }

  getStatusClass(status: string): string {
    return status.toLowerCase() === 'active'
      ? 'status-active'
      : 'status-inactive';
  }
  onAddAirline() {
    // Add airline implementation
  }

  onImageError(event: any, corporate: any) {
    // Set fallback image
    corporate.logo = '/assets/FakeImage/images.png';
  }

  onImageLoad(event: any, corporate: any) {
    // Image loaded successfully
  }
}
