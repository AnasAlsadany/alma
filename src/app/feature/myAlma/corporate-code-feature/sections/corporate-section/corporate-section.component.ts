import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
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
  private readonly destroyRef = inject(DestroyRef);
  private readonly router = inject(Router);
  private readonly corporateCodeService = inject(CorporateCodeService);
  private readonly snackbarService = inject(SnackbarService);

  searchTerm = '';
  corporateCards: any[] = [];
  codeCategories: CodeCategory[] = [];
  codeProviders: CodeProvider[] = [];
  corporateCodes: CorporateCode[] = [];
  isLoadingCorporateCodes = false;
  error: string | null = null;
  currentPage = 1;
  totalPages = 1;
  totalItems = 0;
  itemsPerPage = 15;
  isModalOpen = false;
  selectedCorporate: any | null = null;
  airlineData: AirlineData[] = [];
  tableColumns: any[] = [];
  tableActions: any[] = [];
  tableConfig: any = {};

  ngOnInit() {
    this.initializeCorporateData();
    this.initializeTableConfig();
    this.loadInitialData();
  }

  private loadInitialData(): void {
    this.loadCorporateCodes();
  }

  loadCorporateCodes(): void {
    this.isLoadingCorporateCodes = true;
    this.error = null;

    this.corporateCodeService
      .getCorporateCodes(this.currentPage, this.itemsPerPage)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (response) => {
          if (response.success) {
            this.corporateCodes = response.data.data;
            this.totalPages = response.data.last_page;
            this.totalItems = response.data.total;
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
    const corporateMap = new Map<number, any>();

    this.corporateCodes.forEach((code) => {
      if (!corporateMap.has(code.corporate_id)) {
        const logoUrl =
          code.corporate?.profile_image_url || '/assets/FakeImage/images.png';

        corporateMap.set(code.corporate_id, {
          id: code.corporate_id.toString(),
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

    corporateMap.forEach((corporate) => {
      if (corporate.codes.length >= 1) {
        corporate.airlines.airline1 =
          corporate.codes[0].code_provider?.name || 'Unknown Provider';
      }
      if (corporate.codes.length >= 2) {
        corporate.airlines.airline2 =
          corporate.codes[1].code_provider?.name || 'Unknown Provider';
      }

      corporate.totalAirlines = corporate.codes.length;
      corporate.hasMoreAirlines = corporate.codes.length > 2;
    });

    if (this.corporateCodes.length > 0) {
      this.corporateCards = Array.from(corporateMap.values());
    }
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
      this.updateCorporateCards();
    }
  }

  onAddCorporate() {
    this.router.navigate(['/alma/create-corporate-section']);
  }

  onAddAction(corporate: any) {
    this.selectedCorporate = corporate;
    this.loadAirlineData(corporate);
    this.isModalOpen = true;
  }

  loadAirlineData(corporate: any) {
    this.airlineData =
      corporate.codes?.map((code: any) => ({
        id: code.id.toString(),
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
    this.closeModal();
    this.router.navigate(['/alma/details-corporate-section', airline.id]);
  }

  onEditAirline(airline: AirlineData) {
    this.closeModal();
    this.router.navigate(['/alma/edit-corporate-section', airline.id]);
  }

  onDeleteAirline(airline: AirlineData) {
    this.corporateCodeService
      .deleteCorporateCode(parseInt(airline.id))
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (response) => {
          if (response.success) {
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

  onImageError(event: any, corporate: any) {
    corporate.logo = '/assets/FakeImage/images.png';
  }

  onImageLoad(event: any, corporate: any) {}
}
